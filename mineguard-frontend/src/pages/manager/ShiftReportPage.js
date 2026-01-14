import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import DashboardLayout from '../../components/DashboardLayout';
import logo from '../../components/mineguard-logo.png'; 


const ShiftReportPage = () => {
  const { shiftId } = useParams();
  const [reports, setReports] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [shiftDetails, setShiftDetails] = useState(null);
  const reportRef = useRef();
  const [assignedWorkers, setAssignedWorkers] = useState([]);


  useEffect(() => {
  const fetchReports = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/manager/shift-reports/${shiftId}`);
      setReports(res.data.reports || []);
      setAttendance(res.data.attendance || []);
      setAssignedWorkers(res.data.assignedWorkers || []);
      if (res.data.reports.length > 0) {
        setShiftDetails(res.data.reports[0].shift || null);
      }
    } catch (error) {
      console.error('Error fetching shift reports:', error);
    }
  };
  fetchReports();
}, [shiftId]);


  const exportToPDF = () => {
    const element = reportRef.current;
    const options = {
      filename: `shift-report-${shiftId}.pdf`,
      margin: [0.5, 0.5, 0.5, 0.5],
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    };
    html2pdf().set(options).from(element).save();
  };

  return (
    <DashboardLayout role="manager">
      <div className="min-h-screen bg-[#f2e9e4] p-6 text-[#22223b] font-sans">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">📘 Shift Report</h2>             
          <button
            onClick={exportToPDF}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition transform hover:scale-105"
          >
            Export to PDF
          </button>
        </div>

        {reports.length === 0 ? (
          <p>No reports found for this shift.</p>
        ) : (
          <div ref={reportRef} className="max-w-4xl mx-auto text-sm leading-relaxed">
            {reports.map((report, index) => (
              <div key={report.id} className="bg-white p-10 rounded-md shadow border border-gray-300 mb-10 page-break">
                {/* HEADER (Per Page) */}
                <div className="flex justify-between items-center border-b pb-4 mb-4">
                  <div className="flex items-center space-x-4">
                    <img src={logo} alt="MineGuard Logo" className="w-16 h-16" />
                    <div>
                      <h1 className="text-3xl font-serif font-bold text-[#4a4e69]">MineGuard - Shift Report</h1>
                      <p className="text-xs text-gray-500">Generated on: {new Date().toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* SHIFT NAME */}
                {shiftDetails && (
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-[#4a4e69] mb-1">🔷 Shift Name: {shiftDetails.name}</h3>
                    <p className="text-sm text-gray-600">Time: {shiftDetails.startTime} - {shiftDetails.endTime} | Location: {shiftDetails.location || 'Not specified'}</p>
                  </div>
                )}

                {/* ATTENDANCE (only on first report page) */}
                {index === 0 && attendance.length > 0 && (
                  <div className="mb-6 border-b pb-4 border-gray-300">
                    <h3 className="text-xl font-semibold text-[#4a4e69] mb-2">🧑‍🤝‍🧑 Worker Attendance</h3>
                    <table className="w-full text-left border border-collapse border-gray-300">
                      <thead>
                        <tr className="bg-[#c9ada7] text-black text-sm">
                          <th className="p-2 border">Worker Name</th>
                          <th className="p-2 border">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendance.map((record) => (
                          <tr key={record.id}>
                            <td className="p-2 border">{record.workerAttendance?.name || 'N/A'}</td>
                            <td className={`p-2 border font-medium ${record.status === 'Present' ? 'text-green-600' : 'text-red-600'}`}>
                              {record.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* SUPERVISOR REPORT */}
                <h3 className="text-2xl font-semibold text-[#4a4e69] mb-3">📝 Report #{index + 1}</h3>
                <p><strong>Date:</strong> {report.date}</p>
                <p><strong>Supervisor:</strong> {report.supervisor?.name || 'N/A'}</p>
                <div className="mt-2">
  <strong>Workers Assigned:</strong>
  {assignedWorkers.length > 0 ? (
    <ul className="list-disc list-inside ml-4 text-sm mt-1">
      {assignedWorkers.map((w, idx) => (
        <li key={idx}>{w.User?.name || 'Unknown'}</li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-gray-600">No workers assigned to this shift.</p>
  )}
</div>


                <div className="mt-4">
                  <h4 className="text-lg font-bold text-[#9a8c98]">Executive Summary</h4>
                  <p className="mt-1">{report.summary}</p>
                </div>

                <div className="mt-4">
                  <h4 className="text-lg font-bold text-[#9a8c98]">Issues</h4>
                  <p className="mt-1">{report.issues || 'None reported.'}</p>
                </div>

                <div className="mt-4">
                  <h4 className="text-lg font-bold text-[#9a8c98]">Recommendations</h4>
                  <p className="mt-1">{report.recommendations || 'No recommendations.'}</p>
                </div>

                {/* FOOTER (Per Page) */}
                <div className="mt-10 pt-4 text-center text-sm text-gray-500 border-t">
                  <p>MineGuard Safety Management System</p>
                  <p>&copy; {new Date().getFullYear()} MineGuard. All rights reserved.</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Page-break style for PDF */}
        <style>{`
          .page-break {
            page-break-after: always;
          }
        `}</style>
      </div>
    </DashboardLayout>
  );
};

export default ShiftReportPage;
