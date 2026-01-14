import React, { useEffect, useState } from "react";
import axios from "axios";
import { AlertTriangle, Flame, Factory } from "lucide-react";
import moment from "moment";
import DashboardLayout from "../../components/DashboardLayout";

const getPriorityStyles = (priority) => {
  switch (priority) {
    case "high":
      return { color: "text-red-600", icon: <Flame className="text-red-600" /> };
    case "medium":
      return { color: "text-orange-500", icon: <AlertTriangle className="text-orange-500" /> };
    case "low":
      return { color: "text-green-600", icon: <Factory className="text-green-600" /> };
    default:
      return { color: "text-gray-500", icon: null };
  }
};

const ViewAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("active");

  const fetchAlerts = async (filter) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/supervisor/alerts${filter !== "all" ? `?status=${filter}` : ""}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setAlerts(res.data.alerts);
    } catch (err) {
      console.error("Failed to fetch alerts", err);
    }
  };

  useEffect(() => {
    fetchAlerts(statusFilter);
  }, [statusFilter]);

  return (
    <DashboardLayout role="supervisor">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">🚨 Alerts</h2>
          <select
            className="p-2 border rounded-md shadow-sm focus:outline-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="active">Active Alerts</option>
            <option value="all">All Alerts</option>
          </select>
        </div>

        {alerts.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">No alerts found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {alerts.map((alert) => {
              const { color, icon } = getPriorityStyles(alert.priority);
              return (
                <div
                  key={alert.id}
                  className={`bg-white p-4 rounded-2xl shadow-lg border-l-8 transition-all duration-300 hover:scale-105 ${color} border-opacity-60`}
                >
                  <div className="flex items-center gap-3">
                    {icon}
                    <div className="text-lg font-semibold">{alert.message}</div>
                  </div>
                  <div className="mt-2 text-sm text-gray-600">
                    Priority:{" "}
                    <span className={`${color} font-medium capitalize`}>
                      {alert.priority}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {moment(alert.createdAt).format("hh:mm A - DD MMM YYYY")}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    Issued by: {alert.manager?.name || "Manager"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ViewAlerts;
