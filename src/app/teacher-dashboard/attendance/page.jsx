"use client";

import { useRouter } from "next/navigation";

export default function TeacherAttendance() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <button
        onClick={() => router.push("/teacher-dashboard")}
        className="mb-6 text-blue-600 hover:underline"
      >
        ← Back to Teacher Dashboard
      </button>

      <div className="bg-white rounded-xl shadow p-6">

        <h1 className="text-3xl font-bold mb-3">
          Teacher Attendance
        </h1>

        <p className="text-gray-600 mb-6">
          Take and view student attendance records.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <button
            onClick={() =>
              router.push("/teacher-dashboard/attendance/take")
            }
            className="bg-blue-600 text-white p-5 rounded-xl hover:bg-blue-700"
          >
            📅 Take Attendance
          </button>

          <button
            onClick={() =>
              router.push("/teacher-dashboard/attendance/view")
            }
            className="bg-green-600 text-white p-5 rounded-xl hover:bg-green-700"
          >
            👁️ View Attendance
          </button>

        </div>

      </div>

    </div>
  );
}