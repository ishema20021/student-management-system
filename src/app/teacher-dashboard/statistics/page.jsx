"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../lib/firebase";

export default function TeacherStatistics() {
  const router = useRouter();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "attendance"))
      .then((snapshot) => setRecords(snapshot.docs.map((document) => document.data())))
      .catch((error) => console.error("Error loading statistics:", error))
      .finally(() => setLoading(false));
  }, []);

  const present = records.filter((record) => record.status?.toLowerCase() === "present").length;
  const absent = records.filter((record) => record.status?.toLowerCase() === "absent").length;
  const total = records.length;
  const presentPercentage = total ? Math.round((present / total) * 100) : 0;
  const absentPercentage = total ? Math.round((absent / total) * 100) : 0;
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    const month = date.toLocaleString("en-US", { month: "short" });
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthRecords = records.filter((record) => record.date?.startsWith(monthKey));
    return {
      month,
      total: monthRecords.length,
      present: monthRecords.filter((record) => record.status?.toLowerCase() === "present").length,
    };
  });
  const chartMaximum = Math.max(...monthlyData.map((item) => item.total), 1);

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <button
        onClick={() => router.push("/teacher-dashboard")}
        className="mb-6 text-blue-600 hover:underline"
      >
        ← Back to Teacher Dashboard
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h1 className="text-3xl font-bold mb-3">
          Teacher Statistics
        </h1>

        {loading ? <p className="text-gray-600">Loading statistics...</p> : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm text-slate-500">Total records</p><p className="mt-1 text-3xl font-bold">{total}</p></div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-sm text-slate-500">Present</p><p className="mt-1 text-3xl font-bold text-emerald-600">{present}</p></div>
              <div className="rounded-xl border border-rose-100 bg-rose-50 p-4"><p className="text-sm text-slate-500">Absent</p><p className="mt-1 text-3xl font-bold text-rose-600">{absent}</p></div>
            </div>
            <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
              <section className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Attendance split</h2>
                  <span className="text-sm text-slate-500">{total} total</span>
                </div>
                <div className="mx-auto mt-6 flex h-44 w-44 items-center justify-center rounded-full" style={{ background: `conic-gradient(#10b981 0 ${presentPercentage}%, #f43f5e ${presentPercentage}% 100%)` }}>
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                    <strong className="text-3xl text-slate-900">{presentPercentage}%</strong>
                    <span className="text-xs text-slate-500">present</span>
                  </div>
                </div>
                <div className="mt-5 flex justify-center gap-5 text-sm"><span><i className="mr-2 inline-block h-3 w-3 rounded-full bg-emerald-500" />Present</span><span><i className="mr-2 inline-block h-3 w-3 rounded-full bg-rose-500" />Absent</span></div>
              </section>
              <section className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between"><h2 className="font-bold text-slate-900">Monthly attendance</h2><span className="text-sm text-slate-500">Last 6 months</span></div>
                <div className="mt-6 flex h-56 items-end justify-between gap-3 border-b border-l border-slate-200 px-3 pb-0 pt-4">
                  {monthlyData.map((item) => <div key={item.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-semibold text-slate-500">{item.total}</span><div className="flex h-full w-full max-w-12 items-end gap-1"><div title={`${item.present} present`} className="w-1/2 rounded-t-md bg-emerald-500" style={{ height: `${Math.max((item.present / chartMaximum) * 100, item.present ? 8 : 0)}%` }} /><div title={`${item.total - item.present} absent`} className="w-1/2 rounded-t-md bg-rose-400" style={{ height: `${Math.max(((item.total - item.present) / chartMaximum) * 100, item.total - item.present ? 8 : 0)}%` }} /></div><span className="text-xs text-slate-500">{item.month}</span></div>)}
                </div>
                <div className="mt-4 flex justify-center gap-5 text-sm"><span><i className="mr-2 inline-block h-3 w-3 rounded-full bg-emerald-500" />Present</span><span><i className="mr-2 inline-block h-3 w-3 rounded-full bg-rose-400" />Absent</span></div>
              </section>
            </div>
          </>
        )}

      </div>

    </div>
  );
}