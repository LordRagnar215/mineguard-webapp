import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../components/DashboardLayout";

const ReportedIssues = () => {
  const [pendingIssues, setPendingIssues] = useState([]);
  const [resolvedIssues, setResolvedIssues] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");

  const fetchIssues = async (status) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("❌ No token found");
        return;
      }

      const res = await axios.get(
        `http://localhost:5000/manager/reported-issues?status=${status}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (status === "pending") {
        setPendingIssues(res.data.issues);
      } else {
        setResolvedIssues(res.data.issues);
      }
    } catch (err) {
      console.error(`❌ Error fetching ${status} issues:`, err);
    }
  };

  const handleResolve = async (issueId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `http://localhost:5000/manager/resolve-issue/${issueId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("✅ Issue marked as resolved");
      fetchIssues("pending");
      fetchIssues("resolved");
    } catch (err) {
      console.error("❌ Error resolving issue:", err);
      alert("Error resolving issue.");
    }
  };

  useEffect(() => {
    fetchIssues("pending");
    fetchIssues("resolved");
  }, []);

  return (
    <DashboardLayout role="manager">
      <div className="p-6 max-w-6xl mx-auto bg-white shadow-md rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Reported Issues</h2>

        {/* Tab Buttons */}
        <div className="flex space-x-4 mb-6">
          <button
            className={`px-4 py-2 rounded-md font-medium transition ${
              activeTab === "pending"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
            onClick={() => setActiveTab("pending")}
          >
            Pending Issues
          </button>
          <button
            className={`px-4 py-2 rounded-md font-medium transition ${
              activeTab === "resolved"
                ? "bg-green-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
            onClick={() => setActiveTab("resolved")}
          >
            Resolved Issues
          </button>
        </div>

        {/* Issue Table */}
        {activeTab === "pending" ? (
          pendingIssues.length === 0 ? (
            <p className="text-gray-500">No pending issues.</p>
          ) : (
            <IssueTable issues={pendingIssues} onResolve={handleResolve} />
          )
        ) : resolvedIssues.length === 0 ? (
          <p className="text-gray-500">No resolved issues.</p>
        ) : (
          <IssueTable issues={resolvedIssues} />
        )}
      </div>
    </DashboardLayout>
  );
};

const IssueTable = ({ issues, onResolve }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-gray-300 rounded-md">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="px-4 py-2 border">Shift</th>
            <th className="px-4 py-2 border">Description</th>
            <th className="px-4 py-2 border">Priority</th>
            <th className="px-4 py-2 border">Supervisor</th>
            <th className="px-4 py-2 border">Status</th>
            <th className="px-4 py-2 border">Reported At</th>
            {onResolve && <th className="px-4 py-2 border">Action</th>}
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-2 border">
                {issue.shift ? issue.shift.name : "N/A"}
              </td>
              <td className="px-4 py-2 border">{issue.description}</td>
              <td
                className={`px-4 py-2 border capitalize font-semibold ${
                  issue.priority === "high"
                    ? "text-red-600"
                    : issue.priority === "medium"
                    ? "text-yellow-600"
                    : "text-green-600"
                }`}
              >
                {issue.priority}
              </td>
              <td className="px-4 py-2 border">
                {issue.supervisor ? issue.supervisor.name : "Unknown"}
              </td>
              <td className="px-4 py-2 border capitalize text-blue-600 font-bold">
                {issue.status}
              </td>
              <td className="px-4 py-2 border">
                {new Date(issue.createdAt).toLocaleString()}
              </td>
              {onResolve && (
                <td className="px-4 py-2 border">
                  <button
                    onClick={() => {
                      if (
                        window.confirm("Mark this issue as resolved?")
                      ) {
                        onResolve(issue.id);
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition"
                  >
                    Resolve
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportedIssues;
