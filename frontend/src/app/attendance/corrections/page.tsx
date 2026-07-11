"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ClipboardCheck, Check, X, AlertCircle, 
  ChevronLeft, Fingerprint, RefreshCw, Calendar, Clock
} from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";

interface CorrectionRequest {
  id: number;
  attendance_type: "Member" | "Trainer" | "Staff";
  record_id: number | null;
  entity_id: number;
  entity_name: string; // Serialized
  date: string;
  check_in: string;
  check_out: string | null;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  created_by: string;
}

export default function CorrectionsQueuePage() {
  const router = useRouter();

  const [requests, setRequests] = useState<CorrectionRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState<"Pending" | "Approved" | "Rejected">("Pending");
  const [loading, setLoading] = useState(true);

  // Toast
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchData = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/attendance-corrections/");
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (e) {
      console.warn("Backend offline, utilizing mock corrections queue data.");
      setRequests([
        {
          id: 1,
          attendance_type: "Member",
          record_id: 1,
          entity_id: 1,
          entity_name: "Bruce Wayne",
          date: new Date().toISOString().split('T')[0],
          check_in: "07:15:00",
          check_out: "09:15:00",
          reason: "Forgot to scan RFID card out upon leaving due to emergency phone call.",
          status: "Pending",
          created_by: "Admin"
        },
        {
          id: 2,
          attendance_type: "Trainer",
          record_id: 2,
          entity_id: 1,
          entity_name: "Chris Bumstead",
          date: new Date().toISOString().split('T')[0],
          check_in: "06:00:00",
          check_out: "14:00:00",
          reason: "Biometric machine scan malfunctioned in the morning, verified via staff ledger.",
          status: "Pending",
          created_by: "Staff"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (request: CorrectionRequest, action: "Approved" | "Rejected") => {
    const payload = {
      ...request,
      status: action
    };
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/attendance-corrections/${request.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(`Request successfully ${action}!`, "success");
        fetchData();
      } else {
        showToast("Failed to update status choice.", "error");
      }
    } catch (e) {
      // Offline mock updating
      setRequests(requests.map(r => r.id === request.id ? { ...r, status: action } : r));
      showToast(`Offline Simulation: request has been ${action}.`, "success");
    }
  };

  const filteredRequests = requests.filter(r => r.status === filterStatus);

  if (loading) {
    return <GymLoader message="INGESTING CORRECTIONS QUEUE" />;
  }

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme text-white font-sans flex flex-col relative overflow-x-hidden admin-theme-bg text-white">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Title Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <button
              onClick={() => router.push("/attendance")}
              className="flex items-center gap-1 text-[10px] text-[#38bdf8] uppercase tracking-widest font-black mb-2 hover:opacity-80"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back to Control Dashboard</span>
            </button>
            <h1 className="text-3xl font-black tracking-wide text-white uppercase flex items-center gap-2">
              <ClipboardCheck className="w-8 h-8 text-[#38bdf8]" />
              <span>MANUAL CORRECTIONS QUEUE</span>
            </h1>
          </div>

          {/* Status filtering selector */}
          <div className="flex bg-[#262932]/70 border border-white/5 rounded-xl p-1 shrink-0 select-none">
            {["Pending", "Approved", "Rejected"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as any)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${filterStatus === status
                  ? "bg-[#38bdf8] text-white"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Requests Container list */}
        {filteredRequests.length === 0 ? (
          <div className="w-full bg-[#262932]/70 border border-white/50 shadow-md rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <ClipboardCheck className="w-16 h-16 text-zinc-300 mb-4 animate-pulse" />
            <h3 className="text-sm font-bold tracking-widest text-white uppercase mb-2">
              NO CORRECTION REQUESTS
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0 font-medium">
              No manual overrides or correction punch requests found for status "{filterStatus}".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRequests.map((req) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#262932]/75 backdrop-blur-md border border-white/50 shadow-md rounded-2xl p-6 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Card Header info */}
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${req.attendance_type === "Member"
                        ? "bg-[#38bdf8]/10 text-[#38bdf8] border-[#38bdf8]/30"
                        : req.attendance_type === "Trainer"
                        ? "bg-[#38bdf8]/10 text-[#0ea5e9] border-amber-200"
                        : "bg-blue-50 text-blue-600 border-blue-200"
                        }`}>
                        {req.attendance_type}
                      </span>
                      <h3 className="text-base font-black uppercase text-white mt-2 leading-none">
                        {req.entity_name}
                      </h3>
                    </div>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider font-mono">#{req.id}</span>
                  </div>

                  {/* Corrections specific details */}
                  <div className="grid grid-cols-2 gap-4 bg-[#1f2229]/50 border border-white/5/40 rounded-xl p-3.5">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#38bdf8]" />
                      <div>
                        <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest">SHIFT DATE</span>
                        <span className="text-xs text-white font-mono font-bold leading-none">{req.date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#38bdf8]" />
                      <div>
                        <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest">CORRECTED IN / OUT</span>
                        <span className="text-xs text-white font-mono font-bold leading-none">
                          {req.check_in.slice(0, 5)} - {req.check_out ? req.check_out.slice(0, 5) : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Reason Text */}
                  <div>
                    <span className="text-[8px] text-zinc-400 font-bold tracking-widest block uppercase mb-1">REASON EXPLANATION</span>
                    <p className="text-xs text-[#0f172a] bg-[#1f2229] border border-zinc-150 p-3 rounded-lg leading-relaxed font-semibold uppercase">
                      {req.reason}
                    </p>
                  </div>
                </div>

                {/* Approve/Reject Controls */}
                {req.status === "Pending" && (
                  <div className="grid grid-cols-2 gap-3 mt-6 border-t border-zinc-100 pt-4">
                    <button
                      onClick={() => handleAction(req, "Rejected")}
                      className="flex items-center justify-center gap-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-3 transition-all duration-300 cursor-pointer shadow-sm"
                    >
                      <X className="w-4 h-4 text-[#38bdf8]" />
                      <span>REJECT</span>
                    </button>
                    
                    <button
                      onClick={() => handleAction(req, "Approved")}
                      className="flex items-center justify-center gap-1.5 bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-xs uppercase tracking-widest rounded-lg py-3 transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>APPROVE & SYNC</span>
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

      </main>

      {/* Global Toast */}
      <GymToast
        show={toastShow}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastShow(false)}
      />

      <footer className="border-t border-white/5/60 bg-[#262932]/40 text-center py-6 text-[8px] text-zinc-400 tracking-[0.2em] uppercase font-bold mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
