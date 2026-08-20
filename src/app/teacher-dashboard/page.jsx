"use client";

// Import React hooks
import { useEffect, useState } from "react";

// Import Next.js router
import { useRouter } from "next/navigation";

// Import Firebase authentication functions
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";

// Import Firebase Authentication
import { auth, db } from "../../firebase";


export default function TeacherDashboard() {

  // Create the Next.js router
  const router = useRouter();

  // Store the currently logged-in teacher
  const [user, setUser] = useState(null);

  // Keep track of authentication loading
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ students: 0, pending: 0, today: 0 });


  // Check the Firebase authentication state
  useEffect(() => {

    // Listen for authentication changes
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {

        // If a user is logged in
        if (currentUser) {

          const userDocument = await getDoc(doc(db, "users", currentUser.uid));
          if (!userDocument.exists() || userDocument.data().role !== "teacher") {
            router.replace("/student-dashboard");
            return;
          }

          // Save the user
          setUser(currentUser);

          Promise.all([
            getDocs(query(collection(db, "users"), where("role", "==", "student"))),
            getDocs(query(collection(db, "leaveRequests"), where("status", "==", "pending"))),
            getDocs(query(collection(db, "attendance"), where("date", "==", new Date().toISOString().slice(0, 10)))),
          ])
            .then(([studentsSnapshot, requestsSnapshot, attendanceSnapshot]) => setSummary({
              students: studentsSnapshot.size,
              pending: requestsSnapshot.size,
              today: attendanceSnapshot.size,
            }))
            .catch((error) => console.error("Error loading teacher summary:", error));

        } else {

          // If nobody is logged in, go to login
          router.replace("/login");

        }

        // Authentication check is finished
        setLoading(false);
      }
    );


    // Remove the listener when leaving the page
    return () => unsubscribe();

  }, [router]);


  // Show loading while Firebase checks the user
  if (loading) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">

        <p className="text-lg text-gray-700">
          Checking your account...
        </p>

      </div>
    );

  }


  // If there is no user, don't show the dashboard
  if (!user) {
    return null;
  }


  // Logout function
  const handleLogout = async () => {

    try {

      // Sign out from Firebase
      await signOut(auth);

      // Return to login page
      router.replace("/login");

    } catch (error) {

      console.error("Logout error:", error);

    }

  };


  // Teacher dashboard
  return (

    <div className="min-h-screen bg-gray-100">

      <main className="p-6">


        {/* Welcome card */}
        <section className="bg-white rounded-xl shadow p-6 mb-6">

          <h2 className="text-2xl font-bold text-gray-900">
            Welcome, Teacher 👋
          </h2>

          <p className="text-gray-600 mt-2">
            Logged in as: {user.email}
          </p>

        </section>


        <section className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome to your teacher portal.
          </h2>
          <p className="mt-2 text-gray-600">
            Use the menu to manage attendance, students, statistics, leave requests, and messages.
          </p>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Students</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">{summary.students}</p>
            <p className="mt-1 text-sm text-slate-500">Registered student accounts</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Pending requests</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{summary.pending}</p>
            <p className="mt-1 text-sm text-slate-500">Leave and sickness reviews</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Today&apos;s attendance</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">{summary.today}</p>
            <p className="mt-1 text-sm text-slate-500">Records recorded today</p>
          </div>
        </section>

      </main>

    </div>

  );
}