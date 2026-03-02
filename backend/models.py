from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
import datetime
from database import Base

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    sku = Column(String, unique=True, index=True)
    category = Column(String)
    unit_cost = Column(Float, default=0.0)
    holding_cost = Column(Float, default=0.0) # Cost to hold 1 unit for 1 day
    reorder_point = Column(Float, default=10.0)

class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    current_stock = Column(Float, default=0.0)
    low_stock_threshold = Column(Float, default=10.0)
    product = relationship("Product")

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Float)
    unit_price = Column(Float, default=0.0)
    status = Column(String, default="pending") # pending, completed, cancelled
    priority = Column(String, default="normal") # normal, urgent
    due_date = Column(DateTime, default=datetime.datetime.utcnow)
    product = relationship("Product")

class Supplier(Base):
    __tablename__ = "suppliers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    contact = Column(String)
    product_id = Column(Integer, ForeignKey("products.id"))
    lead_time_days = Column(Integer, default=1)
    cost_per_unit = Column(Float, default=0.0)
    reliability = Column(Float, default=1.0) # 0.0 to 1.0 score
    product = relationship("Product")

class Capacity(Base):
    __tablename__ = "capacity"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    daily_capacity_units = Column(Float, default=100.0)
    utilized_units = Column(Float, default=0.0)
    machine_count = Column(Integer, default=5)
    labor_cost_per_day = Column(Float, default=100.0)

class WasteLog(Base):
    __tablename__ = "waste_logs"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Float)
    reason = Column(String) # Production error, Expiry, Damage
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    product = relationship("Product")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    message = Column(String)
    risk_level = Column(String) # info, warning, critical
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    is_resolved = Column(Boolean, default=False)
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="staff") # admin, manager, staff
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"
    id = Column(Integer, primary_key=True, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Float)
    unit_price = Column(Float, default=0.0)
    status = Column(String, default="draft") # draft, sent, delivered, cancelled
    order_date = Column(DateTime, default=datetime.datetime.now)
    delivery_date = Column(DateTime, nullable=True)
    
    supplier = relationship("Supplier")
    product = relationship("Product")
