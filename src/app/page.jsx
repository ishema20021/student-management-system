"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push("/login");
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="text-center">

        <h1 className="text-4xl font-bold text-blue-600">
          Student Management System
        </h1>

        <p className="mt-4 text-gray-700">
          Manage students, attendance, leave requests and reports.
        </p>

        <button
          onClick={handleGetStarted}
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Get Started
        </button>

      </div>
    </main>
  );
}