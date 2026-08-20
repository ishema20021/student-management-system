"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../../../lib/firebase";

export default function TeacherLeavePage() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadRequests = async () => {
    const snapshot = await getDocs(collection(db, "leaveRequests"));
    setRequests(snapshot.docs.map((document) => ({ id: document.id, ...document.data() })));
    setLoading(false);
  };

  useEffect(() => { loadRequests().catch((error) => { console.error("Error loading leave requests:", error); setMessage("Unable to load requests."); setLoading(false); }); }, []);

  const updateStatus = async (requestId, status) => {
    try {
      await updateDoc(doc(db, "leaveRequests", requestId), { status, reviewedAt: new Date().toISOString() });
      setRequests(requests.map((request) => request.id === requestId ? { ...request, status } : request));
    } catch (error) {
      console.error("Error updating leave request:", error);
      setMessage("Unable to update this request.");
    }
  };

  return <main className="min-h-screen bg-gray-100 p-6"><button onClick={() => router.push("/teacher-dashboard")} className="mb-6 text-blue-600 hover:underline">← Back to Teacher Dashboard</button><div className="rounded-xl bg-white p-6 shadow"><h1 className="mb-6 text-3xl font-bold">Leave & Sickness Requests</h1>{message && <p className="mb-4 text-red-600">{message}</p>}{loading ? <p>Loading requests...</p> : requests.length === 0 ? <p className="text-gray-600">No leave requests found.</p> : <div className="space-y-4">{requests.map((request) => <div key={request.id} className="rounded-lg border p-4"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-bold">{request.studentEmail || request.studentId}</h2><p className="text-sm text-gray-600">{request.requestType || request.type} · {request.startDate} to {request.endDate}</p><p className="mt-2">{request.reason}</p></div><span className="font-semibold capitalize">{request.status}</span></div>{request.status === "pending" && <div className="mt-4 flex gap-3"><button onClick={() => updateStatus(request.id, "approved")} className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white">Approve</button><button onClick={() => updateStatus(request.id, "rejected")} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white">Reject</button></div>}</div>)}</div>}</div></main>;
}
