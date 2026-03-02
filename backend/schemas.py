from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Products
class ProductBase(BaseModel):
    name: str
    sku: str
    category: str
    unit_cost: float = 0.0
    holding_cost: float = 0.0
    reorder_point: float = 10.0

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    class Config:
        from_attributes = True

# Inventory
class InventoryBase(BaseModel):
    product_id: int
    current_stock: float
    low_stock_threshold: float

class InventoryCreate(InventoryBase):
    pass

class Inventory(InventoryBase):
    id: int
    product: Optional[Product] = None
    class Config:
        from_attributes = True

# Orders
class OrderBase(BaseModel):
    product_id: int
    quantity: float
    unit_price: float = 0.0
    status: str = "pending"
    priority: str = "normal"

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    due_date: datetime
    product: Optional[Product] = None
    class Config:
        from_attributes = True

# Suppliers
class SupplierBase(BaseModel):
    name: str
    contact: str
    product_id: int
    lead_time_days: int
    cost_per_unit: float = 0.0
    reliability: float = 1.0

class SupplierCreate(SupplierBase):
    pass

class Supplier(SupplierBase):
    id: int
    product: Optional[Product] = None
    class Config:
        from_attributes = True

# Capacity
class CapacityBase(BaseModel):
    daily_capacity_units: float
    utilized_units: float = 0.0
    machine_count: int = 5
    labor_cost_per_day: float = 0.0

class CapacityCreate(CapacityBase):
    pass

class Capacity(CapacityBase):
    id: int
    date: datetime
    class Config:
        from_attributes = True

# Waste Logs
class WasteLogBase(BaseModel):
    product_id: int
    quantity: float
    reason: str

class WasteLogCreate(WasteLogBase):
    pass

class WasteLog(WasteLogBase):
    id: int
    timestamp: datetime
    product: Optional[Product] = None
    class Config:
        from_attributes = True

# Alerts
class AlertBase(BaseModel):
    message: str
    risk_level: str

class AlertCreate(AlertBase):
    pass

class Alert(AlertBase):
    id: int
    created_at: datetime
    is_resolved: bool
    class Config:
        from_attributes = True

# Recommendations/Engine specific Schemas
class RecommendationData(BaseModel):
    action: str
    details: str

class EngineStatus(BaseModel):
    supply_value: float
    demand_value: float
    balance_status: str
    risk_level: str
    recommendations: List[RecommendationData]
    alerts: List[Alert]
    # New metrics for real-world usage
    waste_percentage: float = 0.0
    total_inventory_value: float = 0.0
    potential_revenue: float = 0.0
    optimization_score: float = 0.0 # 0-100
    is_demand_surge: bool = False
    days_to_stockout: float = 0.0
# User Auth Schemas
class UserBase(BaseModel):
    username: str
    role: str = "staff"

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Purchase Orders
class PurchaseOrderBase(BaseModel):
    supplier_id: int
    product_id: int
    quantity: float
    unit_price: float = 0.0
    status: str = "draft"

class PurchaseOrderCreate(PurchaseOrderBase):
    pass

class PurchaseOrder(PurchaseOrderBase):
    id: int
    order_date: datetime
    delivery_date: Optional[datetime] = None
    supplier: Optional[Supplier] = None
    product: Optional[Product] = None
    class Config:
        from_attributes = True
