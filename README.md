# 🎓 Student Stress Level Predictor

> **An end-to-end ML web application** that predicts student stress levels using XGBoost — trained on 25,500 student records with 84.89% accuracy.

---

## 🚀 Live Demo
**Frontend:** Deployable on [Netlify](https://netlify.com)  
**Backend:** Deployable on [Render](https://render.com) / [Railway](https://railway.app)

---

## 🏗️ Project Structure

```
student-stress-level/
├── backend/                  # Python FastAPI REST API
│   ├── main.py               # API server (/predict endpoint)
│   ├── pipeline.py           # Full ML training pipeline (18 steps)
│   ├── predict.py            # CLI inference script
│   ├── best_model.joblib     # Trained XGBoost model
│   ├── onehot_encoder.joblib # Fitted encoder
│   ├── plots/                # EDA visualisation plots
│   └── requirements.txt
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── StatsSection.jsx
│   │   │   ├── Predictor.jsx     # Real-time prediction with animated gauge
│   │   │   ├── StressGauge.jsx   # SVG circular gauge
│   │   │   ├── About.jsx
│   │   │   └── FloatingOrbs.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   └── vite.config.js
│
├── netlify.toml              # Netlify deployment config
└── student-lifestyle-and-stress-dataset.csv
```

---

## ⚡ Quick Start

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
API runs at → `http://localhost:8000`

### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
App runs at → `http://localhost:5173`

---

## 🤖 ML Pipeline

| Step | Description |
|------|-------------|
| Data Cleaning | Group-by median imputation, anomaly clipping |
| EDA | Distribution plots, correlation heatmap, feature importance |
| Encoding | OneHotEncoding for categorical features (30 total features) |
| Model Comparison | Logistic Regression, Decision Tree, Random Forest, **XGBoost** |
| Tuning | GridSearchCV → `lr=0.2, max_depth=5, n_estimators=150` |
| Evaluation | Accuracy: **84.89%** · F1-Score: **0.7298** |

---

## 🛠️ Tech Stack

**Frontend:** React · Vite · CSS Modules · Framer Motion  
**Backend:** Python · FastAPI · Uvicorn  
**ML:** Pandas · Scikit-learn · XGBoost · Joblib  
**Deployment:** Netlify (frontend) · Render (backend)

---

## 📊 Dataset

- **Records:** 25,500 students  
- **Features:** Student Type, Sleep Hours, Study Hours, Social Media Hours, Attendance, Exam Pressure, Family Support, Month  
- **Target:** Stress Level (0 = Low, 1 = High)
