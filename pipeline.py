import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

# Ensure the plots directory exists
os.makedirs("plots", exist_ok=True)

print("="*50)
print("STEP 1 & 2: LOAD & INSPECT DATASET")
print("="*50)
csv_path = "student-lifestyle-and-stress-dataset.csv"
df = pd.read_csv(csv_path)

print(f"Dataset Shape: {df.shape}")
print(f"Columns: {list(df.columns)}")
print("\nData Types:")
print(df.dtypes)
print("\nFirst 5 Rows:")
print(df.head())
print("\nSummary Statistics:")
print(df.describe())
print("\nMissing Values Count:")
print(df.isnull().sum())

print("\n" + "="*50)
print("STEP 3: TARGET ANALYSIS")
print("="*50)
target_col = "Stress_Level"
unique_targets = df[target_col].value_counts()
print(f"Target Column: {target_col}")
print("Unique values of Target (Stress_Level):")
print(unique_targets)
print("Classification Task: Target is discrete binary.")

print("\n" + "="*50)
print("STEP 4: EXPLORATORY DATA ANALYSIS (EDA)")
print("="*50)
# 1. Target Distribution Plot
plt.figure(figsize=(6, 4))
sns.countplot(x=df[target_col], palette="Set2")
plt.title("Distribution of Stress Level (Target)")
plt.xlabel("Stress Level")
plt.ylabel("Count")
plt.tight_layout()
plt.savefig("plots/target_distribution.png")
plt.close()
print("Saved plots/target_distribution.png")

# 2. Correlation Heatmap (numerical columns only)
num_cols = ['Sleep_Hours', 'Study_Hours', 'Social_Media_Hours', 'Attendance']
plt.figure(figsize=(8, 6))
sns.heatmap(df[num_cols + [target_col]].corr(), annot=True, cmap="coolwarm", fmt=".3f", linewidths=0.5)
plt.title("Correlation Heatmap of Numerical Features")
plt.tight_layout()
plt.savefig("plots/correlation_heatmap.png")
plt.close()
print("Saved plots/correlation_heatmap.png")

# 3. Boxplot: Sleep Hours by Stress Level
plt.figure(figsize=(6, 4))
sns.boxplot(x=target_col, y="Sleep_Hours", data=df, palette="Pastel1")
plt.title("Sleep Hours vs Stress Level")
plt.tight_layout()
plt.savefig("plots/sleep_hours_boxplot.png")
plt.close()
print("Saved plots/sleep_hours_boxplot.png")

# 4. Boxplot: Study Hours by Stress Level
plt.figure(figsize=(6, 4))
sns.boxplot(x=target_col, y="Study_Hours", data=df, palette="Pastel2")
plt.title("Study Hours vs Stress Level")
plt.tight_layout()
plt.savefig("plots/study_hours_boxplot.png")
plt.close()
print("Saved plots/study_hours_boxplot.png")

print("\n" + "="*50)
print("STEP 5: DATA CLEANING VALIDATION")
print("="*50)
# Drop duplicate rows if any
initial_rows = len(df)
df = df.drop_duplicates()
final_rows = len(df)
print(f"Dropped {initial_rows - final_rows} duplicate rows. Remaining: {final_rows}")
# Ensure no nulls are present (they should already be cleaned in step 5)
if df.isnull().sum().sum() > 0:
    print("Found unexpected missing values, performing quick median/mode fill.")
    df = df.fillna(df.median(numeric_only=True))
    df = df.fillna(df.mode().iloc[0])

print("\n" + "="*50)
print("STEP 6 & 7: FEATURE ENGINEERING & CATEGORICAL DATA ENCODING")
print("="*50)
# Columns specified for OneHotEncoder: Student_Type, Family_Support, Month
categorical_cols = ["Student_Type", "Family_Support", "Month"]
print(f"Applying OneHotEncoder to: {categorical_cols}")

# Cast to string/category to ensure correct encoding representation
for col in categorical_cols:
    df[col] = df[col].astype(str)

# Initialize OneHotEncoder
ohe = OneHotEncoder(handle_unknown='ignore', sparse_output=False)
encoded_feat = ohe.fit_transform(df[categorical_cols])
encoded_cols = ohe.get_feature_names_out(categorical_cols)
df_encoded = pd.DataFrame(encoded_feat, columns=encoded_cols, index=df.index)

# Drop original categorical columns and concatenate the encoded ones
df_ml = df.drop(columns=categorical_cols)
df_ml = pd.concat([df_ml, df_encoded], axis=1)

# Save the encoder for inference
joblib.dump(ohe, "onehot_encoder.joblib")
print("Encoder saved to onehot_encoder.joblib")

print("\n" + "="*50)
print("STEP 8: TRAIN-TEST SPLIT")
print("="*50)
X = df_ml.drop(columns=[target_col])
y = df_ml[target_col]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(f"Train set shape: {X_train.shape}")
print(f"Test set shape: {X_test.shape}")

print("\n" + "="*50)
print("STEP 9 & 10: BUILD BASELINE MODEL & EVALUATE")
print("="*50)
baseline_model = LogisticRegression(max_iter=1000, random_state=42)
baseline_model.fit(X_train, y_train)
y_pred_baseline = baseline_model.predict(X_test)

accuracy_bl = accuracy_score(y_test, y_pred_baseline)
precision_bl = precision_score(y_test, y_pred_baseline)
recall_bl = recall_score(y_test, y_pred_baseline)
f1_bl = f1_score(y_test, y_pred_baseline)

