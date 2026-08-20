"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../../lib/firebase";


export default function ReportsPage() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        window.location.href = "/login";
        return;
      }

      try {
        const snapshot = await getDocs(query(
          collection(db, "attendance"),
          where("studentId", "==", currentUser.uid)
        ));
        setAttendance(snapshot.docs.map((document) => document.data()));
      } catch (loadError) {
        console.error("Error loading reports:", loadError);
        setError("Unable to load your report.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const present = attendance.filter(
    (record) => record.status?.toLowerCase() === "present"
  ).length;
  const absent = attendance.filter(
    (record) => record.status?.toLowerCase() === "absent"
  ).length;
  const total = attendance.length;
  const percentage = total ? Math.round((present / total) * 100) : 0;
  const absentPercentage = total ? Math.round((absent / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* Back button */}
      <Link
        href="/student-dashboard"
        className="mb-6 inline-block font-semibold text-blue-600 hover:underline"
      >
        ← Back to Dashboard
      </Link>


      {/* Page title */}
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        My Reports
      </h1>


      {/* Statistics cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

        {/* Attendance */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="text-lg font-semibold">
            Attendance
          </h2>

          <p className="mt-3 text-3xl font-bold text-blue-600">
            {loading ? "..." : `${percentage}%`}
          </p>

          <p className="mt-2 text-gray-500">
            Attendance percentage
          </p>

        </div>


        {/* Present */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="text-lg font-semibold">
            Present
          </h2>

          <p className="mt-3 text-3xl font-bold text-green-600">
            {loading ? "..." : present}
          </p>

          <p className="mt-2 text-gray-500">
            Days present
          </p>

        </div>


        {/* Absent */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="text-lg font-semibold">
            Absent
          </h2>

          <p className="mt-3 text-3xl font-bold text-red-600">
            {loading ? "..." : absent}
          </p>

          <p className="mt-2 text-gray-500">
            Days absent
          </p>

        </div>

      </div>


      {/* Future chart section */}
      <div className="mt-8 rounded-xl bg-white p-8 shadow">

        <h2 className="mb-4 text-2xl font-bold">
          Attendance Statistics
        </h2>

        {error ? <p className="text-red-600">{error}</p> : (
          <div className="space-y-6">
            <div>
              <div className="mb-2 flex justify-between"><span>Present</span><strong className="text-green-600">{percentage}%</strong></div>
              <div className="h-6 rounded-full bg-gray-200"><div className="h-6 rounded-full bg-green-500" style={{ width: `${percentage}%` }} /></div>
            </div>
            <div>
              <div className="mb-2 flex justify-between"><span>Absent</span><strong className="text-red-600">{absentPercentage}%</strong></div>
              <div className="h-6 rounded-full bg-gray-200"><div className="h-6 rounded-full bg-red-500" style={{ width: `${absentPercentage}%` }} /></div>
            </div>
            {!loading && total === 0 && <p className="text-gray-500">No attendance records available yet.</p>}
          </div>
        )}

      </div>

    </div>
  );
}