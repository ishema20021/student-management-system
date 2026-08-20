"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../../../lib/firebase";

export default function TakeAttendancePage() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }
      try {
        const snapshot = await getDocs(query(collection(db, "users"), where("role", "==", "student")));
        const records = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
        setStudents(records);
        setStatuses(Object.fromEntries(records.map((student) => [student.id, "present"])));
      } catch (error) {
        console.error("Error loading students:", error);
        setMessage("Unable to load students.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const saveAttendance = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await Promise.all(students.map((student) => addDoc(collection(db, "attendance"), {
        studentId: student.id,
        studentName: student.name || student.email,
        date,
        status: statuses[student.id] || "present",
        recordedBy: auth.currentUser.uid,
      })));
      setMessage("Attendance saved successfully.");
    } catch (error) {
      console.error("Error saving attendance:", error);
      setMessage("Unable to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <button onClick={() => router.push("/teacher-dashboard/attendance")} className="mb-6 text-blue-600 hover:underline">← Back to Attendance</button>
      <div className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-3xl font-bold">Take Attendance</h1>
        <form onSubmit={saveAttendance}>
          <label className="mb-6 block font-semibold">Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required className="mt-2 block rounded-lg border p-3" /></label>
          {loading ? <p>Loading students...</p> : students.length === 0 ? <p className="text-gray-600">No students found.</p> : (
            <div className="space-y-3">
              {students.map((student) => <div key={student.id} className="flex items-center justify-between rounded-lg border p-4"><span>{student.name || student.email}</span><select value={statuses[student.id]} onChange={(event) => setStatuses({ ...statuses, [student.id]: event.target.value })} className="rounded-lg border p-2"><option value="present">Present</option><option value="absent">Absent</option></select></div>)}
            </div>
          )}
          {message && <p className="mt-5 text-blue-700">{message}</p>}
          <button type="submit" disabled={saving || loading || students.length === 0} className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:bg-gray-400">{saving ? "Saving..." : "Save Attendance"}</button>
        </form>
      </div>
    </main>
  );
}
