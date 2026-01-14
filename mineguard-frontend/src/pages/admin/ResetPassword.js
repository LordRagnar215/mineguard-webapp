import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ResetPassword = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Fetch all users
    const fetchUsers = async () => {
      try {
        const response = await axios.get("http://localhost:5000/admin/users");
        setUsers(response.data);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setMessage("❌ Failed to load users.");
      }
    };

    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!selectedUserId || !newPassword) {
    setMessage("❌ Password and User ID are required.");
    return;
  }

  try {
    await axios.patch(`http://localhost:5000/admin/users/${selectedUserId}/password`, {
      password: newPassword,
    });
    setMessage("✅ Password reset successfully!");
    setNewPassword("");
  } catch (error) {
    setMessage("❌ Failed to reset password.");
    console.error("Password reset error:", error.response ? error.response.data : error.message);
  }
};


  return (
    <DashboardLayout role="admin">
      <h2 className="text-2xl font-semibold text-[#22223b] mb-6 text-center">🔑 Reset User Password</h2>
      <form
        onSubmit={handleSubmit}
        className="max-w-lg mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200"
      >
        {message && <p className="mb-4 text-center text-sm text-gray-700">{message}</p>}

        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-2">Select User</label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400"
            required
          >
            <option value="">-- Choose a user --</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-purple-500 text-white font-semibold py-2 rounded-md hover:bg-purple-600 transition"
        >
          Reset Password
        </button>
      </form>
    </DashboardLayout>
  );
};

export default ResetPassword;
