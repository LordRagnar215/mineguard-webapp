import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const EditRole = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newRole, setNewRole] = useState("worker");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Fetch all users
    const fetchUsers = async () => {
      try {
        const response = await axios.get("http://localhost:5000/admin/users");
        setUsers(response.data);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };

    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;

    try {
      await axios.put(`http://localhost:5000/admin/users/${selectedUserId}/role`, { role: newRole });
      setMessage("✅ Role updated successfully!");
    } catch (error) {
      setMessage("❌ Failed to update role.");
      console.error("Edit role error:", error);
    }
  };

  return (
    <DashboardLayout role="admin">
      <h2 className="text-2xl font-semibold text-[#22223b] mb-6 text-center">🛠️ Edit User Role</h2>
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
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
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
          <label className="block text-gray-700 font-medium mb-2">New Role</label>
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="worker">Worker</option>
            <option value="supervisor">Supervisor</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-yellow-500 text-white font-semibold py-2 rounded-md hover:bg-yellow-600 transition"
        >
          Update Role
        </button>
      </form>
    </DashboardLayout>
  );
};

export default EditRole;
