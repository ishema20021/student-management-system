"use client";

// Import React hooks
import { useEffect, useState } from "react";

// Import Next.js router
import { useRouter } from "next/navigation";

// Import Firebase Authentication
import { onAuthStateChanged } from "firebase/auth";

// Import Firebase Authentication and Firestore
import { auth, db } from "../../../firebase";

// Import Firestore functions
import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";


export default function LeaveRequestPage() {

  // Next.js router
  const router = useRouter();

  // Store the logged-in student
  const [user, setUser] = useState(null);

  // Store the reason for the request
  const [reason, setReason] = useState("");

  // Store the type of request
  const [requestType, setRequestType] = useState("leave");

  // Store the start date
  const [startDate, setStartDate] = useState("");

  // Store the end date
  const [endDate, setEndDate] = useState("");

  // Loading state for authentication
  const [loading, setLoading] = useState(true);

  // Loading state while submitting
  const [submitting, setSubmitting] = useState(false);


  // Check whether the student is logged in
  useEffect(() => {

    // Listen for Firebase authentication changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {

      // If a user exists, save the user
      if (currentUser) {

        setUser(currentUser);

      } else {

        // If no user exists, return to login
        router.replace("/login");

      }

      // Authentication check is finished
      setLoading(false);
    });


    // Remove the authentication listener
    return () => unsubscribe();

  }, [router]);


  // Handle leave request submission
  const handleSubmit = async (event) => {

    // Prevent the page from refreshing
    event.preventDefault();


    // Make sure the user exists
    if (!user) {
      alert("You must be logged in to submit a request.");
      return;
    }


    // Make sure all required fields are filled
    if (!reason || !startDate || !endDate) {
      alert("Please fill in all fields.");
      return;
    }


    try {

      // Start submitting
      setSubmitting(true);


      // Save the request in Firestore
      await addDoc(collection(db, "leaveRequests"), {

        // Firebase user ID
        studentId: user.uid,

        // Student email
        studentEmail: user.email,

        // Request type
        requestType: requestType,

        // Reason for request
        reason: reason,

        // Start date
        startDate: startDate,

        // End date
        endDate: endDate,

        // Initial status
        status: "pending",

        // Date the request was created
        createdAt: serverTimestamp(),

      });


      // Inform the student
      alert("Your request has been submitted successfully!");


      // Clear the form
      setReason("");
      setStartDate("");
      setEndDate("");
      setRequestType("leave");


    } catch (error) {

      // Show error in console
      console.error("Error submitting leave request:", error);

      // Show error to user
      alert("Failed to submit your request. Please try again.");

    } finally {

      // Stop submitting
      setSubmitting(false);

    }
  };


  // Display loading message while Firebase checks authentication
  if (loading) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">

        <p className="text-lg text-gray-700">
          Checking your account...
        </p>

      </div>
    );

  }


  // Don't display the page without a user
  if (!user) {
    return null;
  }


  return (

    <div className="min-h-screen bg-gray-100 p-6">

      {/* Back button */}
      <button
        onClick={() => router.push("/student-dashboard")}
        className="text-blue-600 hover:underline mb-6"
      >
        ← Back to Dashboard
      </button>


      {/* Page title */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Leave / Sickness Request
      </h1>


      {/* Request form */}
      <div className="max-w-2xl bg-white rounded-xl shadow p-6">

        <form onSubmit={handleSubmit}>

          {/* Request type */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              Request Type
            </label>

            <select
              value={requestType}
              onChange={(event) => setRequestType(event.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
            >

              <option value="leave">
                Leave
              </option>

              <option value="sick">
                Sick / Medical
              </option>

            </select>

          </div>


          {/* Start date */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              Start Date
            </label>

            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
            />

          </div>


          {/* End date */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              End Date
            </label>

            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
            />

          </div>


          {/* Reason */}
          <div className="mb-5">

            <label className="block font-semibold mb-2">
              Reason
            </label>

            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain the reason for your request..."
              rows="5"
              className="w-full border border-gray-300 rounded-lg p-3"
            />

          </div>


          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >

            {submitting
              ? "Submitting..."
              : "Submit Request"}

          </button>

        </form>

      </div>

    </div>

  );
}