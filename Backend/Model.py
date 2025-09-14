# model.py

import pandas as pd
from sklearn.linear_model import LinearRegression
import joblib

def train_and_save():
    df = pd.read_csv("rain.csv")

    # Keep only numeric columns we need
    X = df[["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
            "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]]
    y = df["ANNUAL"]

    # --- FIX: Handle NaN values ---
    # Option A: Drop rows with NaN
    # df = df.dropna(subset=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC","ANNUAL"])

    # Option B: Fill NaN with 0 (safer for rainfall data)
    X = X.fillna(0)
    y = y.fillna(0)

    # Train model
    model = LinearRegression()
    model.fit(X, y)

    # Save model
    joblib.dump(model, "rain_model.pkl")
    print("Model trained and saved as rain_model.pkl.....all ok")

if __name__ == "__main__":
    train_and_save()
