import { useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { saveAs } from "file-saver"; // You can use the FileSaver.js library to save files

const DownloadAttendancePage = () => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/admin/download-attendance-report"); // Replace with your API endpoint
      const blob = await response.blob();
      saveAs(blob, "attendance_report.csv");
    } catch (error) {
      console.error("Error downloading report:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="admin">
      <h2 className="text-3xl font-bold mb-4 text-gray-800">Download Attendance Report</h2>
      <p className="text-gray-600 mb-6">Download the full attendance report here.</p>

      <button
        onClick={handleDownload}
        className={`py-2 px-4 text-white ${loading ? "bg-gray-500" : "bg-blue-600"} rounded-md`}
        disabled={loading}
      >
        {loading ? "Downloading..." : "Download Report"}
      </button>
    </DashboardLayout>
  );
};

export default DownloadAttendancePage;
