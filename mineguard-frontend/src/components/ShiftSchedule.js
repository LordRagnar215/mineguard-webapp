import { useState, useEffect } from "react";
import axios from "axios";

const ShiftSchedule = () => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);
  const [filteredShifts, setFilteredShifts] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [updatedShift, setUpdatedShift] = useState({
    name: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    supervisorId: "",
  });
  const [supervisors, setSupervisors] = useState([]);

  useEffect(() => {
    fetchShifts();
    fetchSupervisors();
  }, []);

  const fetchShifts = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:5000/manager/shifts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShifts(response.data);
      setFilteredShifts(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching shifts:", error);
      setLoading(false);
    }
  };

  const fetchSupervisors = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/manager/supervisors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSupervisors(res.data);
    } catch (err) {
      console.error("Error fetching supervisors:", err);
    }
  };

  const handleEditClick = (shift) => {
    setSelectedShift(shift);
    setUpdatedShift({
      name: shift.name,
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      location: shift.location || "",
      supervisorId: shift.supervisorId || "",
    });
    setEditModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdatedShift({ ...updatedShift, [name]: value });
  };

  const handleUpdateShift = async () => {
    const confirmUpdate = window.confirm("Are you sure you want to update this shift?");
    if (!confirmUpdate) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/manager/shifts/${selectedShift.id}`,
        updatedShift,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchShifts();
      setEditModalOpen(false);
    } catch (error) {
      console.error("Error updating shift:", error);
      alert("Failed to update shift.");
    }
  };

  const handleDelete = async (shiftId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this shift?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/manager/shifts/${shiftId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const newShifts = shifts.filter((shift) => shift.id !== shiftId);
      setShifts(newShifts);
      setFilteredShifts(newShifts);
    } catch (error) {
      console.error("Error deleting shift:", error);
    }
  };

  const handleDateChange = (event) => {
    const date = event.target.value;
    setSelectedDate(date);
    if (date) {
      setFilteredShifts(shifts.filter((shift) => shift.date === date));
    } else {
      setFilteredShifts(shifts);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Shift Schedule Management</h2>

      {/* Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center">
        <label className="text-gray-700 font-semibold">Filter by Date:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading shifts...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden shadow">
            <thead className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <tr>
                <th className="py-3 px-6 text-sm font-semibold text-left">Name</th>
                <th className="py-3 px-6 text-sm font-semibold text-left">Date</th>
                <th className="py-3 px-6 text-sm font-semibold text-left">Start</th>
                <th className="py-3 px-6 text-sm font-semibold text-left">End</th>
                <th className="py-3 px-6 text-sm font-semibold text-left">Location</th>
                <th className="py-3 px-6 text-sm font-semibold text-left">Supervisor</th>
                <th className="py-3 px-6 text-sm font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {filteredShifts.length > 0 ? (
                filteredShifts.map((shift) => (
                  <tr key={shift.id} className="border-t">
                    <td className="py-3 px-6">{shift.name}</td>
                    <td className="py-3 px-6">{shift.date}</td>
                    <td className="py-3 px-6">{shift.startTime}</td>
                    <td className="py-3 px-6">{shift.endTime}</td>
                    <td className="py-3 px-6">{shift.location || "N/A"}</td>
                    <td className="py-3 px-6">{shift.supervisor?.name || "Not Assigned"}</td>
                    <td className="py-3 px-6 flex justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(shift)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(shift.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-400">No shifts found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-2xl animate-fade-in-down">
            <h3 className="text-2xl font-bold mb-6 text-center text-gray-700">Edit Shift</h3>

            <div className="space-y-4">
              <input type="text" name="name" placeholder="Shift Name" value={updatedShift.name} onChange={handleInputChange} className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400" />
              <input type="date" name="date" value={updatedShift.date} onChange={handleInputChange} className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400" />
              <input type="time" name="startTime" value={updatedShift.startTime} onChange={handleInputChange} className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400" />
              <input type="time" name="endTime" value={updatedShift.endTime} onChange={handleInputChange} className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400" />
              <input type="text" name="location" placeholder="Location" value={updatedShift.location} onChange={handleInputChange} className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400" />
              <select
                name="supervisorId"
                value={updatedShift.supervisorId}
                onChange={handleInputChange}
                className="w-full border p-2 rounded-md focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select Supervisor</option>
                {supervisors.map((supervisor) => (
                  <option key={supervisor.id} value={supervisor.id}>
                    {supervisor.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setEditModalOpen(false)} className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded transition">Cancel</button>
              <button onClick={handleUpdateShift} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftSchedule;
