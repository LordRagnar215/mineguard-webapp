import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "asc" });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/admin/users")
      .then((res) => {
        setUsers(res.data);
        setFilteredUsers(res.data);
      })
      .catch((err) => console.error("Failed to fetch users:", err));
  }, []);

  useEffect(() => {
    const filtered = users.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sorted = [...filteredUsers].sort((a, b) => {
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });
    setFilteredUsers(sorted);
  };

  const getSortArrow = (key) => {
    if (sortConfig.key !== key) return "↕";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setEditFormData({ name: user.name, email: user.email });
    setIsModalOpen(true);
  };

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.put(`http://localhost:5000/admin/update-user/${editingUser.id}`, editFormData);
      setMessage("✅ User updated successfully.");
      setIsModalOpen(false);
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === editingUser.id ? { ...user, ...editFormData } : user
        )
      );
    } catch (err) {
      console.error("Error updating user:", err);
      setMessage("❌ Failed to update user.");
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h2 className="text-4xl font-bold text-center text-[#22223b] mb-8">👥 All Registered Users</h2>

        <div className="mb-6 flex justify-end">
          <input
            type="text"
            placeholder="🔍 Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 w-full max-w-sm border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {message && <p className="text-center text-sm text-gray-700 mb-4">{message}</p>}

        <div className="overflow-x-auto rounded-2xl shadow-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-[#edf2f7]">
              <tr>
                <th
                  className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer"
                  onClick={() => handleSort("name")}
                >
                  Name {getSortArrow("name")}
                </th>
                <th
                  className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer"
                  onClick={() => handleSort("email")}
                >
                  Email {getSortArrow("email")}
                </th>
                <th
                  className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer"
                  onClick={() => handleSort("role")}
                >
                  Role {getSortArrow("role")}
                </th>
                <th
                  className="px-6 py-4 text-left text-sm font-bold text-gray-700 cursor-pointer"
                  onClick={() => handleSort("createdAt")}
                >
                  Created At {getSortArrow("createdAt")}
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:shadow-md transition-all duration-200 ease-in-out"
                >
                  <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 text-gray-700">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="inline-block bg-indigo-100 text-indigo-700 text-sm px-3 py-1 rounded-full capitalize font-semibold">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleEditClick(user)}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal for editing user */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-lg w-full">
              <h3 className="text-xl font-semibold text-center mb-4">Edit User</h3>

              <form onSubmit={handleEditSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded-full hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ml-3 px-4 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AllUsers;
