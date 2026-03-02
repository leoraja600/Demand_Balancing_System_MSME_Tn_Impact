from sqlalchemy.orm import Session
import models
import schemas
from datetime import datetime

import math

import random
import services

def run_balance_engine(db: Session, product_id: int) -> schemas.EngineStatus:
    # 1. FETCH DATA
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    inventory = db.query(models.Inventory).filter(models.Inventory.product_id == product_id).first()
    stock = inventory.current_stock if inventory else 0.0
    threshold = product.reorder_point if product else 10.0
    
    # Get active orders
    orders = db.query(models.Order).filter(models.Order.product_id == product_id, models.Order.status == "pending").all()
    demand = sum(order.quantity for order in orders)
    
    # Get recent historical demand for surge detection (last 15 completed orders)
    historical_orders = db.query(models.Order).filter(
        models.Order.product_id == product_id, 
        models.Order.status == "completed"
    ).order_by(models.Order.due_date.desc()).limit(15).all()
    
    num_hist = len(historical_orders)
    avg_hist_demand = sum(o.quantity for o in historical_orders) / num_hist if num_hist > 0 else demand
    is_demand_surge = demand > (avg_hist_demand * 1.4) and demand > 0

    # 2. WASTE ANALYSIS
    waste_logs = db.query(models.WasteLog).filter(models.WasteLog.product_id == product_id).all()
    total_waste = sum(w.quantity for w in waste_logs)
    total_produced = stock + demand + total_waste
    waste_percentage = (total_waste / total_produced * 100) if total_produced > 0 else 0.0

    # 3. CAPACITY & SUPPLY
    capacity = db.query(models.Capacity).order_by(models.Capacity.date.desc()).first()
    available_capacity = (capacity.daily_capacity_units - capacity.utilized_units) if capacity else 0.0
    machine_health = (capacity.machine_count * 0.9) if capacity else 0.0 # Simulating 90% machine uptime
    
    # 4. BALANCING & FORECASTING
    # ML-based Forecast
    ml_total_demand, ml_daily_avg = services.predict_future_demand(db, product_id)
    
    if ml_daily_avg > 0:
        forecast_base = ml_daily_avg
    else:
        # Fallback to moving average if ML has insufficient data
        recent_quantities = [o.quantity for o in historical_orders[:5]]
        forecast_base = (recent_quantities[0]*0.5 + recent_quantities[1]*0.3 + recent_quantities[2]*0.2) if len(recent_quantities) > 2 else avg_hist_demand
        
    trend_factor = 1.25 if is_demand_surge else 1.05
    simulated_forecast = forecast_base * trend_factor
    
    # 4b. CALCULATE STOCKOUT HORIZON
    days_to_stockout = services.calculate_stockout_date(stock, forecast_base)
    
    safety_factor = 1.4 if is_demand_surge else 1.15
    target_stock = simulated_forecast * safety_factor
    total_supply = stock + available_capacity
    
    risk_level = "info"
    balance_status = "balanced"
    recommendations = []
    
    # 5. COST OPTIMIZATION (EOQ Calculation)
    eoq = 0
    if product and product.holding_cost > 0:
        # Annual demand estimate (daily * 365)
        annual_demand = simulated_forecast * 365
        eoq = math.sqrt((2 * annual_demand * 5000) / (product.holding_cost * 12)) # 5000 setup cost (INR), 12 months

    # Recommendations and Alerts
    if is_demand_surge:
        risk_level = "warning"
        recommendations.append(schemas.RecommendationData(
            action="Scaling Response", 
            details=f"Demand surge detected! Increase daily capacity by {max(0, demand - available_capacity):.0f} units."
        ))

    if stock < threshold:
        risk_level = "critical"
        balance_status = "shortage"
        recommendations.append(schemas.RecommendationData(
            action="Urgent Reorder", 
            details=f"Stock ({stock}) is below threshold ({threshold}). Order {max(eoq, target_stock):.0f} units immediately."
        ))
        
        db_alert = models.Alert(message=f"CRITICAL: {product.name if product else 'Product'} stock critically low!", risk_level="critical")
        db.add(db_alert)
        db.commit()

    elif total_supply < target_stock:
        balance_status = "unbalanced"
        risk_level = "warning"
        recommendations.append(schemas.RecommendationData(
            action="Increase Production", 
            details=f"Supply gap of {(target_stock - total_supply):.1f} units identified for upcoming demand."
        ))

    elif total_supply > target_stock * 2.5:
        balance_status = "overstock"
        risk_level = "warning"
        recommendations.append(schemas.RecommendationData(
            action="Hold Production", 
            details="Excessive inventory detected. Divert labor to maintenance or other product lines."
        ))
        
    if waste_percentage > 8:
        recommendations.append(schemas.RecommendationData(
            action="Quality Audit", 
            details=f"High waste ({waste_percentage:.1f}%). Check machine calibration and material quality."
        ))

    # Financial Metrics
    total_inventory_value = stock * (product.unit_cost if product else 0)
    potential_revenue = sum(o.quantity * o.unit_price for o in orders)
    
    # Optimization Score (Real-world weighted)
    score = 100
    if stock < threshold: score -= 30
    if is_demand_surge: score -= 15
    if waste_percentage > 10: score -= 25
    if balance_status == "overstock": score -= 10
    optimization_score = max(0, score)

    db_alerts_return = db.query(models.Alert).filter(models.Alert.is_resolved == False).order_by(models.Alert.created_at.desc()).limit(5).all()
        
    return schemas.EngineStatus(
        supply_value=total_supply,
        demand_value=simulated_forecast,
        balance_status=balance_status,
        risk_level=risk_level,
        recommendations=recommendations,
        alerts=[schemas.Alert.from_orm(a) for a in db_alerts_return],
        waste_percentage=waste_percentage,
        total_inventory_value=total_inventory_value,
        potential_revenue=potential_revenue,
        optimization_score=optimization_score,
        is_demand_surge=is_demand_surge,
        days_to_stockout=days_to_stockout
    )
