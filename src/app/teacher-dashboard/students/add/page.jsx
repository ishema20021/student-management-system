"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../../../lib/firebase";

export default function AddStudentPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", studentId: "" });
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, "students"), { ...form, status: "pending", createdAt: serverTimestamp() });
      setMessage("Student added for approval.");
      setForm({ name: "", email: "", studentId: "" });
    } catch (error) {
      console.error("Error adding student:", error);
      setMessage("Unable to add student.");
    } finally { setSaving(false); }
  };

  return <main className="min-h-screen bg-gray-100 p-6"><button onClick={() => router.push("/teacher-dashboard/students")} className="mb-6 text-blue-600 hover:underline">← Back to Students</button><div className="max-w-2xl rounded-xl bg-white p-6 shadow"><h1 className="mb-6 text-3xl font-bold">Add Student</h1><form onSubmit={submit} className="space-y-4">{[["name", "Full name"], ["email", "Email"], ["studentId", "Student ID"]].map(([field, label]) => <label key={field} className="block font-semibold">{label}<input type={field === "email" ? "email" : "text"} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} required className="mt-2 w-full rounded-lg border p-3" /></label>)}{message && <p className="text-blue-700">{message}</p>}<button disabled={saving} className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:bg-gray-400">{saving ? "Adding..." : "Add Student"}</button></form></div></main>;
}
