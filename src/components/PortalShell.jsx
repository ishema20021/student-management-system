"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { auth, db } from "../lib/firebase";

const portalMenus = {
  student: [
    ["Dashboard", "/student-dashboard"],
    ["Attendance", "/student-dashboard/attendance"],
    ["Leave Request", "/student-dashboard/leave"],
    ["Reports", "/student-dashboard/reports"],
    ["Inbox", "/student-dashboard/inbox"],
  ],
  teacher: [
    ["Dashboard", "/teacher-dashboard"],
    ["Attendance", "/teacher-dashboard/attendance"],
    ["Students", "/teacher-dashboard/students"],
    ["Statistics", "/teacher-dashboard/statistics"],
    ["Leave Requests", "/teacher-dashboard/leave"],
    ["Inbox", "/teacher-dashboard/inbox"],
    ["Settings", "/teacher-dashboard/settings"],
  ],
};

export default function PortalShell({ role, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace("/login");
        return;
      }

      try {
        const userDocument = await getDoc(doc(db, "users", currentUser.uid));
        if (!userDocument.exists() || userDocument.data().role !== role) {
          router.replace(role === "teacher" ? "/student-dashboard" : "/teacher-dashboard");
          return;
        }
        setUser(currentUser);
      } catch (error) {
        console.error("Portal access error:", error);
        router.replace("/login");
      } finally {
        setChecking(false);
      }
    });

    return () => unsubscribe();
  }, [role, router]);

  if (checking || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">Checking your portal...</div>;
  }

  const menu = portalMenus[role];
  const portalTitle = role === "teacher" ? "Teacher Portal" : "Student Portal";
  const subtitle = role === "teacher" ? "Manage your classroom" : "Your academic space";

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="bg-blue-700 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <div className="border-b border-blue-500 px-6 py-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">CampusFlow</p>
          <h1 className="mt-2 text-2xl font-bold">{portalTitle}</h1>
          <p className="mt-1 text-sm text-blue-100">{subtitle}</p>
        </div>
        <nav aria-label={`${portalTitle} navigation`} className="flex flex-wrap gap-2 p-4 lg:block lg:flex-1 lg:space-y-2">
          {menu.map(([label, href]) => {
            const active = href === `/${role}-dashboard` ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} className={`block rounded-lg px-4 py-3 font-semibold ${active ? "bg-blue-500 shadow-sm" : "hover:bg-blue-600"}`}>{label}</Link>;
          })}
        </nav>
        <div className="border-t border-blue-500 p-4">
          <p className="mb-3 truncate text-sm text-blue-100">{user.email}</p>
          <button onClick={handleLogout} className="w-full rounded-lg bg-white px-4 py-3 font-semibold text-blue-700 hover:bg-blue-50">Logout</button>
        </div>
      </aside>
      <div className="min-h-screen lg:ml-64">{children}</div>
    </div>
  );
}
