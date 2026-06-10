from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import pandas as pd
import joblib
import os

app = FastAPI(title="Student Stress Predictor API", version="1.0.0")

# Allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve EDA plots as static files
plots_dir = os.path.join(os.path.dirname(__file__), "plots")
if os.path.exists(plots_dir):
    app.mount("/plots", StaticFiles(directory=plots_dir), name="plots")

# Load model artifacts once at startup
BASE_DIR = os.path.dirname(__file__)

@app.on_event("startup")
def load_artifacts():
    global model, ohe
    model = joblib.load(os.path.join(BASE_DIR, "best_model.joblib"))
    ohe = joblib.load(os.path.join(BASE_DIR, "onehot_encoder.joblib"))

class StudentInput(BaseModel):
    student_type: str = Field(..., description="school | college | working_student")
    sleep_hours: float = Field(..., ge=2.0, le=10.0)
    study_hours: float = Field(..., ge=0.0, le=16.0)
    social_media_hours: float = Field(..., ge=0.0, le=10.0)
    attendance: float = Field(..., ge=0.0, le=100.0)
    exam_pressure: int = Field(..., ge=1, le=10)
    family_support: int = Field(..., ge=1, le=10)
    month: int = Field(..., ge=1, le=12)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Student Stress Predictor API is running."}

@app.post("/predict")
def predict(data: StudentInput):
    try:
        input_dict = {
            "Student_Type": data.student_type,
            "Sleep_Hours": data.sleep_hours,
            "Study_Hours": data.study_hours,
            "Social_Media_Hours": data.social_media_hours,
            "Attendance": data.attendance,
            "Exam_Pressure": data.exam_pressure,
            "Family_Support": data.family_support,
            "Month": data.month,
        }
        input_df = pd.DataFrame([input_dict])

        categorical_cols = ["Student_Type", "Family_Support", "Month"]
        for col in categorical_cols:
            input_df[col] = input_df[col].astype(str)

        encoded_feat = ohe.transform(input_df[categorical_cols])
        encoded_cols = ohe.get_feature_names_out(categorical_cols)
        df_encoded = pd.DataFrame(encoded_feat, columns=encoded_cols, index=input_df.index)

        df_ml = input_df.drop(columns=categorical_cols)
        df_ml = pd.concat([df_ml, df_encoded], axis=1)
        df_ml = df_ml[model.feature_names_in_]

        pred = int(model.predict(df_ml)[0])
        proba = model.predict_proba(df_ml)[0].tolist()

        return {
            "prediction": pred,
            "probability_low_stress": round(proba[0] * 100, 2),
            "probability_high_stress": round(proba[1] * 100, 2),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
