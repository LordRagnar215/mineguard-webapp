import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-dark-blue text-off-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">MineGuard</h1>
        <ul className="flex space-x-6">
          <li>
            <Link to="/supervisor-dashboard" className="hover:text-mid-blue transition">
              Supervisor Dashboard
            </Link>
          </li>
          <li>
            <Link to="/manager-dashboard" className="hover:text-mid-blue transition">
              Manager Dashboard
            </Link>
          </li>
          <li>
            <Link to="/worker-dashboard" className="hover:text-mid-blue transition">
              Worker Dashboard
            </Link>
          </li>
          <li>
            <Link to="/" className="hover:text-soft-brown transition">
              Login
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
