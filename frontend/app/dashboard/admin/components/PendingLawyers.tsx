"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { CheckCircle, User, MapPin } from "lucide-react";

type Lawyer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  lawyerProfile?: {
    barCouncilId?: string;
    chamberAddress?: string;
    phone?: string;
  };
};

export default function PendingLawyers() {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    try {
      const res = await api.get("/admin/pending-lawyers");
      setLawyers(res.data);
    } catch (err) {
      toast.error("Failed to load pending lawyers");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: string) => {
    if (!confirm("Approve this lawyer?")) return;

    try {
      await api.patch(`/admin/approve-lawyer/${id}`);
      toast.success("Lawyer approved");
      setLawyers((prev) => prev.filter((l) => l.id !== id));
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Approval failed");
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading pending lawyers...</div>;
  }

  if (lawyers.length === 0) {
    return (
      <div className="rounded-xl bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-lg font-medium text-slate-900">No pending approvals</h3>
        <p className="mt-2 text-slate-500">All lawyers have been reviewed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {lawyers.map((lawyer) => (
        <div
          key={lawyer.id}
          className="flex flex-col gap-4 rounded-xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-semibold text-blue-700">
              {lawyer.firstName[0]}
              {lawyer.lastName?.[0] || ""}
            </div>

            <div>
              <h3 className="font-medium text-slate-900">
                {lawyer.firstName} {lawyer.lastName}
              </h3>
              <p className="text-sm text-slate-600">{lawyer.email}</p>

              {lawyer.lawyerProfile && (
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500">
                  {lawyer.lawyerProfile.barCouncilId && (
                    <div>
                      <span className="font-medium">Bar ID:</span>{" "}
                      {lawyer.lawyerProfile.barCouncilId}
                    </div>
                  )}
                  {lawyer.lawyerProfile.chamberAddress && (
                    <div className="flex items-center gap-1">
                      <MapPin size={14} />
                      {lawyer.lawyerProfile.chamberAddress}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => handleApprove(lawyer.id)}
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white hover:bg-green-700 active:bg-green-800 sm:min-w-[140px]"
          >
            <CheckCircle size={18} />
            Approve
          </button>
        </div>
      ))}
    </div>
  );
}