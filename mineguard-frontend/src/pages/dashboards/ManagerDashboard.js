import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { ClipboardList, CheckSquare, FileText, CalendarClock, UserPlus, Trash2, CalendarDays, AlertTriangle, Bell, UserCheck} from "lucide-react";

const ManagerDashboard = () => {
  const features = [
    { title: "Create Shift", path: "/manager/create-shift", icon: <CalendarClock size={40} />, bgColor: "bg-blue-500" },
    { title: "Assign Shifts", path: "/manager/assign-shift", icon: <ClipboardList size={40} />, bgColor: "bg-purple-600" },
    { title: "Add Worker/Supervisor", path: "/manager/add-worker", icon: <UserPlus size={40} />, bgColor: "bg-green-500" },
    { title: "Remove Worker/Supervisor", path: "/manager/remove-worker", icon: <Trash2 size={40} />, bgColor: "bg-red-500" },
    { title: "View Reports", path: "/manager/reports", icon: <FileText size={40} />, bgColor: "bg-yellow-500" },
    { title: "Shift Schedule", path: "/manager/shift-schedule", icon: <CalendarDays size={40} />, bgColor: "bg-indigo-700" },
    { title: "Reported Issue", path: "/manager/reported-issues", icon: <AlertTriangle size={40} />, bgColor: "bg-yellow-500" },
    { title: "Alerts", path: "/manager/alerts", icon: <Bell size={40} />, bgColor: "bg-red-400" },
    { title: "View Assigned Workers", path: "/manager/view-shift-workers", icon: <UserCheck size={40} />, bgColor: "bg-green-400" },   
  ];

  return (
    <DashboardLayout role="manager">
      <h2 className="text-3xl font-bold mb-4 text-gray-800 text-center">Welcome, Manager!</h2>
      <p className="text-gray-600 mb-6 text-center">Manage shifts, workers, and reports efficiently.</p>

      {/* Features Grid */}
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

export default ManagerDashboard;
