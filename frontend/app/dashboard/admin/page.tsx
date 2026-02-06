"use client";

import { useState } from "react";
import { Clock, Users, ShieldCheck, Scale } from "lucide-react";
import PendingLawyers from "./components/PendingLawyers";
import AllUsersList from "./components/AllUsersList";
import CreateAdminForm from "./components/CreateAdminForm";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"pending" | "users" | "create-admin">("pending");

  return (
    <div className="min-h-screen bg-slate-50/50 px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Panel</h1>
          <p className="mt-2 text-slate-600">Manage users, lawyers and platform administrators</p>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-slate-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab("pending")}
              className={`group inline-flex items-center border-b-2 px-1 pb-4 text-sm font-medium ${
                activeTab === "pending"
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <Clock className="mr-2 h-5 w-5" />
              Pending Lawyers
            </button>

            <button
              onClick={() => setActiveTab("users")}
              className={`group inline-flex items-center border-b-2 px-1 pb-4 text-sm font-medium ${
                activeTab === "users"
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <Users className="mr-2 h-5 w-5" />
              All Users
            </button>

            <button
              onClick={() => setActiveTab("create-admin")}
              className={`group inline-flex items-center border-b-2 px-1 pb-4 text-sm font-medium ${
                activeTab === "create-admin"
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <ShieldCheck className="mr-2 h-5 w-5" />
              New Admin
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "pending" && <PendingLawyers />}
          {activeTab === "users" && <AllUsersList />}
          {activeTab === "create-admin" && <CreateAdminForm />}
        </div>
      </div>
    </div>
  );
}