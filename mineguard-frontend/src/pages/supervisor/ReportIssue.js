import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ReportIssue = () => {
  const [shifts, setShifts] = useState([]);
  const [shiftId, setShiftId] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("low");

  // ✅ Fetch assigned shifts for the supervisor
  useEffect(() => {
    axios
      .get("http://localhost:5000/supervisor/assigned-shifts", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setShifts(res.data.shifts))
      .catch((err) => console.error("Error fetching shifts:", err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:5000/supervisor/report-issue",
        { shiftId, description, priority }, // ✅ No need to send supervisorId
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      alert("✅ Issue reported successfully!");
      setDescription("");
      setShiftId("");
      setPriority("low");
    } catch (error) {
      console.error("❌ Error reporting issue:", error);
      alert("❌ Failed to report issue.");
    }
  };

  return (
    <DashboardLayout role="supervisor">
      <div className="p-6 max-w-md mx-auto bg-white shadow-md rounded-lg">
        <h2 className="text-xl font-bold mb-4">Report an Issue</h2>
        <form onSubmit={handleSubmit}>
          <label className="block mb-2">Select Shift:</label>
          <select
            value={shiftId}
            onChange={(e) => setShiftId(e.target.value)}
            className="w-full p-2 border rounded"
            required
          >
            <option value="">--Select Shift--</option>
            {shifts.map((shift) => (
              <option key={shift.id} value={shift.id}>
                {shift.name}
              </option>
            ))}
          </select>

          <label className="block mt-4 mb-2">Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />

          <label className="block mt-4 mb-2">Priority:</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button
            type="submit"
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
          >
            Report Issue
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ReportIssue;
