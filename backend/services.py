import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import models

def predict_future_demand(db: Session, product_id: int, days_ahead: int = 7):
    """
    Predicts demand for the next N days using Linear Regression.
    """
    # 1. Fetch historical orders
    orders = db.query(models.Order).filter(
        models.Order.product_id == product_id,
        models.Order.status == "completed"
    ).order_by(models.Order.due_date.asc()).all()

    if len(orders) < 5:
        # Not enough data for ML, return a sensible default or simple average
        return 0.0, 0.0

    # 2. Prepare Data
    data = []
    for o in orders:
        data.append({
            "ds": o.due_date.timestamp(),
            "y": o.quantity
        })
    
    df = pd.DataFrame(data)
    
    # 3. Train Model
    X = df[['ds']].values
    y = df['y'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    # 4. Predict Future
    now = datetime.utcnow().timestamp()
    future_dates = []
    for i in range(1, days_ahead + 1):
        future_dates.append(now + (i * 86400)) # 86400 seconds in a day
        
    predictions = model.predict(np.array(future_dates).reshape(-1, 1))
    
    total_predicted_demand = sum(predictions)
    daily_avg_prediction = np.mean(predictions)
    
    return total_predicted_demand, daily_avg_prediction

def calculate_stockout_date(inventory_level: float, daily_demand_forecast: float):
    """
    Calculates how many days until inventory hits zero.
    """
    if daily_demand_forecast <= 0:
        return 99 # Infinite stock
    
    days_to_stockout = inventory_level / daily_demand_forecast
    return round(days_to_stockout, 1)
