# MSME BalanceEngine Premium: Enterprise OS

## 🌟 Vision
This is a production-ready **Industry 4.0** operating system designed for Micro, Small, and Medium Enterprises. It transforms raw warehouse data into actionable business intelligence using Machine Learning and IoT.

## 🚀 Advanced Features
- **🛡️ JWT Security**: High-level authentication with Bearer tokens and Bcrypt encryption.
- **🤖 ML Demand Forecasting**: Scikit-Learn based Linear Regression predicting 7-day demand horizons.
- **📡 IoT Gateway**: Real-time warehouse sensor integration via industrial POST webhooks.
- **📈 Stockout Horizon**: Predictive alerts showing exactly how many days of stock remain.
- **📄 Professional PDF Audits**: Export audit-ready performance reports with a single click.
- **💬 WhatsApp NLP Gateway**: Remote warehouse management via natural language commands.
- **💎 Glassmorphism UI**: High-end enterprise design system with real-time WebSocket notifications.

## 🛠️ Tech Stack
- **Frontend**: React + Vite + Recharts + Lucide + Axios.
- **Backend**: FastAPI + SQLAlchemy + JWT (Auth) + Scikit-Learn (ML) + ReportLab (PDF).
- **Communication**: Bi-directional WebSockets for live sensor & bot alerts.

## 🏗️ Deployment Guide

### Phase 1: Backend Environment
1. Navigate to `/backend`.
2. Install the enterprise dependency stack:
   ```bash
   pip install -r requirements.txt
   ```
3. Boot the API Gateway:
   ```bash
   uvicorn main:app --reload
   ```

### Phase 2: Frontend Environment
1. Navigate to `/frontend`.
2. Install React dependencies:
   ```bash
   npm install
   ```
3. Start the UI:
   ```bash
   npm run dev
   ```

## 🔐 Credentials
- **Username**: `admin`
- **Password**: `admin123`

## 📊 Default Simulation Case
Upon first launch, the system seeds a **Stationery Factory** scenario:
- **Product A**: Eco-Friendly Notebooks (Simulating a High-Growth Surge).
- **Product B**: Bamboo Pens (Simulating a Stable, Healthy Stock).
- **Automation**: The system generates 10 days of historical data to immediately provide the ML model with training context.

---
*Developed for the Modern MSME Frontier.*
