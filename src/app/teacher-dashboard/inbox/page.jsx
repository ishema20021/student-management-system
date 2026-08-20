"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { auth, db } from "../../../lib/firebase";

export default function TeacherInboxPage() {
  const router = useRouter();
  const [teacher, setTeacher] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace("/login");
        return;
      }
      setTeacher(currentUser);
      try {
        const snapshot = await getDocs(query(collection(db, "users"), where("role", "==", "student")));
        setStudents(snapshot.docs.map((document) => ({ id: document.id, ...document.data() })));
      } catch (error) {
        console.error("Error loading students:", error);
        setMessage("Unable to load students.");
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const openConversation = async (student) => {
    setSelectedStudent(student);
    setMessage("");
    try {
      const snapshot = await getDocs(query(collection(db, "messages"), where("participants", "array-contains", student.id)));
      const conversation = snapshot.docs
        .map((document) => ({ id: document.id, ...document.data() }))
        .filter((item) => item.participants?.includes(teacher.uid))
        .sort((first, second) => (first.createdAt?.seconds || 0) - (second.createdAt?.seconds || 0));
      setMessages(conversation);
    } catch (error) {
      console.error("Error loading conversation:", error);
      setMessage("Unable to load this conversation.");
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!text.trim() || !selectedStudent || !teacher) return;
    try {
      const newMessage = {
        text: text.trim(),
        senderId: teacher.uid,
        recipientId: selectedStudent.id,
        senderRole: "teacher",
        participants: [teacher.uid, selectedStudent.id],
        createdAt: serverTimestamp(),
      };
      const reference = await addDoc(collection(db, "messages"), newMessage);
      setMessages([...messages, { ...newMessage, id: reference.id, createdAt: { seconds: Date.now() / 1000 } }]);
      setText("");
    } catch (error) {
      console.error("Error sending message:", error);
      setMessage("Unable to send your message.");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <button onClick={() => router.push("/teacher-dashboard")} className="mb-6 text-blue-600 hover:underline">← Back to Dashboard</button>
      <div className="grid min-h-[650px] gap-6 lg:grid-cols-[280px_1fr]">
        <section className="rounded-xl bg-white p-5 shadow">
          <h1 className="mb-4 text-2xl font-bold">Inbox</h1>
          {loading ? <p className="text-gray-600">Loading students...</p> : students.length === 0 ? <p className="text-gray-600">No students found.</p> : <div className="space-y-2">{students.map((student) => <button key={student.id} onClick={() => openConversation(student)} className={`w-full rounded-lg p-3 text-left hover:bg-blue-50 ${selectedStudent?.id === student.id ? "bg-blue-100" : "bg-gray-50"}`}><p className="font-semibold">{student.name || "Student"}</p><p className="truncate text-sm text-gray-500">{student.email}</p></button>)}</div>}
        </section>
        <section className="flex flex-col rounded-xl bg-white p-5 shadow">
          <div className="border-b pb-4"><h2 className="text-xl font-bold">{selectedStudent ? selectedStudent.name || selectedStudent.email : "Select a student"}</h2><p className="text-sm text-gray-500">{selectedStudent ? "Conversation" : "Choose a student to start chatting"}</p></div>
          <div className="flex-1 space-y-3 overflow-y-auto py-5">{selectedStudent && messages.length === 0 && <p className="text-gray-500">No messages yet. Start the conversation.</p>}{messages.map((item) => <div key={item.id} className={`max-w-xl rounded-lg p-3 ${item.senderId === teacher?.uid ? "ml-auto bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}><p>{item.text}</p></div>)}</div>
          {message && <p className="mb-3 text-red-600">{message}</p>}
          <form onSubmit={sendMessage} className="flex gap-3 border-t pt-4"><input value={text} onChange={(event) => setText(event.target.value)} disabled={!selectedStudent} placeholder="Write a message..." className="min-w-0 flex-1 rounded-lg border p-3" /><button disabled={!selectedStudent || !text.trim()} className="rounded-lg bg-blue-600 px-5 font-semibold text-white disabled:bg-gray-400">Send</button></form>
        </section>
      </div>
    </main>
  );
}
