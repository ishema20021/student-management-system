"use client";

// React hook used to run code when the page loads
import { useEffect, useState } from "react";

// Next.js router used for navigation
import { useRouter } from "next/navigation";

// Firebase Authentication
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


export default function StudentAttendance() {

  // Next.js router
  const router = useRouter();

  // Store attendance records
  const [attendance, setAttendance] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    // Check whether the user is logged in
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {

      // If no user is logged in
      if (!currentUser) {

        // Send user to login page
        router.push("/login");

        return;
      }


      try {

        // Search attendance records belonging to this student
        const attendanceQuery = query(
          collection(db, "attendance"),
          where("studentId", "==", currentUser.uid)
        );


        // Get attendance records
        const snapshot = await getDocs(attendanceQuery);


        // Create an array to store records
        const attendanceData = [];


        // Go through each attendance document
        snapshot.forEach((document) => {

          // Add document data to the array
          attendanceData.push({
            id: document.id,
            ...document.data(),
          });

        });


        // Save attendance records
        setAttendance(attendanceData);

      } catch (error) {

        // Display Firebase error
        console.error("Error loading attendance:", error);

      } finally {

        // Stop loading
        setLoading(false);
      }

    });


    // Remove Firebase listener
    return () => unsubscribe();

  }, [router]);


  // Show loading message
  if (loading) {

    return (
      <main className="flex min-h-screen items-center justify-center">

        <p className="text-lg">
          Loading attendance...
        </p>

      </main>
    );
  }


  return (

    <main className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-blue-600 p-5 text-white">

        <div className="mx-auto flex max-w-6xl items-center justify-between">

          <h1 className="text-2xl font-bold">
            My Attendance
          </h1>


          <button
            onClick={() => router.push("/student-dashboard")}
            className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-600"
          >
            Back to Dashboard
          </button>

        </div>

      </header>


      {/* Content */}
      <div className="mx-auto max-w-6xl px-6 py-8">

        {/* Summary */}
        <div className="mb-6 grid gap-5 md:grid-cols-3">

          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Total Records
            </p>

            <p className="mt-2 text-3xl font-bold">
              {attendance.length}
            </p>

          </div>


          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Present
            </p>

            <p className="mt-2 text-3xl font-bold text-green-600">
              {
                attendance.filter(
                  (record) => record.status === "present"
                ).length
              }
            </p>

          </div>


          <div className="rounded-xl bg-white p-6 shadow">

            <p className="text-gray-500">
              Absent
            </p>

            <p className="mt-2 text-3xl font-bold text-red-600">
              {
                attendance.filter(
                  (record) => record.status === "absent"
                ).length
              }
            </p>

          </div>

        </div>


        {/* Attendance table */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            Attendance Records
          </h2>


          {attendance.length === 0 ? (

            <div className="rounded-lg bg-gray-50 p-8 text-center">

              <p className="text-gray-500">
                No attendance records found.
              </p>

            </div>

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