import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UpdateUser = () => {
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null); // user being edited
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // for loading state

  // Fetch users from the backend
  const fetchUsers = async () => {
    setLoading(true); // Set loading true while fetching data
    try {
      const res = await axios.get('http://localhost:5000/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      setError('Error fetching users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false); // Set loading false after data is fetched
    }
  };

  // Fetch users on initial render
  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle the edit button click
  const handleEditClick = (user) => {
    setEditUser(user);
    setFormData({ name: user.name, email: user.email });
    setMessage('');
    setError('');
  };

  // Handle input changes in the form
  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Check for duplicate email
  const checkDuplicateEmail = async (email) => {
    try {
      const res = await axios.get('http://localhost:5000/admin/users');
      const duplicate = res.data.users.some(user => user.email === email && user.id !== editUser.id);
      return duplicate;
    } catch (err) {
      console.error('Error checking duplicate email:', err);
      return false;
    }
  };

  // Handle update of user information
  const handleUpdate = async () => {
    setMessage('');
    setError('');

    const isDuplicate = await checkDuplicateEmail(formData.email);
    if (isDuplicate) {
      setError('Email is already in use by another user');
      return;
    }

    try {
      const res = await axios.put(`http://localhost:5000/admin/update-user/${editUser.id}`, formData);
      setMessage(res.data.message);
      setEditUser(null);
      fetchUsers(); // Refresh the list of users
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    }
  };

  // Display users in table
  return (
    <div className="min-h-screen bg-[#f2e9e4] p-6">
      <h2 className="text-2xl font-bold mb-6 text-[#22223b]">Manage Users</h2>

      {/* Table of users */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-xl shadow border">
          <thead className="bg-[#4a4e69] text-white">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Email</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-4">Loading...</td>
              </tr>
            ) : (
              users.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-4">No users found</td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="border-t">
                    <td className="py-3 px-4">{user.name}</td>
                    <td className="py-3 px-4">{user.email}</td>
                    <td className="py-3 px-4 text-center capitalize">{user.role}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleEditClick(user)}
                        className="bg-[#9a8c98] text-white px-4 py-1 rounded-xl hover:bg-[#4a4e69]"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )
            )}
          </tbody>
        </table>

        {/* Edit user modal */}
        {editUser && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl border border-gray-300">
              <h3 className="text-xl font-semibold mb-4 text-[#22223b]">Edit User</h3>
              <label className="block mb-2 text-sm text-gray-700">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring"
              />
              <label className="block mb-2 text-sm text-gray-700">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring"
              />
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setEditUser(null)}
                  className="bg-gray-300 px-4 py-2 rounded-xl hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  className="bg-[#4a4e69] text-white px-4 py-2 rounded-xl hover:bg-[#22223b]"
                >
                  Save
                </button>
              </div>
              {message && <p className="mt-4 text-green-600">{message}</p>}
              {error && <p className="mt-4 text-red-600">{error}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpdateUser;
