import { Link } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import UserManagementCard from "../admin/UserManagementCard";
import ShiftAttendanceCard from "../admin/ShiftAttendanceCard";

const AdminDashboard = () => {
  const features = [
    
    
  ];

  return (
    <DashboardLayout role="admin">
      <h2 className="text-3xl font-bold mb-4 text-gray-800 text-center">
        Welcome, Admin!
      </h2>
      <p className="text-gray-600 mb-6 text-center">
        Manage system settings here.
      </p>

      {/* Existing Feature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-4 mb-10">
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

          return (
            <Link key={index} to={feature.path} className="block">
              {FeatureContent}
            </Link>
          );
        })}
      </div>

      {/* New Functional Sections */}
      <div className="space-y-8 px-4">
        <UserManagementCard />
        <ShiftAttendanceCard />
        
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
