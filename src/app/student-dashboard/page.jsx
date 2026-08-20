"use client";

// Import React hooks
import { useEffect, useState } from "react";

// Import Next.js router
import { useRouter } from "next/navigation";

// Import Firebase authentication functions
import { onAuthStateChanged, signOut } from "firebase/auth";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";

// Import Firebase Authentication
import { auth, db } from "../../firebase";


export default function StudentDashboard() {
  // Next.js router allows us to move between pages
  const router = useRouter();

  // Store the currently logged-in Firebase user
  const [user, setUser] = useState(null);

  // Keep track of whether Firebase is still checking authentication
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ attendance: 0, present: 0, requests: 0 });


  // Check Firebase authentication when the page loads
  useEffect(() => {

    // Listen for changes to the user's authentication state
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {

      // Check if Firebase found a logged-in user
      if (currentUser) {

        const userDocument = await getDoc(doc(db, "users", currentUser.uid));
        if (!userDocument.exists() || userDocument.data().role !== "student") {
          router.replace("/teacher-dashboard");
          return;
        }

        // Save the logged-in user
        setUser(currentUser);

        Promise.all([
          getDocs(query(collection(db, "attendance"), where("studentId", "==", currentUser.uid))),
          getDocs(query(collection(db, "leaveRequests"), where("studentId", "==", currentUser.uid))),
        ])
          .then(([attendanceSnapshot, requestSnapshot]) => {
            const attendance = attendanceSnapshot.docs.map((document) => document.data());
            setSummary({
              attendance: attendance.length,
              present: attendance.filter((record) => record.status?.toLowerCase() === "present").length,
              requests: requestSnapshot.size,
            });
          })
          .catch((error) => console.error("Error loading student summary:", error));

      } else {

        // No user is logged in, so go to the login page
        router.replace("/login");
      }

      // Firebase has finished checking authentication
      setLoading(false);
    });


    // Stop listening when the component is removed
    return () => unsubscribe();

  }, [router]);


  // Display this while Firebase is checking the user
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-700">
          Checking your account...
        </p>
      </div>
    );
  }


  // If there is no user, don't display the dashboard
  if (!user) {
    return null;
  }


  // Logout function
  const handleLogout = async () => {

    try {

      // Sign the user out of Firebase
      await signOut(auth);

      // Send the user back to the login page
      router.replace("/login");

    } catch (error) {

      // Display the error in the browser console
      console.error("Logout error:", error);

    }
  };


  // Student dashboard
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="p-6">

        {/* Welcome section */}
        <section className="bg-white rounded-xl shadow p-6 mb-6">

          <h2 className="text-2xl font-bold text-gray-900">
            Welcome, {user.email} 👋
          </h2>

          <p className="text-gray-600 mt-2">
            Welcome to your student management dashboard.
          </p>

        </section>


        <section className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome to your student portal.
          </h2>
          <p className="mt-2 text-gray-600">
            Use the menu to view attendance, request leave, check reports, and message your teacher.
          </p>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Attendance rate</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">{summary.attendance ? Math.round((summary.present / summary.attendance) * 100) : 0}%</p>
            <p className="mt-1 text-sm text-slate-500">{summary.present} of {summary.attendance} records present</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Leave requests</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{summary.requests}</p>
            <p className="mt-1 text-sm text-slate-500">Requests submitted</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Quick action</p>
            <Link href="/student-dashboard/inbox" className="mt-3 inline-block font-semibold text-blue-700 hover:text-blue-900">Open messages →</Link>
          </div>
        </section>

      </main>

    </div>
  );
}