import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from "../../components/DashboardLayout";

const ViewReports = () => {
  const [shifts, setShifts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/manager/shifts');
        setShifts(res.data || []);
      } catch (error) {
        console.error('Error fetching shifts:', error);
      }
    };

    fetchShifts();
  }, []);

  return (
    <DashboardLayout role="manager">
    <div className="min-h-screen bg-[#f2e9e4] p-6 text-[#22223b]">
      <h2 className="text-3xl font-bold mb-6">📄 Select Shift to View Report</h2>
      <div className="grid md:grid-cols-2 gap-6">
        {shifts.map((shift) => (
          <div
            key={shift.id}
            className="cursor-pointer bg-white p-4 rounded-lg shadow-md hover:shadow-xl transition"
            onClick={() => navigate(`/shift-report/${shift.id}`)}
          >
            <h3 className="text-xl font-semibold mb-1">{shift.name}</h3>
            <p><strong>Date:</strong> {shift.date}</p>
            <p><strong>Supervisor:</strong> {shift.supervisor?.name || 'N/A'}</p>
          </div>
        ))}
      </div>
    </div>
    </DashboardLayout>
  );
};

export default ViewReports;
