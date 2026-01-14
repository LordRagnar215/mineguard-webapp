import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const Attendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const token = localStorage.getItem("token"); // Ensure token is present
        if (!token) {
          console.error("No JWT token found in localStorage.");
          return;
        }

        const response = await axios.get("http://localhost:5000/worker/attendance", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("API Response:", response.data); // Debugging

        // Sort by date (latest first)
        const sortedData = response.data.attendance.sort(
          (a, b) => new Date(b.shiftDetails.date) - new Date(a.shiftDetails.date)
        );

        setAttendanceData(sortedData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching attendance:", error);
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  return (
    <DashboardLayout role="worker">
      <div className="min-h-screen bg-[#F2E9E4] p-6">
        <h2 className="text-3xl font-semibold text-center text-[#22223B]">Attendance Records</h2>

        {loading ? (
          <p className="text-center text-gray-600 mt-4">Loading...</p>
        ) : attendanceData.length === 0 ? (
          <p className="text-center text-gray-600 mt-4">No attendance records found.</p>
        ) : (
          <div className="max-w-3xl mx-auto mt-6 space-y-4">
            {attendanceData.map((record, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg shadow-md transform transition-transform duration-300 hover:scale-105 hover:shadow-lg ${
                  record.status === "present" ? "bg-green-100" : "bg-red-100"
                } hover:bg-gray-200`}
              >
                <h3 className="text-xl font-semibold text-[#4A4E69]">{record.shiftDetails.name}</h3>
                <p className="text-gray-700">
                  📅 Date: <strong>{record.shiftDetails.date}</strong>
                </p>
                <p className="text-gray-700">
                  ⏰ Time: <strong>{record.shiftDetails.startTime} - {record.shiftDetails.endTime}</strong>
                </p>
                <p
                  className={`text-lg font-semibold ${
                    record.status === "present" ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {record.status === "present" ? "✅ Present" : "❌ Absent"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Attendance;
