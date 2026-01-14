import { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import axios from "axios";

const AttendanceSummaryPage = () => {
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendanceSummary = async () => {
      try {
        const response = await axios.get("http://localhost:5000/admin/attendance-summary");
        setAttendanceSummary(response.data);
      } catch (error) {
        console.error("Error fetching attendance summary:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendanceSummary();
  }, []);

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <div className="text-center py-10 text-lg text-gray-600 animate-pulse">Loading attendance summary...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h2 className="text-4xl font-bold text-center text-[#22223b] mb-4">📊 Attendance Summary</h2>
        <p className="text-center text-gray-600 mb-8">Track the shift attendance of all workers.</p>

        <div className="overflow-x-auto rounded-xl shadow-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#f8fafc]">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">👷 Worker Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">📅 Total Shifts</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">✅ Present</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">❌ Absent</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {attendanceSummary.map((item) => (
                <tr
                  key={item.workerId}
                  className="hover:bg-gray-100 transition-colors duration-200"
                >
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {item.workerInfo?.name || "Unknown Worker"}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{item.total}</td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                      {item.present}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                      {item.absent}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AttendanceSummaryPage;
