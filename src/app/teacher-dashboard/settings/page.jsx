"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../../lib/firebase";

export default function TeacherSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace("/login");
        return;
      }
      setUser(currentUser);
      try {
        const snapshot = await getDoc(doc(db, "users", currentUser.uid));
        setName(snapshot.exists() ? snapshot.data().name || "" : "");
      } catch (error) {
        console.error("Error loading settings:", error);
        setMessage("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), { name: name.trim() });
      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage("Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const resetPassword = async () => {
    try {
      await sendPasswordResetEmail(auth, user.email);
      setMessage("A password reset link was sent to your email.");
    } catch (error) {
      console.error("Error sending password reset:", error);
      setMessage("Unable to send the password reset email.");
    }
  };

  return <main className="min-h-screen bg-gray-100 p-6"><button onClick={() => router.push("/teacher-dashboard")} className="mb-6 text-blue-600 hover:underline">← Back to Dashboard</button><div className="max-w-2xl rounded-xl bg-white p-6 shadow"><h1 className="mb-6 text-3xl font-bold">Settings</h1>{loading ? <p>Loading settings...</p> : <div className="space-y-8"><form onSubmit={saveProfile} className="space-y-4"><h2 className="text-xl font-semibold">Profile</h2><label className="block font-semibold">Name<input value={name} onChange={(event) => setName(event.target.value)} required className="mt-2 w-full rounded-lg border p-3" /></label><label className="block font-semibold">Email<input value={user.email || ""} disabled className="mt-2 w-full rounded-lg border bg-gray-100 p-3 text-gray-500" /></label><button disabled={saving} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:bg-gray-400">{saving ? "Saving..." : "Save Changes"}</button></form><div className="border-t pt-6"><h2 className="text-xl font-semibold">Security</h2><p className="mt-2 text-gray-600">Send a password reset link to your account email.</p><button onClick={resetPassword} className="mt-4 rounded-lg border border-blue-600 px-5 py-3 font-semibold text-blue-600 hover:bg-blue-50">Reset Password</button></div>{message && <p className="text-blue-700">{message}</p>}</div>}</div></main>;
}
