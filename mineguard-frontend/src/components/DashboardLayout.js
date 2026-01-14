import { Link, useNavigate } from "react-router-dom";
import { Home, ClipboardList, AlertTriangle, UserCheck, FileText, LogOut, ArrowLeft, ArrowRight } from "lucide-react";
import myLogo from './mineguard-logo.png';

const DashboardLayout = ({ children, role }) => {
  const navigate = useNavigate();

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("authToken"); 
    navigate("/login"); // Redirect to login page
  };

  // Forward and Backward buttons
  const handleBackward = () => {
    navigate(-1); // Go back to the previous page
  };

  const handleForward = () => {
    navigate(1); // Go forward to the next page (if any)
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white p-5">
        <div className="flex items-center space-x-2">
          <Link to={`/dashboard/${role}`}>
            <img src={myLogo} alt="MineGuard Logo" className="w-12 h-12 rounded-full object-cover" />          
          </Link>
          
          <h2 className="text-xl font-bold">MineGuard</h2>
        </div>
        <nav className="mt-5">
          <ul className="space-y-3">
            <li>
              <Link to={`/dashboard/${role}`} className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                <Home size={20} />
                <span>Dashboard</span>
              </Link>
            </li>
            {role === "worker" && (
              <>
                <li>
                  <Link to="/worker/view-shifts" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                    <ClipboardList size={20} />
                    <span>My Shifts</span>
                  </Link>
                </li>
              </>
            )}
            {role === "worker" && (
              <li>
                <Link to="/worker/alert-message" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                  <AlertTriangle size={20} />
                  <span>Alerts</span>
                </Link>
              </li>
            )}
            {role === "supervisor" && (
              <li>
                <Link to="/supervisor/mark-attendance" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                  <UserCheck size={20} />
                  <span>Mark Attendance</span>
                </Link>
              </li>
            )}
            {role === "supervisor" && (
              <li>
                <Link to="/supervisor/view-alerts" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                  <AlertTriangle size={20} />
                  <span>Alerts</span>
                </Link>
              </li>
            )}

            {role === "manager" && (
              <li>
                <Link to="/manager/reports" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                  <FileText size={20} />
                  <span>View Reports</span>
                </Link>
              </li>
            )}
            {role === "manager" && (
              <li>
                <Link to="/manager/alerts" className="flex items-center space-x-2 py-2 hover:bg-blue-700 px-3 rounded">
                  <AlertTriangle size={20} />
                  <span>Alerts</span>
                </Link>
              </li>
            )}
            <li>
              <button onClick={handleLogout} className="flex items-center space-x-2 py-2 hover:bg-red-700 px-3 rounded w-full text-left">
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow p-4 flex justify-between items-center">
  <div className="flex space-x-3">
    <button
      onClick={handleBackward}
      className="group relative bg-gray-200 hover:bg-blue-600 text-gray-700 hover:text-white p-2 rounded-full shadow-md transition transform hover:scale-105"
    >
      <ArrowLeft size={20} />
      <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
        Back
      </span>
    </button>

    <button
      onClick={handleForward}
      className="group relative bg-gray-200 hover:bg-blue-600 text-gray-700 hover:text-white p-2 rounded-full shadow-md transition transform hover:scale-105"
    >
      <ArrowRight size={20} />
      <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
        Forward
      </span>
    </button>
  </div>

  

  <button
    onClick={handleLogout}
    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded shadow-md transition transform hover:scale-105"
  >
    Logout
  </button>
</header>


        {/* Dynamic Content */}
        <main className="p-6">{children}</main>

        {/*   
        {/* Footer 
        <footer className="bg-blue-900 text-white p-4 text-center">
          <p>&copy; {new Date().getFullYear()} MineGuard. All rights reserved.</p>
        </footer>*/}
      </div>
    </div>
  );
};

export default DashboardLayout;
