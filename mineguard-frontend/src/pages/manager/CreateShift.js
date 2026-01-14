import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";

const CreateShift = () => {
  const [shiftName, setShiftName] = useState("");
  const [shiftDate, setShiftDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [shiftLocation, setShiftLocation] = useState("");
  const [supervisorId, setSupervisorId] = useState("");
  const [supervisors, setSupervisors] = useState([]);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const shiftTimings = {
    "Morning Shift": { start: "06:00", end: "14:00" },
    "Afternoon Shift": { start: "14:00", end: "22:00" },
    "Night Shift": { start: "22:00", end: "06:00" },
  };

  const handleShiftChange = (value) => {
    setShiftName(value);
    if (shiftTimings[value]) {
      setStartTime(shiftTimings[value].start);
      setEndTime(shiftTimings[value].end);
    }
  };

  useEffect(() => {
    const fetchSupervisors = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/manager/supervisors", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSupervisors(response.data);
      } catch (error) {
        console.error("Error fetching supervisors:", error);
      }
    };

    fetchSupervisors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/manager/create-shift",
        {
          name: shiftName,
          date: shiftDate,
          startTime,
          endTime,
          location: shiftLocation,
          supervisorId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage("✅ Shift created successfully!");
      setTimeout(() => navigate("/dashboard/manager"), 2000);
    } catch (error) {
      setMessage("❌ Failed to create shift. Try again.");
      console.error(error.response?.data || error);
    }
  };

  // ✅ Create all 3 shifts for next 7 days
  const createWeekShifts = async () => {
  if (!shiftName || !shiftLocation || !supervisorId) {
    setMessage("❌ Please select a shift, location, and supervisor.");
    return;
  }

  const token = localStorage.getItem("token");

  // Start from next Monday
  const today = new Date();
  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + ((1 + 7 - today.getDay()) % 7));

  const dates = [];
  for (let i = 0; i < 7; i++) {
    const newDate = new Date(nextMonday);
    newDate.setDate(nextMonday.getDate() + i);
    dates.push(newDate.toISOString().split("T")[0]); // Format: YYYY-MM-DD
  }

  const { start, end } = shiftTimings[shiftName];
  let createdCount = 0;
  let skippedCount = 0;

  try {
    for (const date of dates) {
      // 🔍 Check if shift already exists
      const checkRes = await axios.get(
        `http://localhost:5000/manager/check-shift?date=${date}&name=${encodeURIComponent(shiftName)}&location=${encodeURIComponent(shiftLocation)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (checkRes.data.exists) {
        console.log(`⚠️ Shift already exists on ${date} — skipping`);
        skippedCount++;
        continue;
      }

      // ✅ Create shift if not duplicate
      await axios.post(
        "http://localhost:5000/manager/create-shift",
        {
          name: shiftName,
          date,
          startTime: start,
          endTime: end,
          location: shiftLocation,
          supervisorId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      createdCount++;
    }

    setMessage(`✅ Created ${createdCount} shifts. Skipped ${skippedCount} existing shifts.`);
  } catch (error) {
    setMessage("❌ Failed to create weekly shifts.");
    console.error(error);
  }
};


  return (
    <DashboardLayout role="manager">
  <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">Create Shift</h2>

      {message && (
        <div className={`text-center text-lg mb-6 transition-all duration-300 ${message.includes("✅") ? "text-emerald-600" : "text-red-500"}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Shift Name Dropdown */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Shift Name</label>
          <select
            value={shiftName}
            onChange={(e) => handleShiftChange(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          >
            <option value="">Select Shift</option>
            <option value="Morning Shift">Morning Shift</option>
            <option value="Afternoon Shift">Afternoon Shift</option>
            <option value="Night Shift">Night Shift</option>
          </select>
        </div>

        {/* Shift Date */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Shift Date</label>
          <input
            type="date"
            value={shiftDate}
            onChange={(e) => setShiftDate(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          />
        </div>

        {/* Start Time */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          />
        </div>

        {/* End Time */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">End Time</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          />
        </div>

        {/* Location */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Location</label>
          <input
            type="text"
            value={shiftLocation}
            onChange={(e) => setShiftLocation(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          />
        </div>

        {/* Supervisor Selection */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Assign Supervisor</label>
          <select
            value={supervisorId}
            onChange={(e) => setSupervisorId(e.target.value)}
            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg p-3"
            required
          >
            <option value="">Select Supervisor</option>
            {supervisors.map((supervisor) => (
              <option key={supervisor.id} value={supervisor.id}>
                {supervisor.name}
              </option>
            ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="space-y-3 pt-2">
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-300"
          >
            Create Single Shift
          </button>

          <button
            type="button"
            onClick={createWeekShifts}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-lg transition-all duration-300"
          >
            Create Shifts for Next Week
          </button>
        </div>
      </form>
    </div>
  </div>
</DashboardLayout>

  );
};

export default CreateShift;
