import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ViewAttendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) {
    setMessage("❌ No token found. Please log in.");
    return;
  }

  axios
    .get("http://localhost:5000/supervisor/view-attendance", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((response) => {
      console.log("Fetched Attendance Data:", response.data.attendance);
      setAttendanceData(response.data.attendance || []);
    })
    .catch((error) => {
      console.error("Error fetching attendance:", error);
      setMessage("❌ Failed to fetch attendance records.");
    });
}, []);


  return (
    <DashboardLayout role="supervisor">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 animate-fadeIn">
          📋 View Attendance Records
        </h2>

        {message && <p className="text-lg text-red-600 text-center">{message}</p>}

        {/* ✅ Shift Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {attendanceData.length === 0 ? (
            <p className="text-gray-600 text-center col-span-full">🚫 No attendance records found.</p>
          ) : (
            attendanceData.map((shift) => (
              <div
                key={shift.shiftId}
                className="bg-white shadow-lg rounded-lg p-4 transition-transform transform hover:scale-105 border-l-4 border-indigo-500"
              >
                <h3 className="text-lg font-semibold">{shift.shiftName}</h3>
                <p className="text-sm">{shift.location || "No location"}</p>
                <p className="text-sm">🕒 {shift.startTime} - {shift.endTime}</p>
                <p className="text-sm">📅 {shift.date}</p>

                {/* Worker Attendance List */}
                <h4 className="mt-3 font-semibold">👷‍♂️ Workers Attendance:</h4>
                <ul className="mt-2">
                  {shift.workers.map((worker) => (
                    <li
                      key={worker.workerId}
                      className={`p-2 rounded-md mt-1 ${
                        worker.status === "present" ? "bg-green-200 text-green-900" : "bg-red-200 text-red-900"
                      }`}
                    >
                      {worker.name} - {worker.status === "present" ? "🟢 Present" : "🔴 Absent"}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewAttendance;
