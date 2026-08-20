"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../../lib/firebase";

export default function ViewAttendancePage() {
  const router = useRouter();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "attendance")).then((snapshot) => {
      const data = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
      data.sort((first, second) => new Date(second.date) - new Date(first.date));
      setRecords(data);
    }).catch((error) => console.error("Error loading attendance:", error)).finally(() => setLoading(false));
  }, []);

  return <main className="min-h-screen bg-gray-100 p-6"><button onClick={() => router.push("/teacher-dashboard/attendance")} className="mb-6 text-blue-600 hover:underline">← Back to Attendance</button><div className="rounded-xl bg-white p-6 shadow"><h1 className="mb-6 text-3xl font-bold">Attendance Records</h1>{loading ? <p>Loading attendance...</p> : records.length === 0 ? <p className="text-gray-600">No attendance records found.</p> : <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b text-left"><th className="p-3">Date</th><th className="p-3">Student</th><th className="p-3">Status</th></tr></thead><tbody>{records.map((record) => <tr key={record.id} className="border-b"><td className="p-3">{record.date}</td><td className="p-3">{record.studentName || record.studentId}</td><td className={`p-3 font-semibold ${record.status === "present" ? "text-green-600" : "text-red-600"}`}>{record.status}</td></tr>)}</tbody></table></div>}</div></main>;
}
