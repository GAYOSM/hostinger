import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext.jsx";
import pb from "@/lib/pocketbaseClient.js";

const StaffDashboard = () => {
  const { currentUser } = useAuth();
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUserCount = async () => {
      try {
        const list = await pb.collection("users").getFullList({ perPage: 50 });
        setUserCount(list.length);
      } catch (err) {
        setError(err?.message || "Unable to load users");
      } finally {
        setLoading(false);
      }
    };

    loadUserCount();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-3xl font-bold text-slate-900">
              Staff Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Welcome back, {currentUser?.name || currentUser?.email || "User"}.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Logged in as</p>
              <p className="mt-3 text-xl font-semibold text-slate-900">
                {currentUser?.email}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Current role</p>
              <p className="mt-3 text-xl font-semibold text-slate-900">
                {currentUser?.role || "Not assigned"}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Users in system</p>
              <p className="mt-3 text-xl font-semibold text-slate-900">
                {loading ? "Loading..." : error ? "—" : userCount}
              </p>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              Quick actions
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Manage students
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Open the students page to edit student records.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Track attendance
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Review attendance data and update records.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Enter marks
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Use the marks dashboard to record student grades.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Send notifications
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Manage alerts and SMS notifications for parents.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
