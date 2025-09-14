# app.py (extended)

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)

# Load trained model (Annual)
annual_model = joblib.load("rain_model.pkl")

# Seasonal model can be same (LinearRegression) but trained separately
# For simplicity, we calculate seasons directly from monthly input

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]

        features = [data.get(m, 0) for m in months]
        features = np.array(features).reshape(1, -1)

        # Predict annual rainfall using ML model
        annual_prediction = annual_model.predict(features)[0]

        # Seasonal calculations (sum of inputs)
        winter = data.get("JAN", 0) + data.get("FEB", 0)
        pre_monsoon = data.get("MAR", 0) + data.get("APR", 0) + data.get("MAY", 0)
        monsoon = data.get("JUN", 0) + data.get("JUL", 0) + data.get("AUG", 0) + data.get("SEP", 0)
        post_monsoon = data.get("OCT", 0) + data.get("NOV", 0) + data.get("DEC", 0)

        return jsonify({
            "predicted_annual_rainfall": round(float(annual_prediction), 2),
            "seasonal_rainfall": {
                "Winter (Jan-Feb)": round(float(winter), 2),
                "Pre-Monsoon (Mar-May)": round(float(pre_monsoon), 2),
                "Monsoon (Jun-Sep)": round(float(monsoon), 2),
                "Post-Monsoon (Oct-Dec)": round(float(post_monsoon), 2),
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


if __name__ == "__main__":
    app.run(debug=True, port=5000)
