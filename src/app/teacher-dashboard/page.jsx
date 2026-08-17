"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../lib/firebase";

export default function TeacherDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push("/login");
        return;
      }

      setUser(currentUser);

      try {
        const userDocument = await getDoc(
          doc(db, "users", currentUser.uid)
        );

        if (userDocument.exists()) {
          setTeacher(userDocument.data());
        }
      } catch (error) {
        console.error("Error getting teacher information:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="flex items-center justify-between bg-green-600 px-6 py-4 text-white">
        <h1 className="text-2xl font-bold">
          Teacher Dashboard
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-white px-4 py-2 font-semibold text-green-600 hover:bg-gray-100"
        >
          Logout
        </button>
      </header>

      {/* Main content */}
      <section className="p-6">

        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="text-2xl font-bold">
            Welcome, {teacher?.name || "Teacher"} 👋
          </h2>

          <p className="mt-2 text-gray-600">
            {teacher?.email || user?.email}
          </p>

        </div>

        {/* Teacher features */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">

            <div className="rounded-xl bg-white p-6 shadow">
  <h3 className="text-xl font-bold">
    Attendance
  </h3>

  <p className="mt-2 text-gray-600">
    Take and view student attendance.
  </p>

  <button
    onClick={() => router.push("/attendance")}
    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
  >
    Take Attendance
  </button>
</div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">
              Leave Requests
            </h3>

            <p className="mt-2 text-gray-600">
              Approve or reject student leave requests.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">
              Students
            </h3>

            <p className="mt-2 text-gray-600">
              Add and manage students.
            </p>
          </div>

        </div>

      </section>

    </main>
  );
}