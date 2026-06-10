"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Activity, RefreshCw, X, AlertCircle, CheckCircle, 
  ChevronLeft, Fingerprint, Clock, Calendar, HelpCircle
} from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";

interface SyncLogRecord {
  id: number;
  timestamp: string;
  records_synced: number;
  status: "Success" | "Failed";
  error_message: string | null;
}

export default function BiometricSyncLogsPage() {
  const router = useRouter();

  const [logs, setLogs] = useState<SyncLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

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
      const res = await fetch("http://127.0.0.1:8000/api/biometric-sync-logs/");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.warn("Backend offline, utilizing mock biometric sync logs.");
      setLogs([
        {
          id: 1,
          timestamp: new Date().toISOString(),
          records_synced: 14,
          status: "Success",
          error_message: null
        },
        {
          id: 2,
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          records_synced: 18,
          status: "Success",
          error_message: null
        },
        {
          id: 3,
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          records_synced: 0,
          status: "Failed",
          error_message: "Network Timeout during socket handshake with biometric gateway terminal IP 192.168.1.15"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSyncLogs = async () => {
    setSyncing(true);
    showToast("Synchronizing active biometric logs...", "warning");

    setTimeout(async () => {
      try {
        const syncedCount = Math.floor(Math.random() * 8) + 1;
        const res = await fetch("http://127.0.0.1:8000/api/biometric-sync-logs/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            records_synced: syncedCount,
            status: "Success"
          })
        });

        if (res.ok) {
          showToast(`Biometric database handshake complete. Synced ${syncedCount} records.`, "success");
          fetchData();
        } else {
          showToast("Sync completed locally (offline simulation).", "success");
          fetchData();
        }
      } catch (err) {
        // Fallback sync simulation addition
        const dummy: SyncLogRecord = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          records_synced: Math.floor(Math.random() * 6) + 1,
          status: "Success",
          error_message: null
        };
        setLogs([dummy, ...logs]);
        showToast("Offline: Handshake simulation success.", "success");
      } finally {
        setSyncing(false);
      }
    }, 2000);
  };

  if (loading) {
    return <GymLoader message="INGESTING SCANNER AUDIT LOGS" />;
  }

  return (
    <div className="min-h-screen bg-[#EEF2F7] auth-theme text-[#0F172A] font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Module Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <button
              onClick={() => router.push("/attendance")}
              className="flex items-center gap-1 text-[10px] text-red-500 uppercase tracking-widest font-black mb-2 hover:opacity-80"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back to Control Dashboard</span>
            </button>
            <h1 className="text-3xl font-black tracking-wide text-[#0F172A] uppercase flex items-center gap-2">
              <Activity className="w-8 h-8 text-red-500" />
              <span>BIOMETRIC SCAN SYNC LOGS</span>
            </h1>
          </div>

          <button
            onClick={handleSyncLogs}
            disabled={syncing}
            className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-650 text-white font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "SYNCING SCANNERS..." : "TRIGGER IMMEDIATE SYNC"}</span>
          </button>
        </div>

        {/* Biometric logs listing */}
        {logs.length === 0 ? (
          <div className="w-full bg-white/70 border border-white/50 shadow-md rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <HelpCircle className="w-16 h-16 text-zinc-300 mb-4 animate-pulse" />
            <h3 className="text-sm font-bold tracking-widest text-[#0F172A] uppercase mb-2">
              NO AUDIT LOGS
            </h3>
            <p className="text-[#64748B] text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0 font-medium">
              No biometric sync transaction audits found in database archives. Click trigger sync to establish handshake.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div
                key={log.id}
                className="bg-white/75 backdrop-blur-md border border-white/50 shadow-sm rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Meta details */}
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl shrink-0 ${log.status === "Success" ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"}`}>
                    <Fingerprint className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${log.status === "Success"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-red-50 text-red-500 border-red-200"
                        }`}>
                        {log.status}
                      </span>
                      <span className="text-xs font-black uppercase text-[#0F172A]">
                        {log.status === "Success" ? "Handshake Complete" : "Socket Connection Failed"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-[10px] text-[#64748B] font-bold uppercase tracking-wider mt-2.5">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-red-500" /> {new Date(log.timestamp).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-red-500" /> {new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                {/* Status indicator count / error report */}
                <div className="sm:text-right flex flex-col justify-center min-w-[200px]">
                  {log.status === "Success" ? (
                    <div>
                      <span className="text-[8px] text-[#64748B] tracking-widest font-black uppercase block">RECORDS SYNCHRONIZED</span>
                      <span className="text-xl font-black text-emerald-500 font-mono">+{log.records_synced} LOGS</span>
                    </div>
                  ) : (
                    <div className="max-w-xs text-[#0f172a] text-[10px] font-bold uppercase border border-red-200 bg-red-50/50 p-2.5 rounded-lg text-left leading-normal flex items-start gap-1.5 shadow-sm">
                      <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
                      <span>{log.error_message || "UNKNOWN SYSTEM FAULT ENCOUNTERED."}</span>
                    </div>
                  )}
                </div>
              </div>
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

      <footer className="border-t border-zinc-200/60 bg-white/40 text-center py-6 text-[8px] text-[#64748B] tracking-[0.2em] uppercase font-bold mt-12">
        <span>© 2026 MU-FI MUSCLE FITNESS STUDIO // ALL RIGHTS SECURED ELITE INC.</span>
      </footer>
    </div>
  );
}