print(f"Baseline (Logistic Regression) Metrics on Test Set:")
print(f" - Accuracy:  {accuracy_bl:.4f}")
print(f" - Precision: {precision_bl:.4f}")
print(f" - Recall:    {recall_bl:.4f}")
print(f" - F1 Score:  {f1_bl:.4f}")

print("\n" + "="*50)
print("STEP 11: TRAIN ADVANCED MODELS")
print("="*50)
# 1. Decision Tree
dt = DecisionTreeClassifier(random_state=42)
dt.fit(X_train, y_train)
y_pred_dt = dt.predict(X_test)

# 2. Random Forest
rf = RandomForestClassifier(random_state=42)
rf.fit(X_train, y_train)
y_pred_rf = rf.predict(X_test)

# 3. XGBoost
xgb = XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss')
xgb.fit(X_train, y_train)
y_pred_xgb = xgb.predict(X_test)

print("Advanced models trained successfully.")

print("\n" + "="*50)
print("STEP 12: COMPARE MODELS")
print("="*50)
models_metrics = {
    "Logistic Regression (Baseline)": (accuracy_bl, f1_bl, baseline_model),
    "Decision Tree": (accuracy_score(y_test, y_pred_dt), f1_score(y_test, y_pred_dt), dt),
    "Random Forest": (accuracy_score(y_test, y_pred_rf), f1_score(y_test, y_pred_rf), rf),
    "XGBoost": (accuracy_score(y_test, y_pred_xgb), f1_score(y_test, y_pred_xgb), xgb)
}

comparison_data = []
for model_name, (acc, f1, model_obj) in models_metrics.items():
    comparison_data.append({
        "Model": model_name,
        "Accuracy": round(acc, 4),
        "F1 Score": round(f1, 4)
    })

comparison_df = pd.DataFrame(comparison_data)
print("Comparison Table:")
print(comparison_df.to_string(index=False))

# Identify the best model based on F1-Score (usually the best balanced metric)
best_model_name = comparison_df.loc[comparison_df['F1 Score'].idxmax()]['Model']
best_model_obj = models_metrics[best_model_name][2]
print(f"\nBest Performing Model: {best_model_name}")

print("\n" + "="*50)
print("STEP 13 & 14: HYPERPARAMETER TUNING & RETRAIN")
print("="*50)
# Let's perform GridSearchCV on the best model.
# Define parameter grid depending on which model won.
if "XGBoost" in best_model_name:
    param_grid = {
        'n_estimators': [50, 100, 150],
        'max_depth': [3, 5, 7],
        'learning_rate': [0.05, 0.1, 0.2]
    }
    grid_search = GridSearchCV(XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss'), 
                               param_grid, cv=3, scoring='f1', n_jobs=-1)
elif "Random Forest" in best_model_name:
    param_grid = {
        'n_estimators': [50, 100, 150],
        'max_depth': [5, 10, None],
        'min_samples_split': [2, 5, 10]
    }
    grid_search = GridSearchCV(RandomForestClassifier(random_state=42), 
                               param_grid, cv=3, scoring='f1', n_jobs=-1)
else:
    # Fallback to tuning Random Forest just in case
    param_grid = {
        'n_estimators': [50, 100],
        'max_depth': [5, 10]
    }
    grid_search = GridSearchCV(RandomForestClassifier(random_state=42), 
                               param_grid, cv=3, scoring='f1', n_jobs=-1)

print(f"Tuning {best_model_name} parameters using GridSearchCV...")
grid_search.fit(X_train, y_train)

best_params = grid_search.best_params_
best_tuned_model = grid_search.best_estimator_

print(f"Best parameters found: {best_params}")
y_pred_tuned = best_tuned_model.predict(X_test)
tuned_acc = accuracy_score(y_test, y_pred_tuned)
tuned_f1 = f1_score(y_test, y_pred_tuned)
print(f"Tuned {best_model_name} Test Accuracy: {tuned_acc:.4f}, Test F1 Score: {tuned_f1:.4f}")

print("\n" + "="*50)
print("STEP 15: FEATURE IMPORTANCE")
print("="*50)
# We plot feature importance for the tuned model (which is tree-based: Random Forest or XGBoost)
if hasattr(best_tuned_model, 'feature_importances_'):
    importances = best_tuned_model.feature_importances_
    features = X.columns
    feat_imp_df = pd.DataFrame({'Feature': features, 'Importance': importances})
    feat_imp_df = feat_imp_df.sort_values(by='Importance', ascending=False)
    
    print("Top 10 Important Features:")
    print(feat_imp_df.head(10).to_string(index=False))
    
    # Save Feature Importance Plot
    plt.figure(figsize=(10, 6))
    sns.barplot(x='Importance', y='Feature', data=feat_imp_df.head(15), palette="viridis")
    plt.title("Feature Importance of Final Model")
    plt.tight_layout()
    plt.savefig("plots/feature_importance.png")
    plt.close()
    print("Saved plots/feature_importance.png")
else:
    print("The final model does not support direct feature importance visualization.")

print("\n" + "="*50)
print("STEP 16: SAVE MODEL")
print("="*50)
model_filename = "best_model.joblib"
joblib.dump(best_tuned_model, model_filename)
print(f"Model successfully saved to {model_filename}")
print("="*50)
