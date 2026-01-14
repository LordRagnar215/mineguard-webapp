import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { ClipboardList, CheckSquare, FileText, CalendarClock, AlertTriangle, Bell, BookOpen } from "lucide-react";

const SupervisorDashboard = () => {
  const features = [
    { title: "View Assigned Shifts", path: "/supervisor/view-shifts", icon: <CalendarClock size={40} />, bgColor: "bg-blue-500" },
    { title: "Mark Attendance", path: "/supervisor/mark-attendance", icon: <CheckSquare size={40} />, bgColor: "bg-green-500" },
    { title: "View Attendance", path: "/supervisor/attendance-records", icon: <ClipboardList size={40} />, bgColor: "bg-purple-700" },
    { title: "Generate Reports", path: "/supervisor/reports", icon: <FileText size={40} />, bgColor: "bg-yellow-500" },
    { title: "Report Issue", path: "/supervisor/report-issue", icon: <AlertTriangle size={40} />, bgColor: "bg-red-400" },
    { title: "Alerts", path: "/supervisor/view-alerts", icon: <Bell size={40} />, bgColor: "bg-red-600" },
    { title: "Rules and Regulations", path: "/supervisor/view-rules", icon: <BookOpen size={40} />, bgColor: "bg-gray-600"},
  ];

  return (
    <DashboardLayout role="supervisor">
      <h2 className="text-3xl font-bold mb-4 text-gray-800 text-center">Welcome, Supervisor!</h2>
      <p className="text-gray-600 mb-6 text-center">Manage shifts and attendance with ease.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-4">
        {features.map((feature, index) => (
          <Link key={index} to={feature.path} className="block">
            <div
              className={`p-6 rounded-xl shadow-md text-white ${feature.bgColor} 
              hover:bg-opacity-80 hover:scale-105 transform transition-all duration-300 
              flex flex-col items-center justify-center gap-3 border border-transparent 
              hover:border-white hover:shadow-2xl`}
            >
              {feature.icon}
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-center opacity-90">Click to manage {feature.title.toLowerCase()}.</p>
            </div>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default SupervisorDashboard;
