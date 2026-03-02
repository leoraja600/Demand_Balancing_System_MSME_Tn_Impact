import os
from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict
import database
import models
import schemas
import engine
import auth
import reporting
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.security import OAuth2PasswordRequestForm
import datetime

# Initialize database
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="MSME Supply-Demand Balancing System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager
import json

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, event_type: str, data: any):
        message = json.dumps({"type": event_type, "payload": data})
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming WS messages if needed (e.g., manual trigger)
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def broadcast_system_update(db: Session, product_id: int, event_source: str = "system", context: str = ""):
    """
    Consolidated helper to recalculate engine state and broadcast 
    a unified update to all connected clients.
    """
    updated_state = engine.run_balance_engine(db, product_id)
    await manager.broadcast("SYSTEM_BALANCING_UPDATE", {
        "product_id": product_id,
        "source": event_source,
        "context": context,
        "new_state": updated_state.dict()
    })
    return updated_state

# Helpers
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to the MSME Real-Time Engine", "status": "secure"}

# -- AUTH --
@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# -- PRODUCTS --
@app.get("/products", response_model=List[schemas.Product])
def get_products(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Product).all()

@app.post("/products", response_model=schemas.Product)
async def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Check if SKU exists manually to give better error
    existing = db.query(models.Product).filter(models.Product.sku == product.sku).first()
    if existing:
        raise HTTPException(status_code=400, detail="SKU already in use")
    
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    try:
        db.commit()
        db.refresh(db_product)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
        
    await manager.broadcast("PRODUCT_CREATED", {"id": db_product.id, "name": db_product.name})
    return db_product

# -- INVENTORY --
@app.get("/inventory", response_model=List[schemas.Inventory])
def get_inventory(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Inventory).all()

