import React, { useEffect, useState } from 'react';
import axios from 'axios';
import DashboardLayout from '../../components/DashboardLayout';

const GenerateReports = () => {
  const [shifts, setShifts] = useState([]);
  const [selectedShiftId, setSelectedShiftId] = useState('');
  const [summary, setSummary] = useState('');
  const [issues, setIssues] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Fetch assigned shifts on mount
  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/supervisor/assigned-shifts', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setShifts(res.data.shifts || []);
      } catch (err) {
        console.error('❌ Error fetching assigned shifts:', err);
      }
    };

    fetchShifts();
  }, []);

  // Fetch reported issues for selected shift
  useEffect(() => {
  const fetchIssues = async () => {
    if (!selectedShiftId) return;

    try {
      const token = localStorage.getItem('token');

      const res = await axios.get(
        `http://localhost:5000/supervisor/shift-issues/${selectedShiftId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const issuesData = res.data.issues
        .map((i) => `- ${i.description} (Priority: ${i.priority})`)
        .join('\n');
      setIssues(issuesData);
    } catch (err) {
      console.error('❌ Error fetching issues:', err);
    }
  };

  fetchIssues();
}, [selectedShiftId]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedShiftId) return alert('Please select a shift');

    try {
      const payload = { summary, issues, recommendations };
      const token = localStorage.getItem('token');

      const res = await axios.post(
        `http://localhost:5000/supervisor/report/${selectedShiftId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert('✅ Report submitted successfully!');
      setReportSubmitted(true);
    } catch (error) {
      console.error('❌ Error submitting report:', error.response?.data || error.message);
      alert(error.response?.data?.message || 'Failed to submit report.');
    }
  };

  return (
    <DashboardLayout role="supervisor">
      <div className="p-6 bg-[#f2e9e4] min-h-screen text-[#22223b]">
        <h2 className="text-3xl font-bold mb-6">📝 Generate Shift Report</h2>

        <form onSubmit={handleSubmit} className="bg-white shadow-md p-6 rounded-lg space-y-4">
          <div>
            <label className="block mb-1 font-semibold">Select Shift:</label>
            <select
              className="w-full p-2 border rounded"
              value={selectedShiftId}
              onChange={(e) => {
                setSelectedShiftId(e.target.value);
                setReportSubmitted(false); // reset on shift change
              }}
              disabled={reportSubmitted}
            >
              <option value="">-- Select --</option>
              {shifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.name} - {shift.date}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 font-semibold">Summary:</label>
            <textarea
              className="w-full p-2 border rounded"
              rows="3"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              disabled={reportSubmitted}
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Issues:</label>
            <textarea
              className="w-full p-2 border rounded bg-gray-100"
              rows="3"
              value={issues}
              onChange={(e) => setIssues(e.target.value)}
              disabled={reportSubmitted}
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Recommendations:</label>
            <textarea
              className="w-full p-2 border rounded"
              rows="2"
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              disabled={reportSubmitted}
            />
          </div>

          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
            disabled={reportSubmitted}
          >
            Submit Report
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default GenerateReports;
