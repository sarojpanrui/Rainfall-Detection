import React, { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

function RainfallPredictor() {
  const [inputs, setInputs] = useState({
    JAN: "", FEB: "", MAR: "", APR: "", MAY: "", JUN: "",
    JUL: "", AUG: "", SEP: "", OCT: "", NOV: "", DEC: ""
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(
            Object.entries(inputs).map(([k, v]) => [k, parseFloat(v) || 0])
          )
        ),
      });

      const data = await response.json();
      if (data.predicted_annual_rainfall !== undefined) {
        setPrediction(data);
      } else {
        alert("Error: " + JSON.stringify(data));
      }
    } catch (error) {
      alert("Server error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Chart data
  const monthlyData = Object.entries(inputs).map(([month, value]) => ({
    month,
    rainfall: parseFloat(value) || 0
  }));

  const seasonalData = prediction
    ? Object.entries(prediction.seasonal_rainfall).map(([season, value]) => ({
        name: season,
        value
      }))
    : [];

  const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626"];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-8">
      <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-7xl w-full">
        <h1 className="text-4xl font-bold text-center text-blue-700 mb-10">
          Rainfall Prediction System
        </h1>

        {/* Input Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            Input: Monthly Rainfall Data (in mm)
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {Object.keys(inputs).map((month) => (
                <div key={month} className="flex flex-col">
                  <label className="text-sm font-semibold text-gray-600 mb-1">
                    {month}
                  </label>
                  <input
                    type="number"
                    name={month}
                    value={inputs[month]}
                    onChange={handleChange}
                    step="0.01"
                    placeholder="Enter value"
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="text-center">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-8 py-3 rounded-lg shadow-md transition"
              >
                {loading ? "Predicting..." : "Predict Rainfall"}
              </button>
            </div>
          </form>
        </section>

        {/* Output Section */}
        {prediction && (
          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Output: Predicted Rainfall Results
            </h2>

            <div className="grid md:grid-cols-2 gap-10">
              {/* Annual Rainfall */}
              <div className="bg-blue-50 p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold text-blue-700 mb-4 text-center">
                  Predicted Annual Rainfall
                </h3>
                <p className="text-center text-3xl font-extrabold text-blue-900">
                  {prediction.predicted_annual_rainfall} mm
                </p>
              </div>

              {/* Seasonal Rainfall */}
              <div className="bg-green-50 p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold text-green-700 mb-4 text-center">
                  Predicted Seasonal Rainfall
                </h3>
                <ul className="space-y-2 text-lg text-gray-700">
                  {Object.entries(prediction.seasonal_rainfall).map(
                    ([season, value]) => (
                      <li
                        key={season}
                        className="flex justify-between px-4 py-2 bg-white rounded-lg shadow"
                      >
                        <span className="font-semibold">{season}</span>
                        <span>{value} mm</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            {/* Charts */}
            <div className="mt-12 grid lg:grid-cols-2 gap-12">
              {/* Monthly Chart */}
              <div>
                <h4 className="text-lg font-semibold text-gray-700 mb-3 text-center">
                  Monthly Rainfall (Input Data)
                </h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="rainfall" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Seasonal Chart */}
              <div>
                <h4 className="text-lg font-semibold text-gray-700 mb-3 text-center">
                  Seasonal Rainfall (Predicted)
                </h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={seasonalData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      label
                    >
                      {seasonalData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default RainfallPredictor;
