"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../../lib/firebase";

export default function StudentDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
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
          setStudent(userDocument.data());
        }
      } catch (error) {
        console.error("Error getting student information:", error);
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
      <header className="flex items-center justify-between bg-blue-600 px-6 py-4 text-white">
        <h1 className="text-2xl font-bold">
          Student Dashboard
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-600 hover:bg-gray-100"
        >
          Logout
        </button>
      </header>

      {/* Main content */}
      <section className="p-6">

        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="text-2xl font-bold">
            Welcome, {student?.name || "Student"} 👋
          </h2>

          <p className="mt-2 text-gray-600">
            {student?.email || user?.email}
          </p>

        </div>

        {/* Features */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">
              Attendance
            </h3>

            <p className="mt-2 text-gray-600">
              View your attendance records.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">
              Leave Request
            </h3>

            <p className="mt-2 text-gray-600">
              Ask for leave or report sickness.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-xl font-bold">
              Reports
            </h3>

            <p className="mt-2 text-gray-600">
              View your academic statistics and reports.
            </p>
          </div>

        </div>

      </section>

    </main>
  );
}