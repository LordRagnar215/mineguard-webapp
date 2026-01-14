import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { CalendarDays, ClipboardList, AlertTriangle, BookOpen } from "lucide-react";

const WorkerDashboard = () => {
  const features = [
    {
      title: "View Assigned Shifts",
      path: "/worker/view-shifts",
      icon: <CalendarDays size={40} />,
      bgColor: "bg-blue-500",
    },
    {
      title: "View Attendance",
      path: "/worker/attendance",
      icon: <ClipboardList size={40} />,
      bgColor: "bg-purple-500",
    },
    {
      title: "Alerts",
      path: "/worker/alert-message",
      icon: <AlertTriangle size={40} />,
      bgColor: "bg-red-500",
    },
    {
      title: "Rules and Regulations",
      path: "/worker/rules",
      icon: <BookOpen size={40} />,
      bgColor: "bg-gray-600",
    },
  ];

  return (
    <DashboardLayout role="worker">
      <h2 className="text-3xl font-bold mb-4 text-gray-800 text-center">
        Welcome, Worker!
      </h2>
      <p className="text-gray-600 mb-6 text-center">
        Manage your shifts and stay informed about safety regulations.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-4">
        {features.map((feature, index) => {
          const FeatureContent = (
            <div
              className={`p-6 rounded-xl shadow-md text-white ${feature.bgColor} 
              hover:bg-opacity-80 hover:scale-105 transform transition-all duration-300 
              flex flex-col items-center justify-center gap-3 border border-transparent 
              hover:border-white hover:shadow-2xl`}
            >
              {feature.icon}
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-center opacity-90">
                Click to {feature.title.toLowerCase()}.
              </p>
            </div>
          );

          return feature.externalLink ? (
            <a
              key={index}
              href={feature.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              {FeatureContent}
            </a>
          ) : (
            <Link key={index} to={feature.path} className="block">
              {FeatureContent}
            </Link>
          );
        })}
      </div>
    </DashboardLayout>
  );
};

export default WorkerDashboard;
