"use client";

// React hooks
import { useEffect, useState } from "react";

// Next.js router
import { useRouter } from "next/navigation";

// Firebase authentication
import { onAuthStateChanged } from "firebase/auth";

// Firestore functions
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

// Firebase configuration
import { auth, db } from "../../lib/firebase";


export default function StudentReports() {

  // Router
  const router = useRouter();

  // Attendance records
  const [attendance, setAttendance] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    // Check Firebase authentication
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {

      // If the student is not logged in
      if (!currentUser) {

        router.push("/login");

        return;
      }


      try {

        // Find attendance records for this student
        const attendanceQuery = query(
          collection(db, "attendance"),
          where("studentId", "==", currentUser.uid)
        );


        // Get records
        const snapshot = await getDocs(attendanceQuery);


        // Store attendance
        const records = [];


        snapshot.forEach((document) => {

          records.push({
            id: document.id,
            ...document.data(),
          });

        });


        setAttendance(records);

      } catch (error) {

        console.error(
          "Error loading reports:",
          error
        );

      } finally {

        setLoading(false);

      }

    });


    return () => unsubscribe();

  }, [router]);


  // Number of present records
  const present = attendance.filter(
    (record) => record.status === "present"
  ).length;


  // Number of absent records
  const absent = attendance.filter(
    (record) => record.status === "absent"
  ).length;


  // Total records
  const total = attendance.length;


  // Calculate percentage
  const percentage =
    total > 0
      ? Math.round((present / total) * 100)
      : 0;


  // Calculate absent percentage
  const absentPercentage =
    total > 0
      ? Math.round((absent / total) * 100)
      : 0;


  if (loading) {

    return (
      <main className="flex min-h-screen items-center justify-center">

        <p className="text-lg">
          Generating report...
        </p>

      </main>
    );
  }


  return (

    <main className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-purple-600 p-5 text-white">

        <div className="mx-auto flex max-w-6xl items-center justify-between">

          <h1 className="text-2xl font-bold">
            Student Reports
          </h1>


          <button
            onClick={() => router.push("/student-dashboard")}
            className="rounded-lg bg-white px-4 py-2 font-semibold text-purple-600"
          >
            Dashboard
          </button>

        </div>

      </header>


      <div className="mx-auto max-w-6xl px-6 py-8">


        {/* Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">


          {/* Total */}
          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Total Attendance
            </p>

            <p className="mt-2 text-4xl font-bold">
              {total}
            </p>

          </div>


          {/* Present */}
          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Present
            </p>

            <p className="mt-2 text-4xl font-bold text-green-600">
              {present}
            </p>

          </div>


          {/* Absent */}
          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Absent
            </p>

            <p className="mt-2 text-4xl font-bold text-red-600">
              {absent}
            </p>

          </div>


          {/* Percentage */}
          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Attendance Rate
            </p>

            <p className="mt-2 text-4xl font-bold text-purple-600">
              {percentage}%
            </p>

          </div>

        </div>


        {/* Attendance chart */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-8 text-xl font-bold">
            Attendance Statistics
          </h2>


          {/* Present bar */}
          <div className="mb-8">

            <div className="mb-2 flex justify-between">

              <span className="font-medium">
                Present
              </span>

              <span className="font-semibold text-green-600">
                {percentage}%
              </span>

            </div>


            <div className="h-8 w-full rounded-full bg-gray-200">

              <div
                className="h-8 rounded-full bg-green-500"
                style={{
                  width: `${percentage}%`,
                }}
              />

            </div>

          </div>


          {/* Absent bar */}
          <div>

            <div className="mb-2 flex justify-between">

              <span className="font-medium">
                Absent
              </span>

              <span className="font-semibold text-red-600">
                {absentPercentage}%
              </span>

            </div>


            <div className="h-8 w-full rounded-full bg-gray-200">

              <div
                className="h-8 rounded-full bg-red-500"
                style={{
                  width: `${absentPercentage}%`,
                }}
              />

            </div>

          </div>

        </div>


        {/* Report table */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Attendance Report
          </h2>


          {attendance.length === 0 ? (

            <p className="text-gray-500">
              No attendance data available.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="border-b">

                    <th className="p-3 text-left">
                      Date
                    </th>

                    <th className="p-3 text-left">
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {attendance.map((record) => (

                    <tr
                      key={record.id}
                      className="border-b"
                    >

                      <td className="p-3">
                        {record.date || "No date"}
                      </td>


                      <td className="p-3">

                        <span
                          className={
                            record.status === "present"
                              ? "font-semibold text-green-600"
                              : "font-semibold text-red-600"
                          }
                        >
                          {record.status}
                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </main>
  );
}