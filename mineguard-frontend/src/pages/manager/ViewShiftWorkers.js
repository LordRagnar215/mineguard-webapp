import React, { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ViewShiftWorkers = () => {
  const [shifts, setShifts] = useState([]);
  const [assignedWorkersPerShift, setAssignedWorkersPerShift] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      console.error("No authentication token found. Please log in.");
      return;
    }

    const headers = { Authorization: `Bearer ${authToken}` };

    // Fetch shifts and workers
    axios
      .get("http://localhost:5000/manager/shifts-with-workers", { headers })
      .then((response) => {
        const shiftData = response.data.shifts;
        console.log("Fetched Shifts:", shiftData);
        setShifts(shiftData);

        const assignedMap = {};
        shiftData.forEach((shift) => {
          assignedMap[shift.id] = shift.assignedWorkers || [];
        });
        setAssignedWorkersPerShift(assignedMap);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching shifts:", error);
        setLoading(false);
      });
  }, []);

  return (
    <DashboardLayout role="manager">
      <div className="max-w-7xl mx-auto p-8 bg-white shadow-2xl rounded-3xl mt-8">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-12 text-center">
          View Shifts and Assigned Workers
        </h2>

        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-gray-700 mb-6">📅 Shifts Overview</h3>

          {/* Loader state */}
          {loading ? (
            <div className="text-center text-gray-500">Loading shifts...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {shifts.length === 0 ? (
                <p className="text-gray-500 text-center col-span-full">No shifts available.</p>
              ) : (
                shifts.map((shift) => (
                  <div
                    key={shift.id}
                    className="border-2 rounded-2xl p-6 shadow-xl bg-gradient-to-r from-gray-50 via-gray-100 to-gray-200 hover:from-gray-100 hover:to-gray-300 transition-all duration-300 ease-in-out transform hover:scale-105"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-2xl font-semibold text-gray-800">{shift.name}</h4>
                        <p className="text-sm text-gray-600">{shift.date}</p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <p className="font-semibold text-gray-800">Assigned Workers:</p>
                      <div className="mt-3">
                        {assignedWorkersPerShift[shift.id]?.length > 0 ? (
                          assignedWorkersPerShift[shift.id].map((worker) => (
                            <div key={worker.id} className="flex items-center space-x-3 mb-4">
                              <img
                                src="https://img.icons8.com/ios/50/000000/user-male.png" // Worker Clipart (can be changed)
                                alt="worker avatar"
                                className="w-8 h-8 rounded-full"
                              />
                              <span className="text-gray-800 font-medium">{worker.name}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-gray-500 text-sm">No workers assigned yet.</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewShiftWorkers;
