"use client";

import React, { useState, useEffect } from "react";
import { 
  Activity, Search, Fingerprint, Clock, 
  Calendar as CalendarIcon, UserCircle, RefreshCw,
  Shield, CheckCircle2, ChevronRight, XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";

interface BiometricLog {
  id: string;
  role: "Member" | "Trainer" | "Staff";
  name: string;
  biometric_id: string;
  photo: string | null;
  check_in: string | null;
  check_out: string | null;
  status: string;
  raw_log: string;
}

export default function BiometricLogsPage() {
  const [logs, setLogs] = useState<BiometricLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchLogs = async () => {
    try {
      setSyncing(true);
      const res = await fetch("http://127.0.0.1:8000/api/biometric-raw-logs/");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch biometric logs:", error);
    } finally {
      setLoading(false);
      setTimeout(() => setSyncing(false), 500); // UI visual effect
    }
  };

  useEffect(() => {
    fetchLogs();
    
    // Auto-refresh every 10 seconds to show real-time machine punches
    const interval = setInterval(() => {
      fetchLogs();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const filteredLogs = logs.filter(log => 
    log.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.biometric_id.includes(searchTerm) ||
    log.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleColor = (role: string) => {
    if (role === "Member") return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (role === "Trainer") return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-indigo-500 bg-indigo-500/10 border-indigo-500/20";
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col font-sans selection:bg-red-500/30">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <Fingerprint className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">Biometric Feed</h1>
                <p className="text-sm text-zinc-500 font-medium">Real-time synchronization with Hikvision terminal</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-red-500 transition-colors" />
              <input
                type="text"
                placeholder="Search by Name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all placeholder:text-zinc-600"
              />
            </div>
            
            <button 
              onClick={fetchLogs}
              disabled={syncing}
              className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-red-500/50 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-[0_0_15px_rgba(255,0,60,0.15)] disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin text-red-500' : 'text-zinc-400'}`} />
              <span className="hidden sm:inline uppercase tracking-wider">{syncing ? 'Syncing...' : 'Force Sync'}</span>
            </button>
          </div>
        </div>

        {/* Logs Grid */}
        <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl overflow-hidden backdrop-blur-xl">
          <div className="p-4 border-b border-zinc-800/50 flex items-center justify-between">
            <h2 className="text-zinc-300 font-semibold tracking-wider text-sm flex items-center gap-2 uppercase">
              <Activity className="w-4 h-4 text-red-500" />
              Today's Machine Punches
            </h2>
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              LIVE FEED
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-900/80 border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Role & ID</th>
                  <th className="px-6 py-4 font-semibold">Check In</th>
                  <th className="px-6 py-4 font-semibold">Check Out</th>
                  <th className="px-6 py-4 font-semibold">Raw Machine Log</th>
                  <th className="px-6 py-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                <AnimatePresence>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-red-500" />
                        <p className="text-sm font-medium tracking-wider uppercase">Loading Biometric Data...</p>
                      </td>
                    </tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                        <Fingerprint className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
                        <p className="text-sm font-medium tracking-wider uppercase">No punches recorded yet today</p>
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <motion.tr 
                        key={log.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="group hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0">
                              {log.photo ? (
                                <img src={log.photo} alt={log.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xs font-bold text-zinc-400">
                                  {log.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">
                                {log.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1.5 items-start">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getRoleColor(log.role)}`}>
                              {log.role}
                            </span>
                            <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                              <Shield className="w-3 h-3" /> {log.biometric_id}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-bold text-zinc-200">{log.check_in || "---"}</span>
                            <span className="text-[10px] text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Check In
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-bold text-zinc-400">{log.check_out || "---"}</span>
                            <span className="text-[10px] text-zinc-600 uppercase tracking-wider flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Check Out
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="max-w-[200px] truncate text-xs font-mono text-zinc-500 bg-zinc-950 px-2 py-1.5 rounded border border-zinc-800/80" title={log.raw_log}>
                            {log.raw_log || "No raw data"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800/50 border border-zinc-700/50">
                            {log.status === "Present" ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5 text-red-500" />
                            )}
                            <span className="text-xs font-bold text-zinc-300">{log.status}</span>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
