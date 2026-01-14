import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const MarkAttendance = () => {
  const [shifts, setShifts] = useState([]);
  const [selectedShift, setSelectedShift] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [message, setMessage] = useState("");
  const [markedShifts, setMarkedShifts] = useState(new Set()); // ✅ Track marked shifts

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("❌ No token found. Please log in.");
      return;
    }

    // ✅ Fetch assigned shifts & check attendance status
    axios
      .get("http://localhost:5000/supervisor/shifts", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        const fetchedShifts = response.data.shifts || [];
        setShifts(fetchedShifts);

        // ✅ Fetch attendance status for shifts
        axios
          .get("http://localhost:5000/supervisor/attendance", {
            headers: { Authorization: `Bearer ${token}` },
          })
          .then((res) => {
            const attendedShiftIds = new Set(res.data.attendedShifts.map(a => a.shiftId));
            setMarkedShifts(attendedShiftIds); // ✅ Store marked shifts
          })
          .catch(err => console.error("Error fetching attendance status:", err));
      })
      .catch(err => console.error("Error fetching shifts:", err));
  }, []);

  // ✅ Fetch workers when a shift is selected
  const fetchWorkers = (shiftId) => {
    if (markedShifts.has(shiftId)) {
      setMessage("⚠️ Attendance already marked for this shift.");
      return;
    }

    const token = localStorage.getItem("token");
    setSelectedShift(shiftId);
    setWorkers([]);
    setAttendance({});

    axios
      .get(`http://localhost:5000/supervisor/shift-workers/${shiftId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        const workersData = response.data.workers || [];
        setWorkers(workersData);

        // ✅ Initialize attendance as "present" by default
        const initialAttendance = {};
        workersData.forEach((worker) => {
          initialAttendance[worker.id] = "present";
        });
        setAttendance(initialAttendance);
      })
      .catch((error) => {
        console.error("Error fetching workers:", error);
      });
  };

  const handleAttendanceChange = (workerId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [workerId]: status,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedShift) {
      setMessage("❌ Please select a shift before submitting attendance.");
      return;
    }

    if (markedShifts.has(selectedShift)) {
      setMessage("⚠️ Attendance already marked for this shift.");
      return;
    }

    const attendanceData = Object.keys(attendance).map(workerId => ({
      workerId,
      shiftId: selectedShift,
      status: attendance[workerId],
    }));

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/supervisor/mark-attendance",
        { attendance: attendanceData },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage("✅ Attendance marked successfully!");
      setMarkedShifts(prev => new Set(prev).add(selectedShift)); // ✅ Mark shift as attended
    } catch (error) {
      setMessage(error.response?.data?.message || "❌ Failed to mark attendance. Try again.");
      console.error("Error marking attendance:", error);
    }
  };

  return (
    <DashboardLayout role="supervisor">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 animate-fadeIn">
          📋 Mark Attendance
        </h2>

        {message && (
          <p
            className={`text-center text-lg ${
              message.includes("✅") ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        {/* ✅ Shift Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {shifts.length === 0 ? (
            <p className="text-gray-600 text-center col-span-full">
              🚫 No shifts assigned
            </p>
          ) : (
            shifts.map((shift) => (
              <div
                key={shift.id}
                className={`cursor-pointer shadow-lg rounded-lg p-4 transition-transform transform hover:scale-105
                  ${selectedShift === shift.id ? "border-2 border-indigo-500" : ""}
                  ${markedShifts.has(shift.id) ? "bg-green-400 text-white" : "bg-white"}
                `}
                onClick={() => fetchWorkers(shift.id)}
              >
                <h3 className="text-lg font-semibold">
                  {shift.name}
                </h3>
                <p className="text-sm">{shift.location || "No location"}</p>
                <p className="text-sm">🕒 {shift.startTime} - {shift.endTime}</p>
                <p className="text-sm">📅 {shift.date}</p>
                {markedShifts.has(shift.id) && (
                  <p className="text-xs text-white">✅ Attendance Marked</p>
                )}
              </div>
            ))
          )}
        </div>

        {/* ✅ Worker List & Attendance Form */}
        {selectedShift && !markedShifts.has(selectedShift) && workers.length > 0 && (
          <form onSubmit={handleSubmit} className="mt-4">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="border p-2">Worker Name</th>
                  <th className="border p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {workers.map((worker) => (
                  worker ? (
                    <tr key={worker.id} className="border">
                      <td className="border p-2">{worker.name || "Unknown"}</td>
                      <td className="border p-2">
                        <select
                          value={attendance[worker.id] || "present"}
                          onChange={(e) => handleAttendanceChange(worker.id, e.target.value)}
                          className="p-2 border rounded"
                        >
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                        </select>
                      </td>
                    </tr>
                  ) : null
                ))}
              </tbody>
            </table>
            <button
              type="submit"
              className="w-full bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-700 transition duration-300 mt-4"
            >
              Submit Attendance
            </button>
          </form>
        )}

        {/* No Workers Assigned Message */}
        {selectedShift && workers.length === 0 && !markedShifts.has(selectedShift) && (
          <p className="text-gray-600 text-center mt-4">
            🚫 No workers assigned to this shift.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MarkAttendance;            