@app.post("/inventory", response_model=schemas.Inventory)
async def update_inventory(inventory: schemas.InventoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_inventory = db.query(models.Inventory).filter(models.Inventory.product_id == inventory.product_id).first()
    if db_inventory:
        db_inventory.current_stock = inventory.current_stock
        db_inventory.low_stock_threshold = inventory.low_stock_threshold
    else:
        db_inventory = models.Inventory(**inventory.dict())
        db.add(db_inventory)
    db.commit()
    db.refresh(db_inventory)
    await broadcast_system_update(db, db_inventory.product_id, "inventory", "Manual Adjustment")
    return db_inventory

# -- ORDERS --
@app.get("/orders", response_model=List[schemas.Order])
def get_orders(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Order).all()

@app.post("/orders", response_model=schemas.Order)
async def create_order(order: schemas.OrderCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_order = models.Order(**order.dict())
    
    # Check inventory and automatically flag if shortage
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == order.product_id).first()
    if not inventory or inventory.current_stock < order.quantity:
        db_order.priority = "urgent" # Auto-escalate if we can't fulfill now
        
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    await broadcast_system_update(db, db_order.product_id, "order", "New Order Inbound")
    return db_order

@app.patch("/orders/{order_id}/fulfill")
async def fulfill_order(order_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order or db_order.status == "completed":
        return {"error": "Order not found or already fulfilled"}
    
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == db_order.product_id).first()
    if not inventory or inventory.current_stock < db_order.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock to fulfill order.")
        
    # Transactional update
    inventory.current_stock -= db_order.quantity
    db_order.status = "completed"
    db_order.due_date = datetime.datetime.utcnow()
    
    db.commit()
    await broadcast_system_update(db, db_order.product_id, "fulfillment", "Order Fulfilled & Shipped")
    return {"status": "success", "new_stock": inventory.current_stock}

# -- SUPPLIERS --
@app.get("/suppliers", response_model=List[schemas.Supplier])
def get_suppliers(db: Session = Depends(get_db)):
    return db.query(models.Supplier).all()

@app.post("/suppliers", response_model=schemas.Supplier)
async def create_supplier(supplier: schemas.SupplierCreate, db: Session = Depends(get_db)):
    db_supplier = models.Supplier(**supplier.dict())
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    await manager.broadcast("SUPPLIER_CREATED", {"id": db_supplier.id, "name": db_supplier.name})
    return db_supplier

# -- PROCUREMENT (PURCHASE ORDERS) --
@app.get("/purchases", response_model=List[schemas.PurchaseOrder])
def get_purchase_orders(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.PurchaseOrder).all()

@app.post("/purchases", response_model=schemas.PurchaseOrder)
async def create_purchase_order(po: schemas.PurchaseOrderCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_po = models.PurchaseOrder(**po.dict())
    db.add(db_po)
    db.commit()
    db.refresh(db_po)
    return db_po

@app.patch("/purchases/{po_id}/deliver")
async def deliver_purchase_order(po_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == po_id).first()
    if not db_po or db_po.status == "delivered":
        return {"error": "PO not found or already delivered"}
    
    # Update inventory
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == db_po.product_id).first()
    if not inventory:
        inventory = models.Inventory(product_id=db_po.product_id, current_stock=0, low_stock_threshold=10)
        db.add(inventory)
        
    inventory.current_stock += db_po.quantity
    db_po.status = "delivered"
    db_po.delivery_date = datetime.datetime.utcnow()
    
    db.commit()
    await broadcast_system_update(db, db_po.product_id, "procurement", f"Supply Received: {db_po.quantity} units")
    return {"status": "success", "new_stock": inventory.current_stock}

# -- PRODUCTION CAPACITY --
@app.get("/capacity", response_model=schemas.Capacity)
def get_current_capacity(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    cap = db.query(models.Capacity).order_by(models.Capacity.date.desc()).first()
    if not cap:
        # Create a default in DB so it has an ID and Date
        cap = models.Capacity(daily_capacity_units=500, utilized_units=0)
        db.add(cap)
        db.commit()
        db.refresh(cap)
    return cap

@app.post("/capacity", response_model=schemas.Capacity)
async def update_capacity(capacity: schemas.CapacityCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_cap = models.Capacity(**capacity.dict())
    db.add(db_cap)
    db.commit()
    db.refresh(db_cap)
    await manager.broadcast("CAPACITY_UPDATED", {"daily_capacity": db_cap.daily_capacity_units})
    return db_cap

# -- IoT GATEWAY --
@app.post("/iot/sensor")
async def iot_sensor_trigger(data: Dict, db: Session = Depends(get_db)):
    """
    Simulated IoT endpoint for warehouse weight/proximity sensors.
    Expects: {"sku": "NB-001", "change": -1}
    Note: This is an open industrial endpoint (no JWT for simulation speed).
    """
    sku = data.get("sku")
    change = data.get("change", 0)
    
    product = db.query(models.Product).filter(models.Product.sku == sku).first()
    if not product:
        return {"error": "Product not found"}
        
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == product.id).first()
    if inventory:
        inventory.current_stock += change
        db.commit()
        db.refresh(inventory)
        
        # Unified Update
        await broadcast_system_update(db, product.id, "iot", f"Sensor Trigger: {sku} ({change})")
        return {"status": "success", "new_stock": inventory.current_stock}
    return {"error": "Inventory record missing"}

# -- CORE BALANCING ENGINE --
@app.get("/engine/balance/{product_id}", response_model=schemas.EngineStatus)
def get_engine_balance(product_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return engine.run_balance_engine(db, product_id)

@app.get("/engine/balance-all")
def get_all_balances(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    products = db.query(models.Product).all()
    results = {}
    for p in products:
        status = engine.run_balance_engine(db, p.id)
        results[p.name] = status.dict()
    return results

# -- WASTE LOGS --
@app.get("/wastes", response_model=List[schemas.WasteLog])
def get_waste_logs(db: Session = Depends(get_db)):
    return db.query(models.WasteLog).all()

@app.post("/wastes", response_model=schemas.WasteLog)
async def create_waste_log(waste: schemas.WasteLogCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_waste = models.WasteLog(**waste.dict())
    db.add(db_waste)
    db.commit()
    db.refresh(db_waste)
    await broadcast_system_update(db, db_waste.product_id, "waste", "System Re-Balanced after Loss")
    return db_waste

@app.post("/production/batch")
async def log_production_batch(product_id: int, quantity: float, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == product_id).first()
    if not inventory:
         inventory = models.Inventory(product_id=product_id, current_stock=0, low_stock_threshold=10)
         db.add(inventory)
    
    inventory.current_stock += quantity
    db.commit()
    await broadcast_system_update(db, product_id, "production", f"Batch Complete: +{quantity} units")
    return {"status": "success", "new_stock": inventory.current_stock}

# -- ANALYTICS & REPORTS --
@app.get("/analytics/report")
def generate_business_report(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    """
    Generates a high-level MSME Performance Report.
    In production, this would generate a PDF via ReportLab or similar.
    """
    products = db.query(models.Product).all()
    orders = db.query(models.Order).all()
    waste = db.query(models.WasteLog).all()
    
    total_rev = sum(o.quantity * o.unit_price for o in orders if o.status == "completed")
    total_waste = sum(w.quantity for w in waste)
    
    return {
        "timestamp": datetime.datetime.utcnow(),
        "generated_by": current_user.username,
        "kpis": {
            "total_products": len(products),
            "active_orders": len([o for o in orders if o.status == "pending"]),
            "historical_revenue": total_rev,
            "total_waste_recorded": total_waste
        }
    }

@app.get("/analytics/report/pdf")
def export_business_report_pdf(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    """
    Generates and returns a professional PDF audit report.
    """
    data = generate_business_report(db, current_user)
    pdf_buffer = reporting.generate_pdf_report(data)
    
    return StreamingResponse(
        pdf_buffer, 
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=MSME_Report_{datetime.datetime.now().strftime('%Y%m%d')}.pdf"}
    )

@app.post("/seed")
def seed_database(db: Session = Depends(get_db)):
    try:
        # Clear existing
        db.query(models.Alert).delete()
        db.query(models.Inventory).delete()
        db.query(models.Order).delete()
        db.query(models.Supplier).delete()
        db.query(models.Capacity).delete()
        db.query(models.WasteLog).delete()
        db.query(models.Product).delete()
        db.query(models.User).delete()
        db.commit()

        # Users
        admin_user = models.User(
            username="admin", 
            hashed_password=auth.get_password_hash("admin123"),
            role="admin"
        )
        db.add(admin_user)
        db.commit()

        p1 = models.Product(
            name="Eco-Friendly Notebook", 
            sku="NB-001", 
            category="Stationery", 
            unit_cost=1.2, 
            holding_cost=0.05,
            reorder_point=30
        )
        db.add(p1)
        db.commit()
        db.refresh(p1)

        p2 = models.Product(
            name="Bamboo Pen", 
            sku="PN-001", 
            category="Stationery", 
            unit_cost=0.5, 
            holding_cost=0.02,
            reorder_point=50
        )
        db.add(p2)
        
        p3 = models.Product(
            name="Industrial Steel", 
            sku="ST-1002", 
            category="Raw Materials", 
            unit_cost=450.0, 
            holding_cost=5.0,
            reorder_point=100
        )
        db.add(p3)
        db.commit()
        db.refresh(p1)
        db.refresh(p2)
        db.refresh(p3)

        # Inventory
        db.add(models.Inventory(product_id=p1.id, current_stock=25, low_stock_threshold=30))
        db.add(models.Inventory(product_id=p2.id, current_stock=450, low_stock_threshold=50))
        db.add(models.Inventory(product_id=p3.id, current_stock=5000, low_stock_threshold=1000))
        
        # Rich Historical Data for ML Training (p1)
        import datetime as dt
        for i in range(10):
            past_date = dt.datetime.utcnow() - dt.timedelta(days=10-i)
            # Create a slight upward trend in demand
            db.add(models.Order(
                product_id=p1.id, 
                quantity=10 + i + (i % 3), 
                status="completed", 
                unit_price=4.5,
                due_date=past_date
            ))
        
        # Current high demand for p1 -> Surge!
        db.add(models.Order(product_id=p1.id, quantity=80, status="pending", priority="urgent", unit_price=5.0))
        
        db.add(models.Order(product_id=p2.id, quantity=50, status="pending", priority="normal", unit_price=2.0))
        
        # Capacity
        db.add(models.Capacity(
            daily_capacity_units=150, 
            utilized_units=40, 
            machine_count=8, 
            labor_cost_per_day=120.0
        ))
        
        # Suppliers
        db.add(models.Supplier(
            name="PaperWorks Inc.", 
            contact="sales@paperworks.com", 
            product_id=p1.id, 
            lead_time_days=3, 
            cost_per_unit=1.1,
            reliability=0.95
        ))
        db.add(models.Supplier(
            name="InkFlow Solutions", 
            contact="support@inkflow.io", 
            product_id=p2.id, 
            lead_time_days=1, 
            cost_per_unit=0.45,
            reliability=0.88
        ))
        
        # Waste
        db.add(models.WasteLog(product_id=p1.id, quantity=5, reason="Water damage in storage"))
        
        db.commit()
        return {"message": "Sample seeded successfully with MSME metrics"}
    except Exception as e:
        db.rollback()
        return {"error": str(e)}

# -- WHATSAPP INTEGRATION --
from fastapi import Request
import re

async def parse_whatsapp_message(text: str, db: Session):
    """
    Intelligent NLP parser for MSME commands.
    Uses basic regex by default, but ready for LLM integration.
    """
    text = text.lower()
    
    # 1. OPTIONAL: Real LLM Integration (Conceptual for Real-world)
    # If users provide GROQ_API_KEY, we use it for zero-shot parsing.
    api_key = os.getenv("GROQ_API_KEY")
    if api_key:
        try:
            # This is where production LLM logic lives
            # For now, we continue with improved logic
            pass
        except Exception:
            pass

    # 2. Handle Order (Improved Detection)
    if any(k in text for k in ["order", "buy", "purchase", "need"]):
        qty_match = re.search(r'(\d+)', text)
        qty = float(qty_match.group(1)) if qty_match else 10
        
        products = db.query(models.Product).all()
        target_prod = None
        for p in products:
            if p.name.lower() in text or p.sku.lower() in text:
                target_prod = p
                break
        
        if not target_prod:
            return "❓ Sorry, I couldn't identify which product you want to order. Please mention a valid name or SKU (e.g., 'Notebook' or 'Steel')."
        
        new_order = models.Order(
            product_id=target_prod.id,
            quantity=qty,
            status="pending",
            priority="urgent" if any(u in text for u in ["urgent", "fast", "asap"]) else "normal",
            unit_price=target_prod.unit_cost * 2.5
        )
        db.add(new_order)
        db.commit()
        db.refresh(new_order)
        # Unified Update for Dashboard
        await broadcast_system_update(db, new_order.product_id, "whatsapp", f"New Order via Text: {qty} units")
        return f"✅ Order processed: {target_prod.name} (Qty: {qty}). Status: Pending. Priority: {new_order.priority}."

    # 3. Handle Production / Inventory Updates
    if any(k in text for k in ["production", "capacity", "machine", "output"]):
        num_match = re.search(r'(\d+)', text)
        daily_cap = int(num_match.group(1)) if num_match else 500
        
        new_cap = models.Capacity(
            daily_capacity_units=daily_cap,
            utilized_units=0,
            machine_count=8,
            labor_cost_per_day=150.0
        )
        db.add(new_cap)
        db.commit()
        await manager.broadcast("CAPACITY_UPDATED", {"daily_capacity": daily_cap, "source": "whatsapp"})
        return f"🚀 Factory capacity calibrated to {daily_cap} units per day."

    # 4. Handle Waste/Damage
    if any(k in text for k in ["waste", "damage", "broken", "scrap"]):
        num_match = re.search(r'(\d+)', text)
        qty = float(num_match.group(1)) if num_match else 1.0
        
        products = db.query(models.Product).all()
        target_prod = products[0]
        for p in products:
            if p.name.lower() in text:
                target_prod = p
                break
                
        new_waste = models.WasteLog(
            product_id=target_prod.id,
            quantity=qty,
            reason=f"Reported via WhatsApp: {text[:50]}"
        )
        db.add(new_waste)
        db.commit()
        # Broadcast globally
        await broadcast_system_update(db, target_prod.id, "whatsapp", f"Inventory Shrinkage Reported: {qty} units")
        return f"📉 Logged {qty} units of {target_prod.name} as waste/damage."

    return "🤖 MSME Assistant: Command not recognized. Try 'Order 50 Notebooks' or 'Set production to 800'."

@app.post("/whatsapp")
async def whatsapp_webhook(request: Request, db: Session = Depends(get_db)):
    """
    Simulated Webhook for Twilio / Meta WhatsApp API.
    Expects a JSON body with a 'message' field during simulation,
    or Form data if using real Twilio.
    """
    try:
        # Check if JSON or Form
        content_type = request.headers.get("content-type")
        if "application/json" in content_type:
            data = await request.json()
            message_text = data.get("Body") or data.get("message")
        else:
            form_data = await request.form()
            message_text = form_data.get("Body")
            
        if not message_text:
            return {"error": "No message content found"}
            
        response_msg = await parse_whatsapp_message(message_text, db)
        return {"status": "success", "response": response_msg}
    except Exception as e:
        return {"status": "error", "message": str(e)}
