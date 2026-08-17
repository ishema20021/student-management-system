"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../lib/firebase";

export default function AttendancePage() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/login");
        return;
      }

      try {
        // Get all users from Firestore
        const snapshot = await getDocs(collection(db, "users"));

        const studentUsers = [];

        snapshot.forEach((document) => {
          const data = document.data();

          // Only show users whose role is student
          if (data.role === "student") {
            studentUsers.push({
              id: document.id,
              ...data,
            });
          }
        });

        setStudents(studentUsers);

        // Set every student as Present by default
        const initialAttendance = {};

        studentUsers.forEach((student) => {
          initialAttendance[student.id] = "present";
        });

        setAttendance(initialAttendance);
      } catch (error) {
        console.error("Error loading students:", error);
        setMessage("Unable to load students.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendance((previousAttendance) => ({
      ...previousAttendance,
      [studentId]: status,
    }));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setMessage("");

    try {
      for (const student of students) {
        await addDoc(collection(db, "attendance"), {
          studentId: student.id,
          studentName: student.name,
          studentEmail: student.email,
          status: attendance[student.id],
          date: new Date().toISOString().split("T")[0],
          createdAt: serverTimestamp(),
        });
      }

      setMessage("Attendance saved successfully!");
    } catch (error) {
      console.error("Error saving attendance:", error);
      setMessage("Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>Loading students...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="mx-auto max-w-5xl">

        {/* Page title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">
            Take Attendance
          </h1>

          <p className="mt-2 text-gray-600">
            Mark attendance for today's class.
          </p>
        </div>

        {/* Message */}
        {message && (
          <div className="mb-4 rounded-lg bg-blue-100 p-4 text-blue-700">
            {message}
          </div>
        )}

        {/* Attendance table */}
        <div className="overflow-hidden rounded-xl bg-white shadow">

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-gray-100">

                <tr>
                  <th className="p-4 text-left">
                    Student
                  </th>

                  <th className="p-4 text-left">
                    Email
                  </th>

                  <th className="p-4 text-left">
                    Attendance
                  </th>
                </tr>

              </thead>

              <tbody>

                {students.length === 0 ? (

                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-gray-500"
                    >
                      No students found.
                    </td>
                  </tr>

                ) : (

                  students.map((student) => (

                    <tr
                      key={student.id}
                      className="border-t"
                    >

                      <td className="p-4 font-medium">
                        {student.name}
                      </td>

                      <td className="p-4 text-gray-600">
                        {student.email}
                      </td>

                      <td className="p-4">

                        <select
                          value={attendance[student.id] || "present"}
                          onChange={(event) =>
                            handleAttendanceChange(
                              student.id,
                              event.target.value
                            )
                          }
                          className="rounded-lg border p-2"
                        >

                          <option value="present">
                            Present
                          </option>

                          <option value="absent">
                            Absent
                          </option>

                        </select>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* Save button */}
        <button
          onClick={handleSaveAttendance}
          disabled={saving || students.length === 0}
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Attendance"}
        </button>

        {/* Back button */}
        <button
          onClick={() => router.push("/teacher-dashboard")}
          className="ml-3 rounded-lg bg-gray-600 px-6 py-3 font-semibold text-white hover:bg-gray-700"
        >
          Back to Dashboard
        </button>

      </div>

    </main>
  );
}