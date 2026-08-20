"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, updateDoc, doc, query, where } from "firebase/firestore";
import { db } from "../../../../lib/firebase";

export default function StudentApprovalPage() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(query(collection(db, "students"), where("status", "==", "pending"))).then((snapshot) => setStudents(snapshot.docs.map((document) => ({ id: document.id, ...document.data() })))).catch((error) => console.error("Error loading students:", error)).finally(() => setLoading(false));
  }, []);

  const approve = async (studentId) => {
    await updateDoc(doc(db, "students", studentId), { status: "approved", approvedAt: new Date().toISOString() });
    setStudents(students.filter((student) => student.id !== studentId));
  };

  return <main className="min-h-screen bg-gray-100 p-6"><button onClick={() => router.push("/teacher-dashboard/students")} className="mb-6 text-blue-600 hover:underline">← Back to Students</button><div className="rounded-xl bg-white p-6 shadow"><h1 className="mb-6 text-3xl font-bold">Student Approval</h1>{loading ? <p>Loading students...</p> : students.length === 0 ? <p className="text-gray-600">No students waiting for approval.</p> : <div className="space-y-3">{students.map((student) => <div key={student.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"><div><p className="font-semibold">{student.name}</p><p className="text-gray-600">{student.email} · {student.studentId}</p></div><button onClick={() => approve(student.id)} className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white">Approve</button></div>)}</div>}</div></main>;
}
