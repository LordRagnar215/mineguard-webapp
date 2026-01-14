import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ViewAssignedShifts = () => {
  const [shifts, setShifts] = useState([]);
  const [filteredShifts, setFilteredShifts] = useState([]);
  const [filter, setFilter] = useState("upcoming"); // Default filter: upcoming

  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/worker/assigned-shifts", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("📌 Worker Shifts Received:", response.data);

        if (response.data.success) {
          const sortedShifts = response.data.shifts
            .filter(shift => shift.Shift && shift.Shift.date) // Ensure valid data
            .sort((a, b) => new Date(a.Shift.date) - new Date(b.Shift.date)); // Sort by date

          setShifts(sortedShifts);
          filterShifts(sortedShifts, "upcoming"); // Apply default filter
        } else {
          setShifts([]);
        }
      } catch (error) {
        console.error("❌ Error fetching worker shifts:", error);
        setShifts([]);
      }
    };

    fetchShifts();
  }, []);

  // Function to filter shifts based on selection
  const filterShifts = (shifts, type) => {
    const today = new Date().toISOString().split("T")[0]; // Get today's date
    if (type === "upcoming") {
      setFilteredShifts(shifts.filter(shift => shift.Shift.date >= today));
    } else {
      setFilteredShifts(shifts.filter(shift => shift.Shift.date < today));
    }
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    filterShifts(shifts, e.target.value);
  };

  return (
    <DashboardLayout role="worker">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 animate-fadeIn">📅 Your Assigned Shifts</h2>

          {/* 🔽 Filter Dropdown */}
          <select
            value={filter}
            onChange={handleFilterChange}
            className="border border-gray-300 rounded-lg p-2 text-gray-700 shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="upcoming">📆 Upcoming Shifts</option>
            <option value="past">⏳ Past Shifts</option>
          </select>
        </div>

        {filteredShifts.length === 0 ? (
          <p className="text-gray-600 text-center text-lg mt-10 animate-fadeIn">🚫 No shifts available</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShifts.map((shift) => (
              <div key={shift.id} className="bg-white shadow-lg rounded-lg p-5 transition-transform transform hover:scale-105 animate-slideUp">
                <div className="flex items-center space-x-4">
                  <img src="/assets/shift-icon.png" alt="Shift Icon" className="w-12 h-12" />
                  <div>
                    <h3 className="text-lg font-semibold text-indigo-700">{shift.Shift?.name || "Unknown Shift"}</h3>
                    <p className="text-gray-600">{shift.Shift?.location || "No location"}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <p><strong>🕒 Start:</strong> {shift.Shift?.startTime || "N/A"}</p>
                  <p><strong>⏳ End:</strong> {shift.Shift?.endTime || "N/A"}</p>
                  <p><strong>📅 Date:</strong> {shift.Shift?.date || "N/A"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ViewAssignedShifts;
