import { useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const AddUser = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "worker",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:5000/admin/add-user", formData);
      setMessage("✅ User added successfully!");
      setFormData({ name: "", email: "", password: "", role: "worker" });
    } catch (error) {
      setMessage("❌ Failed to add user.");
      console.error("Add user error:", error);
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="min-h-screen flex items-center justify-center bg-gray-100 py-10">
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-xl border border-gray-200">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">➕ Add New User</h2>

          {message && (
            <div
              className={`text-center py-2 px-4 rounded mb-4 font-medium ${
                message.includes("✅") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter full name"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter email"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter password"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Select Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="worker">Worker</option>
                <option value="supervisor">Supervisor</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition duration-300"
            >
              Create User
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddUser;
