"use client";

// React hooks
import { useEffect, useState } from "react";

// Next.js router
import { useRouter } from "next/navigation";

// Firebase authentication
import { onAuthStateChanged } from "firebase/auth";

// Firestore functions
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

// Firebase configuration
import { auth, db } from "../../lib/firebase";


export default function LeaveRequest() {

  // Router
  const router = useRouter();

  // Current logged-in student
  const [user, setUser] = useState(null);

  // Leave type
  const [type, setType] = useState("leave");

  // Reason for request
  const [reason, setReason] = useState("");

  // Start date
  const [startDate, setStartDate] = useState("");

  // End date
  const [endDate, setEndDate] = useState("");

  // Student's previous requests
  const [requests, setRequests] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Submitting state
  const [submitting, setSubmitting] = useState(false);

  // Message shown to the student
  const [message, setMessage] = useState("");


  useEffect(() => {

    // Check authentication
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {

      // If user is not logged in
      if (!currentUser) {

        router.push("/login");

        return;
      }


      // Save logged-in user
      setUser(currentUser);


      // Load previous leave requests
      try {

        const requestQuery = query(
          collection(db, "leaveRequests"),
          where("studentId", "==", currentUser.uid)
        );


        const snapshot = await getDocs(requestQuery);


        const requestData = [];


        snapshot.forEach((document) => {

          requestData.push({
            id: document.id,
            ...document.data(),
          });

        });


        setRequests(requestData);

      } catch (error) {

        console.error(
          "Error loading leave requests:",
          error
        );

      } finally {

        setLoading(false);

      }

    });


    return () => unsubscribe();

  }, [router]);


  // Submit leave request
  const handleSubmit = async (event) => {

    // Prevent page refresh
    event.preventDefault();


    // Check required fields
    if (!reason || !startDate || !endDate) {

      setMessage(
        "Please fill in all fields before submitting."
      );

      return;
    }


    // Make sure the end date is not before the start date
    if (endDate < startDate) {

      setMessage(
        "End date cannot be before start date."
      );

      return;
    }


    try {

      // Start submitting
      setSubmitting(true);

      // Clear previous message
      setMessage("");


      // Save request to Firestore
      await addDoc(collection(db, "leaveRequests"), {

        // Student Firebase UID
        studentId: user.uid,

        // Student email
        studentEmail: user.email,

        // Request type
        type: type,

        // Reason
        reason: reason,

        // Start date
        startDate: startDate,

        // End date
        endDate: endDate,

        // Initial status
        status: "pending",

        // Time the request was created
        createdAt: serverTimestamp(),

      });


      // Show success message
      setMessage(
        "Your request has been submitted successfully."
      );


      // Clear form
      setReason("");
      setStartDate("");
      setEndDate("");


      // Reload requests
      const requestQuery = query(
        collection(db, "leaveRequests"),
        where("studentId", "==", user.uid)
      );


      const snapshot = await getDocs(requestQuery);


      const requestData = [];


      snapshot.forEach((document) => {

        requestData.push({
          id: document.id,
          ...document.data(),
        });

      });


      setRequests(requestData);

    } catch (error) {

      console.error(
        "Error submitting leave request:",
        error
      );


      setMessage(
        "Unable to submit your request. Please try again."
      );

    } finally {

      setSubmitting(false);

    }

  };


  if (loading) {

    return (
      <main className="flex min-h-screen items-center justify-center">

        <p>
          Loading...
        </p>

      </main>
    );
  }


  return (

    <main className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-green-600 p-5 text-white">

        <div className="mx-auto flex max-w-6xl items-center justify-between">

          <h1 className="text-2xl font-bold">
            Leave Request
          </h1>


          <button
            onClick={() => router.push("/student-dashboard")}
            className="rounded-lg bg-white px-4 py-2 font-semibold text-green-600"
          >
            Dashboard
          </button>

        </div>

      </header>


      <div className="mx-auto max-w-5xl px-6 py-8">


        {/* Request form */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-xl font-bold">
            Ask for Leave / Sick Leave
          </h2>


          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >


            {/* Type */}
            <div>

              <label className="mb-2 block font-medium">
                Request Type
              </label>

              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value)
                }
                className="w-full rounded-lg border p-3"
              >

                <option value="leave">
                  Leave
                </option>

                <option value="sick">
                  Sick
                </option>

              </select>

            </div>


            {/* Reason */}
            <div>

              <label className="mb-2 block font-medium">
                Reason
              </label>

              <textarea
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Explain why you need leave..."
                className="min-h-32 w-full rounded-lg border p-3"
              />

            </div>


            {/* Dates */}
            <div className="grid gap-5 md:grid-cols-2">

              <div>

                <label className="mb-2 block font-medium">
                  Start Date
                </label>

                <input
                  type="date"
                  value={startDate}
                  onChange={(event) =>
                    setStartDate(event.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                />

              </div>


              <div>

                <label className="mb-2 block font-medium">
                  End Date
                </label>

                <input
                  type="date"
                  value={endDate}
                  onChange={(event) =>
                    setEndDate(event.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                />

              </div>

            </div>


            {/* Message */}
            {message && (

              <div className="rounded-lg bg-blue-50 p-4 text-blue-700">

                {message}

              </div>

            )}


            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >

              {submitting
                ? "Submitting..."
                : "Submit Request"}

            </button>

          </form>

        </div>


        {/* Previous requests */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">

          <h2 className="mb-5 text-xl font-bold">
            My Previous Requests
          </h2>


          {requests.length === 0 ? (

            <p className="text-gray-500">
              You have not submitted any requests yet.
            </p>

          ) : (

            <div className="space-y-4">

              {requests.map((request) => (

                <div
                  key={request.id}
                  className="rounded-lg border p-4"
                >

                  <div className="flex flex-wrap justify-between gap-3">

                    <div>

                      <p className="font-semibold capitalize">
                        {request.type}
                      </p>

                      <p className="mt-1 text-gray-600">
                        {request.reason}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        {request.startDate} → {request.endDate}
                      </p>

                    </div>


                    <span
                      className={
                        request.status === "approved"
                          ? "font-semibold text-green-600"
                          : request.status === "rejected"
                          ? "font-semibold text-red-600"
                          : "font-semibold text-yellow-600"
                      }
                    >
                      {request.status}
                    </span>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </main>
  );
}