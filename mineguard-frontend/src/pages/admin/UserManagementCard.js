import { Link } from "react-router-dom";
import { Users, UserPlus, UserX, KeyRound, BadgeCheck } from "lucide-react";

const UserManagementCard = () => {
  const actions = [
    {
      title: "View All Users",
      path: "/admin/users",
      icon: <Users size={28} />,
      color: "bg-blue-500",
    },
    {
      title: "Add New User",
      path: "/admin/add-user",
      icon: <UserPlus size={28} />,
      color: "bg-green-500",
    },
    {
      title: "Edit Roles",
      path: "/admin/edit-role",
      icon: <BadgeCheck size={28} />,
      color: "bg-yellow-500",
    },
    {
      title: "Deactivate/Delete Users",
      path: "/admin/delete-user",
      icon: <UserX size={28} />,
      color: "bg-red-500",
    },
    {
      title: "Reset Password",
      path: "/admin/reset-password",
      icon: <KeyRound size={28} />,
      color: "bg-purple-500",
    }
    
    
  ];

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
      <h3 className="text-2xl font-semibold text-[#22223b] mb-4">
        🔐 User Management
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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

export default UserManagementCard;
