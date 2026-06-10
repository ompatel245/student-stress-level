import sys
import argparse
import pandas as pd
import joblib

def main():
    parser = argparse.ArgumentParser(description="Predict student Stress Level using the trained XGBoost model.")
    parser.add_argument("--student_type", type=str, choices=["school", "college", "working_student"], help="Type of student")
    parser.add_argument("--sleep_hours", type=float, help="Daily sleep hours")
    parser.add_argument("--study_hours", type=float, help="Daily study hours")
    parser.add_argument("--social_media_hours", type=float, help="Daily social media hours")
    parser.add_argument("--attendance", type=float, help="Attendance percentage (0-100)")
    parser.add_argument("--exam_pressure", type=int, choices=range(1, 11), help="Exam pressure scale (1-10)")
    parser.add_argument("--family_support", type=int, choices=range(1, 11), help="Family support scale (1-10)")
    parser.add_argument("--month", type=int, choices=range(1, 13), help="Month of academic year (1-12)")

    args = parser.parse_args()

    # Load artifacts
    try:
        model = joblib.load("best_model.joblib")
        ohe = joblib.load("onehot_encoder.joblib")
    except FileNotFoundError:
        print("Error: Saved model or encoder not found. Please run pipeline.py first.")
        sys.exit(1)

    # Use a default sample input if no arguments are provided
    if len(sys.argv) == 1:
        print("No command-line arguments provided. Running prediction on a default high-stress student sample:")
        input_data = {
            "Student_Type": "college",
            "Sleep_Hours": 4.5,
            "Study_Hours": 9.0,
            "Social_Media_Hours": 6.5,
            "Attendance": 68.5,
            "Exam_Pressure": 9,
            "Family_Support": 2,
            "Month": 12
        }
        for k, v in input_data.items():
            print(f"  {k}: {v}")
    else:
        # Check if all required arguments are present
        required = ["student_type", "sleep_hours", "study_hours", "social_media_hours", "attendance", "exam_pressure", "family_support", "month"]
        missing = [arg for arg in required if getattr(args, arg) is None]
        if missing:
            print(f"Error: Missing required arguments: {', '.join(missing)}")
            print("Usage example: python predict.py --student_type college --sleep_hours 7.5 --study_hours 5.0 --social_media_hours 2.0 --attendance 92.0 --exam_pressure 4 --family_support 8 --month 5")
            sys.exit(1)

        input_data = {
            "Student_Type": args.student_type,
            "Sleep_Hours": args.sleep_hours,
            "Study_Hours": args.study_hours,
            "Social_Media_Hours": args.social_media_hours,
            "Attendance": args.attendance,
            "Exam_Pressure": args.exam_pressure,
            "Family_Support": args.family_support,
            "Month": args.month
        }

    # Format input into a DataFrame
    input_df = pd.DataFrame([input_data])

    # Preprocess categorical features using the saved OneHotEncoder
    categorical_cols = ["Student_Type", "Family_Support", "Month"]
    # Ensure they are cast to string for the encoder
    for col in categorical_cols:
        input_df[col] = input_df[col].astype(str)

    encoded_feat = ohe.transform(input_df[categorical_cols])
    encoded_cols = ohe.get_feature_names_out(categorical_cols)
    df_encoded = pd.DataFrame(encoded_feat, columns=encoded_cols, index=input_df.index)

    # Drop categorical features and concat encoded features
    df_ml = input_df.drop(columns=categorical_cols)
    df_ml = pd.concat([df_ml, df_encoded], axis=1)

    # Ensure column ordering matches training
    feature_names = model.feature_names_in_
    df_ml = df_ml[feature_names]

    # Predict
    pred = model.predict(df_ml)[0]
    prob = model.predict_proba(df_ml)[0]

    # Print results
    print("\n" + "="*40)
    print("PREDICTION RESULT")
    print("="*40)
    print(f"Predicted Stress Level Class: {pred}")
    print(f"Confidence (Probability):")
    print(f" - Low Stress (Class 0):  {prob[0]*100:.2f}%")
    print(f" - High Stress (Class 1): {prob[1]*100:.2f}%")
    
    if pred == 1:
        print("\nRisk Level: HIGH STRESS detected. Recommendation: Suggest stress management workshops or support systems.")
    else:
        print("\nRisk Level: NORMAL/LOW STRESS. Recommendation: Maintenance of healthy habits and routine checkups.")
    print("="*40)

if __name__ == "__main__":
    main()
