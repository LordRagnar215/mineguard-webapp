import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const RemoveWorker = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchWorkers();
  }, []);

 // ✅ Fetch all workers & supervisors
const fetchWorkers = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get("http://localhost:5000/manager/workers", {
      headers: { Authorization: `Bearer ${token}` },
    });

    setWorkers(response.data); // Update the state with both workers and supervisors
    setLoading(false);
  } catch (error) {
    console.error("Error fetching workers and supervisors:", error);
    setLoading(false);
  }
};


  // ✅ Handle worker removal
  const handleRemove = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/manager/remove-worker/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("User removed successfully!");
      setWorkers(workers.filter((worker) => worker.id !== userId)); // Update UI
    } catch (error) {
      console.error("Error removing worker:", error);
      setMessage("Failed to remove user.");
    }
  };

  return (
    <DashboardLayout role="manager">
      <h2 className="text-2xl font-bold mb-4">Remove Worker/Supervisor</h2>
      {message && <p className="text-center text-red-600">{message}</p>}

      {loading ? (
        <p>Loading workers...</p>
      ) : (
        <table className="min-w-full bg-white border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border">Name</th>
              <th className="py-2 px-4 border">Email</th>
              <th className="py-2 px-4 border">Role</th>
              <th className="py-2 px-4 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {workers.map((worker) => (
              <tr key={worker.id} className="text-center">
                <td className="py-2 px-4 border">{worker.name}</td>
                <td className="py-2 px-4 border">{worker.email}</td>
                <td className="py-2 px-4 border">{worker.role}</td>
                <td className="py-2 px-4 border">
                  <button
                    onClick={() => handleRemove(worker.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </DashboardLayout>
  );
};

export default RemoveWorker;
