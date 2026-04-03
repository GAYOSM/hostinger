import React from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            School Management System
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Welcome to our comprehensive school management platform
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-10">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-md bg-slate-900 px-6 py-3 text-white font-semibold hover:bg-slate-800"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-md border border-slate-900 px-6 py-3 text-slate-900 font-semibold hover:bg-slate-100"
            >
              Register
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">Student Management</h3>
              <p className="text-gray-600">
                Manage student records and information
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">
                Attendance Tracking
              </h3>
              <p className="text-gray-600">
                Monitor and track student attendance
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">SMS Notifications</h3>
              <p className="text-gray-600">
                Send automated notifications to parents
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
