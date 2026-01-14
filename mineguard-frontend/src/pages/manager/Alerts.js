import React, { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const BASE_URL = "http://localhost:5000"; // 🔥 Change if needed

const Alerts = () => {
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [resolvedAlerts, setResolvedAlerts] = useState([]);
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("low");
  const [activeTab, setActiveTab] = useState("active"); // "active" or "resolved"

  useEffect(() => {
    fetchAlerts();
  }, []);

  // 🔥 Utility function to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // ✅ Fetch both active and resolved alerts
  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/manager/alerts`, getAuthHeaders());
      const allAlerts = response.data.alerts;

      console.log("🔄 Fetched Alerts:", allAlerts); // ✅ Debug log

      setActiveAlerts(allAlerts.filter(alert => alert.status === "active")); 
      setResolvedAlerts(allAlerts.filter(alert => alert.status === "resolved")); 
    } catch (error) {
      console.error("🚨 Error fetching alerts:", error);
    }
  };

  // ✅ Create a new alert
  const createAlert = async () => {
    if (!message) return alert("⚠️ Alert message cannot be empty!");
    try {
      await axios.post(`${BASE_URL}/manager/alerts`, { message, priority }, getAuthHeaders());
      fetchAlerts(); // Refresh alerts after creating a new one
      setMessage(""); // Clear input field
    } catch (error) {
      console.error("🚨 Error creating alert:", error);
    }
  };

  // ✅ Resolve an alert and instantly update UI
  const resolveAlert = async (alertId) => {
    try {
      const response = await axios.patch(`${BASE_URL}/manager/alerts/${alertId}`, {}, getAuthHeaders());
      const resolvedAlert = response.data.alert; // Get updated alert

      // ✅ Remove from active list and add to resolved list
      setActiveAlerts(prev => prev.filter(alert => alert.id !== alertId));
      setResolvedAlerts(prev => [...prev, resolvedAlert]); // Add to resolved alerts
    } catch (error) {
      console.error("🚨 Error resolving alert:", error.response?.data || error);
    }
  };

  return (
    <DashboardLayout role="manager">
      <div className="p-6">
        {/* Create Alert */}
        <h2 className="text-xl font-bold">Create Alert</h2>
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter alert message"
            className="border w-full p-2 rounded-lg mb-2"
          ></textarea>
          <div className="flex items-center gap-2">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="border p-2 rounded">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button onClick={createAlert} className="bg-blue-500 text-white px-4 py-2 rounded shadow-md hover:bg-blue-600 transition">
              Send Alert
            </button>
          </div>
        </div>

        {/* Tabs for Active & Resolved Alerts */}
        <div className="mt-6 flex space-x-4">
          <button onClick={() => setActiveTab("active")} className={`px-4 py-2 rounded ${activeTab === "active" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Active Alerts</button>
          <button onClick={() => setActiveTab("resolved")} className={`px-4 py-2 rounded ${activeTab === "resolved" ? "bg-blue-500 text-white" : "bg-gray-200"}`}>Resolved Alerts</button>
        </div>

        {/* Alerts List */}
        <h2 className="text-xl font-bold mt-6">{activeTab === "active" ? "Active Alerts" : "Resolved Alerts"}</h2>
        <ul>
          {(activeTab === "active" ? activeAlerts : resolvedAlerts).length > 0 ? (
            (activeTab === "active" ? activeAlerts : resolvedAlerts).map((alert) => (
              <li key={alert.id} className="border p-4 my-2 rounded-lg bg-gray-100 shadow-md flex justify-between items-center">
                <div>
                  <p className="font-medium">{alert.message}</p>
                  <span className={`px-2 py-1 text-xs font-bold text-white rounded ${alert.priority === "high" ? "bg-red-500" : alert.priority === "medium" ? "bg-yellow-500" : "bg-green-500"}`}>
                    {alert.priority.toUpperCase()}
                  </span>
                </div>
                {activeTab === "active" && (
                  <button
                    onClick={() => resolveAlert(alert.id)}
                    className="bg-green-500 text-white px-4 py-2 rounded shadow-md hover:bg-green-600 transition"
                  >
                    Mark Resolved
                  </button>
                )}
              </li>
            ))
          ) : (
            <p className="text-gray-500">No {activeTab === "active" ? "active" : "resolved"} alerts.</p>
          )}
        </ul>
      </div>
    </DashboardLayout>
  );
};

export default Alerts;
