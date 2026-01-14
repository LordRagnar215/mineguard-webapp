import React, { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const AssignShift = () => {
  const [shifts, setShifts] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [assignedWorkersPerShift, setAssignedWorkersPerShift] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      console.error("No authentication token found.");
      return;
    }

    const headers = { Authorization: `Bearer ${authToken}` };

    try {
      const [shiftRes, workerRes] = await Promise.all([
        axios.get("http://localhost:5000/manager/shifts-with-workers", { headers }),
        axios.get("http://localhost:5000/manager/workersOnly", { headers }),
      ]);

      const shiftData = shiftRes.data.shifts;
      setShifts(shiftData);

      const assignedMap = {};
      shiftData.forEach((shift) => {
        assignedMap[shift.id] = shift.assignedWorkers || [];
      });
      setAssignedWorkersPerShift(assignedMap);
      setWorkers(workerRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleShiftSelection = (shiftId) => {
    setSelectedShifts((prev) =>
      prev.includes(shiftId) ? prev.filter((id) => id !== shiftId) : [...prev, shiftId]
    );
  };

  const handleWorkerSelection = (workerId) => {
    setSelectedWorkers((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  const handleAssignWorkers = async () => {
    if (!selectedShifts.length || !selectedWorkers.length) {
      alert("❌ Select at least one shift and one worker.");
      return;
    }

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      for (const shiftId of selectedShifts) {
        await axios.post("http://localhost:5000/manager/assign-workers", {
          shiftId,
          workerIds: selectedWorkers,
        }, { headers });
      }

      alert("✅ Successfully assigned!");
      setSelectedShifts([]);
      setSelectedWorkers([]);
      fetchData();
    } catch (error) {
      console.error(error);
      alert("❌ Assignment failed!");
    }
  };

  const handleAutoAssign = async () => {
    if (!shifts.length || !workers.length) {
      alert("❌ No shifts or workers available.");
      return;
    }

    setLoading(true);

    const workerStatus = {};
    workers.forEach((w) => workerStatus[w.id] = { workload: 0, lastShiftDate: null });

    const sortedShifts = [...shifts].sort((a, b) => new Date(a.date) - new Date(b.date));
    const newAssignments = {};

    for (const shift of sortedShifts) {
      const availableWorkers = workers.filter((worker) => {
        const lastDate = workerStatus[worker.id].lastShiftDate;
        if (!lastDate) return true;
        const diffHours = (new Date(shift.date) - new Date(lastDate)) / (1000 * 60 * 60);
        return diffHours >= 8;
      });

      if (!availableWorkers.length) continue;

      availableWorkers.sort((a, b) => workerStatus[a.id].workload - workerStatus[b.id].workload);
      const needed = shift.requiredWorkers || 3;
      const selected = availableWorkers.slice(0, needed);

      newAssignments[shift.id] = selected.map((w) => w.id);
      selected.forEach((worker) => {
        workerStatus[worker.id].workload += 1;
        workerStatus[worker.id].lastShiftDate = shift.date;
      });
    }

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      for (const [shiftId, workerIds] of Object.entries(newAssignments)) {
        await axios.post("http://localhost:5000/manager/assign-workers", {
          shiftId,
          workerIds,
        }, { headers });
      }
      alert("✅ Auto-assignment completed!");
      fetchData();
    } catch (error) {
      console.error(error);
      alert("❌ Auto-assignment failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleResetAssignments = async () => {
    if (!window.confirm("⚠️ Reset all assignments?")) return;

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      await axios.delete("http://localhost:5000/manager/reset-assignments", { headers });
      alert("✅ All assignments reset.");
      fetchData();
    } catch (error) {
      console.error(error);
      alert("❌ Reset failed!");
    }
  };

  return (
    <DashboardLayout role="manager">
      <div className="max-w-6xl mx-auto p-6 bg-white shadow-2xl rounded-2xl mt-8">

        {/* Title */}
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-8">Manage Worker Assignments</h2>

        {/* Auto-Assign */}
        <div className="flex justify-center mb-8">
          <button
            className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all"
            onClick={handleAutoAssign}
            disabled={loading}
          >
            {loading ? "✨ Assigning..." : "✨ Auto-Assign Workers"}
          </button>
        </div>

        {/* Shifts */}
        <div className="mb-10">
          <h3 className="text-2xl font-semibold text-gray-700 mb-4">📅 Available Shifts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shifts.map((shift) => (
              <div
                key={shift.id}
                className={`p-5 rounded-xl shadow hover:shadow-xl transition-all duration-300 cursor-pointer ${
                  selectedShifts.includes(shift.id) ? "bg-blue-100 border-2 border-blue-500" : "bg-gray-50"
                }`}
                onClick={() => handleShiftSelection(shift.id)}
              >
                <div className="flex justify-between">
                  <div>
                    <h4 className="text-lg font-bold">{shift.name}</h4>
                    <p className="text-sm text-gray-600">{shift.date}</p>
                  </div>
                  <input
                    type="checkbox"
                    className="accent-blue-500 h-5 w-5"
                    checked={selectedShifts.includes(shift.id)}
                    onChange={() => handleShiftSelection(shift.id)}
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Assigned: <span className="font-bold text-blue-600">{assignedWorkersPerShift[shift.id]?.length || 0}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Workers */}
        <div className="mb-10">
          <h3 className="text-2xl font-semibold text-gray-700 mb-4">👷‍♂️ Available Workers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-72 overflow-y-auto px-2">
            {workers.map((worker) => {
              const isAssigned = selectedShifts.some((shiftId) =>
                assignedWorkersPerShift[shiftId]?.includes(worker.id)
              );

              return (
                <div
                  key={worker.id}
                  className={`flex items-center justify-between bg-white p-4 rounded-lg shadow hover:shadow-lg transition-all ${
                    isAssigned ? "opacity-60" : ""
                  }`}
                >
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      className="accent-green-500 h-4 w-4"
                      disabled={isAssigned}
                      checked={selectedWorkers.includes(worker.id)}
                      onChange={() => handleWorkerSelection(worker.id)}
                    />
                    <span className={`text-gray-800 ${isAssigned && "line-through"}`}>{worker.name}</span>
                  </label>
                  {isAssigned && (
                    <span className="text-xs text-red-400">Assigned</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center space-y-4">
          <button
            className="w-60 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-full transition"
            onClick={handleAssignWorkers}
          >
            ✅ Assign Selected Workers
          </button>

          <button
            className="w-60 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-full transition"
            onClick={handleResetAssignments}
          >
            🗑️ Reset All Assignments
          </button>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AssignShift;
