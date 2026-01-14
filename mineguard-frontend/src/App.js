import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import SupervisorDashboard from "./pages/dashboards/SupervisorDashboard";
import ManagerDashboard from "./pages/dashboards/ManagerDashboard";
import WorkerDashboard from "./pages/dashboards/WorkerDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import MarkAttendance from "./pages/supervisor/MarkAttendance"; 
import ShiftManagement from "./pages/ShiftManagement";
//import ShiftAssignment from "./pages/ShiftAssignment";
import ViewShift from "./pages/supervisor/ViewShift";
import ViewAttendance from "./pages/supervisor/ViewAttendance";
import GenerateReports from "./pages/supervisor/GenerateReports";
import CreateShift from "./pages/manager/CreateShift";
import AssignShift from "./pages/manager/AssignShift";
import AddWorker from "./pages/manager/AddWorker";
import RemoveWorker from "./pages/manager/RemoveWorker";
import ViewReports from "./pages/manager/ViewReports";
import ShiftSchedulePage from "./pages/manager/ShiftSchedulePage";
import ViewAssignedShifts from "./pages/worker/ViewAssignedShifts";
import Attendance from "./pages/worker/Attendance";
import ReportIssue from "./pages/supervisor/ReportIssue";
import ReportedIssues from "./pages/manager/ReportedIssues";
import Alerts from "./pages/manager/Alerts";
import ViewAlerts from "./pages/supervisor/ViewAlerts";
import AlertMessage from "./pages/worker/AlertMessage";
import RulesAndRegulations from "./pages/worker/RulesAndRegulations";
import ViewRules from "./pages/supervisor/ViewRules";
import ShiftReportPage from "./pages/manager/ShiftReportPage";
import ViewShiftWorkers from "./pages/manager/ViewShiftWorkers";
import ShiftWorkers from "./pages/admin/ShiftWorkers";
import AllShifts from "./pages/admin/AllShifts";
import AttendanceSummaryPage from "./pages/admin/AttendanceSummaryPage";
import DownloadAttendancePage from "./pages/admin/DownloadAttendancePage";
import AddUser from "./pages/admin/AddUser";
import AllUsers from "./pages/admin/AllUsers";
import DeleteUser from "./pages/admin/DeleteUser";
import EditRole from "./pages/admin/EditRole";
import ResetPassword from "./pages/admin/ResetPassword";
//import UpdateUser from "./pages/admin/UpdateUser";

function App() {
  return (

    <Routes>
      
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard/manager" element={<ManagerDashboard />} />
      <Route path="/dashboard/supervisor" element={<SupervisorDashboard />} />
      <Route path="/dashboard/worker" element={<WorkerDashboard />} />
      <Route path="/dashboard/admin" element={<AdminDashboard />} />
      <Route path="/supervisor/mark-attendance" element={<MarkAttendance />} />
      <Route path="/shifts" element={<ShiftManagement />} />
      <Route path="/supervisor/view-shifts" element={<ViewShift />} />
      <Route path="/supervisor/attendance-records" element={<ViewAttendance />} />
      <Route path="/supervisor/reports" element={<GenerateReports />} />
      <Route path="/manager/create-shift" element={<CreateShift />} />
      <Route path="/manager/assign-shift" element={<AssignShift />} />
      <Route path="/manager/add-worker" element={<AddWorker />} />
      <Route path="/manager/remove-worker" element={<RemoveWorker />} />
      <Route path="/manager/reports" element={<ViewReports />} />
      <Route path="/manager/shift-schedule" element={<ShiftSchedulePage />} />
      <Route path="/worker/view-shifts" element={<ViewAssignedShifts />} />
      <Route path="/worker/attendance" element={<Attendance />} />
      <Route path="/supervisor/report-issue" element={<ReportIssue />} />
      <Route path="/manager/reported-issues" element={<ReportedIssues />} />
      <Route path="/manager/alerts" element={<Alerts />} />
      <Route path="/supervisor/view-alerts" element={<ViewAlerts />} />
      <Route path="/worker/alert-message" element={<AlertMessage />} />
      <Route path="/worker/rules" element={<RulesAndRegulations />} />
      <Route path="/supervisor/view-rules" element={<ViewRules />} />
      <Route path="/shift-report/:shiftId" element={<ShiftReportPage />} />
      <Route path="/manager/view-shift-workers" element={<ViewShiftWorkers />} />
      <Route path="/admin/shift-workers" element={<ShiftWorkers />} />
      <Route path="/admin/all-shifts" element={<AllShifts />} />
      <Route path="/admin/attendance-summary" element={<AttendanceSummaryPage />} />
      <Route path="/admin/download-attendance" element={<DownloadAttendancePage />} />
      <Route path="/admin/add-user" element={<AddUser />} />
      <Route path="/admin/users" element={<AllUsers />} />
      <Route path="/admin/edit-role" element={<EditRole />} />
      <Route path="/admin/delete-user" element={<DeleteUser />} />
      <Route path="/admin/reset-password" element={<ResetPassword />} />
      
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}

export default App;
