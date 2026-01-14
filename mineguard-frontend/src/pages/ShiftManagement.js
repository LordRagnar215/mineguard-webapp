import { useState, useEffect } from "react";
import axios from "axios";

const ShiftManagement = () => {
  const [shifts, setShifts] = useState([]);
  const [newShift, setNewShift] = useState({ name: "", startTime: "", endTime: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchShifts();
  }, []);

  const fetchShifts = async () => {
    try {
      const response = await axios.get("http://localhost:5000/manager/shifts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setShifts(response.data);
    } catch (error) {
      console.error("Error fetching shifts:", error);
    }
  };

  const handleCreateShift = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/manager/shifts", newShift, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setMessage("✅ Shift created successfully!");
      fetchShifts();
    } catch (error) {
      setMessage("❌ Failed to create shift. Try again.");
      console.error("Error creating shift:", error);
    }
  };

  const handleDeleteShift = async (shiftId) => {
    try {
      await axios.delete(`http://localhost:5000/manager/shifts/${shiftId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setMessage("✅ Shift deleted successfully!");
      fetchShifts();
    } catch (error) {
      setMessage("❌ Failed to delete shift.");
      console.error("Error deleting shift:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl">
        <h2 className="text-xl font-semibold text-gray-800 text-center mb-4">Shift Management</h2>
        {message && <p className="text-center text-lg text-red-600">{message}</p>}

        {/* Shift Creation Form */}
        <form onSubmit={handleCreateShift} className="mb-4">
          <input
            type="text"
            placeholder="Shift Name"
            value={newShift.name}
            onChange={(e) => setNewShift({ ...newShift, name: e.target.value })}
            required
            className="border p-2 rounded w-full mb-2"
          />
          <input
            type="time"
            value={newShift.startTime}
            onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })}
            required
            className="border p-2 rounded w-full mb-2"
          />
          <input
            type="time"
            value={newShift.endTime}
            onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })}
            required
            className="border p-2 rounded w-full mb-2"
          />
          <button className="w-full bg-gray-800 text-white py-2 rounded-lg">Create Shift</button>
        </form>

        {/* Shift List */}
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="border p-2">Shift Name</th>
              <th className="border p-2">Start Time</th>
              <th className="border p-2">End Time</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift) => (
              <tr key={shift.id} className="border">
                <td className="border p-2">{shift.name}</td>
                <td className="border p-2">{shift.startTime}</td>
                <td className="border p-2">{shift.endTime}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleDeleteShift(shift.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShiftManagement;
