import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";
import { Trash2 } from "lucide-react";

const DeleteUser = () => {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`http://localhost:5000/admin/users/${userId}`);
      setMessage("✅ User deleted successfully.");
      fetchUsers(); // Refresh the list
    } catch (err) {
      console.error("Error deleting user:", err);
      setMessage("❌ Failed to delete user.");
    }
  };

  // Helper to get initials for avatar
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <DashboardLayout role="admin">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h2 className="text-4xl font-bold text-center text-[#1e1e2f] mb-8">
          🗑️ Manage Users
        </h2>

        {message && (
          <div
            className={`mb-6 text-center font-medium px-4 py-2 rounded-lg transition-all duration-300 ${
              message.startsWith("✅")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {users.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-2xl border border-gray-200 shadow hover:shadow-xl transition-all duration-300 p-6 flex flex-col items-center text-center relative"
            >
              <div className="bg-indigo-100 text-indigo-700 w-14 h-14 flex items-center justify-center rounded-full text-xl font-bold mb-3">
                {getInitials(user.name)}
              </div>

              <h3 className="text-lg font-semibold text-gray-800">{user.name}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
              <span className="mt-2 inline-block bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-medium capitalize">
                {user.role}
              </span>

              <button
                onClick={() => handleDelete(user.id)}
                title="Delete User"
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-all duration-200"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DeleteUser;
