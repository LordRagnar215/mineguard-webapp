import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const ShiftWidget = () => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/manager/shifts", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setShifts(response.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch shifts");
        setLoading(false);
      }
    };

    fetchShifts();
  }, []);

  return (
    <div className="bg-white p-4 rounded-lg shadow-md w-full">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Shift Schedule</h2>

      {loading ? (
        <p>Loading shifts...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <ul className="space-y-2">
          {shifts.length > 0 ? (
            shifts.map((shift) => (
              <li key={shift.id} className="p-3 border rounded-md bg-gray-100">
                <p className="font-semibold">{shift.name}</p>
                <p className="text-sm text-gray-600">
                  {shift.date} | {shift.startTime} - {shift.endTime}
                </p>
                <p className="text-sm text-gray-600">{shift.location}</p>
              </li>
            ))
          ) : (
            <p>No shifts assigned.</p>
          )}
        </ul>
      )}

      <Link to="/manager/create-shift">
        <button className="mt-4 w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
          + Create Shift
        </button>
      </Link>
    </div>
  );
};

export default ShiftWidget;
