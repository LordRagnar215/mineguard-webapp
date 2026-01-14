import { Link } from "react-router-dom";
import { CalendarRange, ListChecks, DownloadCloud, AlertCircle, UserCheck } from "lucide-react";

const ShiftAttendanceCard = () => {
  const actions = [
    {
      title: "View All Shifts",
      path: "/admin/all-shifts",
      icon: <CalendarRange size={28} />,
      color: "bg-indigo-600",
    },
    {
      title: "Attendance Summary",
      path: "/admin/attendance-summary",
      icon: <ListChecks size={28} />,
      color: "bg-red-400",
    },
    {
      title: "Download Attendance Report",
      path: "/admin/download-attendance",
      icon: <DownloadCloud size={28} />,
      color: "bg-blue-600",
    },
    {
      title: "View Assigned Workers",
      path: "/admin/shift-workers",
      icon: <UserCheck size={40} />,
      color: "bg-green-500",
    },
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
      <h3 className="text-2xl font-semibold text-[#22223b] mb-4">
        🗂️ Shift & Attendance Oversight
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.path}
            className={`p-4 rounded-lg text-white flex items-center gap-3 hover:scale-105 transform transition-all duration-300 shadow-md ${action.color}`}
          >
            {action.icon}
            <span className="font-medium">{action.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ShiftAttendanceCard;
