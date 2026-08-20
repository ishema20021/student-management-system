"use client";

// React hooks
import { useEffect, useState } from "react";

// Next.js navigation
import Link from "next/link";

// Firebase Authentication and Firestore
import { auth, db } from "../../../firebase";

// Firebase functions for reading attendance
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

export default function AttendancePage() {
  // Store the attendance records
  const [attendance, setAttendance] = useState([]);

  // Store loading state
  const [loading, setLoading] = useState(true);

  // Store error message
  const [error, setError] = useState("");

  // Get the student's attendance when the page loads
  useEffect(() => {
    const getAttendance = async () => {
      try {
        // Get the currently logged-in Firebase user
        const user = auth.currentUser;

        // If there is no logged-in user, stop
        if (!user) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        // Get the attendance collection
        const attendanceRef = collection(db, "attendance");

        // Find attendance records belonging to this student
        const attendanceQuery = query(
          attendanceRef,
          where("studentId", "==", user.uid)
        );

        // Execute the query
        const snapshot = await getDocs(attendanceQuery);

        // Convert Firebase documents into normal JavaScript objects
        const records = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Sort records by date
        records.sort((a, b) => {
          return new Date(b.date) - new Date(a.date);
        });

        // Save the records
        setAttendance(records);
      } catch (err) {
        // Display error in the console
        console.error("Error getting attendance:", err);

        // Display error to the user
        setError("Failed to load attendance records.");
      } finally {
        // Stop loading
        setLoading(false);
      }
    };

    getAttendance();
  }, []);

  // Calculate total attendance records
  const total = attendance.length;

  // Count present records
  const present = attendance.filter(
    (record) => record.status?.toLowerCase() === "present"
  ).length;

  // Count absent records
  const absent = attendance.filter(
    (record) => record.status?.toLowerCase() === "absent"
  ).length;

  // Calculate attendance percentage
  const percentage =
    total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      {/* Back to dashboard */}
      <Link
        href="/student-dashboard"
        className="mb-6 inline-block text-blue-600 hover:underline"
      >
        ← Back to Dashboard
      </Link>

      {/* Page title */}
      <h1 className="mb-6 text-4xl font-bold text-gray-900">
        My Attendance
      </h1>

      {/* Loading message */}
      {loading && (
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-gray-600">
            Loading your attendance records...
          </p>
        </div>
      )}

      {/* Error message */}
      {!loading && error && (
        <div className="rounded-lg bg-red-100 p-6 text-red-700 shadow">
          <p>{error}</p>
        </div>
      )}

      {/* Attendance statistics */}
      {!loading && !error && attendance.length > 0 && (
        <>
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">

            {/* Total */}
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-600">
                Total
              </h2>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {total}
              </p>
            </div>

            {/* Present */}
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-600">
                Present
              </h2>

              <p className="mt-2 text-3xl font-bold text-green-600">
                {present}
              </p>
            </div>

            {/* Absent */}
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-600">
                Absent
              </h2>

              <p className="mt-2 text-3xl font-bold text-red-600">
                {absent}
              </p>
            </div>

            {/* Percentage */}
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-600">
                Attendance Rate
              </h2>

              <p className="mt-2 text-3xl font-bold text-blue-600">
                {percentage}%
              </p>
            </div>
          </div>

          {/* Attendance records */}
          <div className="overflow-hidden rounded-lg bg-white shadow">

            <div className="border-b p-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Attendance Records
              </h2>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">

                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Date
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Student
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">

                  {attendance.map((record) => (
                    <tr key={record.id}>

                      {/* Date */}
                      <td className="px-6 py-4 text-gray-700">
                        {record.date}
                      </td>

                      {/* Student name */}
                      <td className="px-6 py-4 text-gray-700">
                        {record.studentName || "Student"}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-sm font-semibold ${
                            record.status?.toLowerCase() === "present"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {record.status}
                        </span>

                      </td>
                    </tr>
                  ))}

                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* No records */}
      {!loading && !error && attendance.length === 0 && (
        <div className="rounded-lg bg-white p-8 shadow">
          <p className="text-lg text-gray-600">
            No attendance records found.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Your attendance records will appear here after your teacher
            records your attendance.
          </p>
        </div>
      )}

    </main>
  );
}