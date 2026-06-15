"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Calendar, Clock, AlertTriangle, MessageSquare, Send, CheckCircle, 
  Plus, Clipboard, ShieldAlert, Award, Briefcase, Phone, RefreshCw, Check, Settings
} from "lucide-react";
import Navbar from "@/components/Navbar";

export default function TrainerDashboard() {
  const router = useRouter();
  const [trainer, setTrainer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data states
  const [schedules, setSchedules] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [memberAttendance, setMemberAttendance] = useState<any[]>([]);
  const [queries, setQueries] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  // Form states
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [leaveSuccess, setLeaveSuccess] = useState(false);

  // Query response states
  const [selectedQuery, setSelectedQuery] = useState<any>(null);
  const [queryResponseText, setQueryResponseText] = useState("");
  const [querySubmitting, setQuerySubmitting] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Biometric Simulator states
  const [simMemberId, setSimMemberId] = useState("");
  const [simIsViolation, setSimIsViolation] = useState(false);
  const [simViolationDetails, setSimViolationDetails] = useState("");
  const [simSubmitting, setSimSubmitting] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simSuccess, setSimSuccess] = useState(false);

  // Details modal state
  const [selectedLeave, setSelectedLeave] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("mufi_user");
    if (!storedUser) {
      router.push("/");
      return;
    }
    const user = JSON.parse(storedUser);
    if (user.role !== "Trainer") {
      router.push("/dashboard");
      return;
    }
    
    // Fetch trainer's detailed profile to get specialization, balance, etc.
    fetchTrainerProfile(user.trainer_id);
  }, []);

  const fetchTrainerProfile = async (trainerId: number) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/trainers/${trainerId}/`);
      if (res.ok) {
        const data = await res.json();
        setTrainer(data);
        // Load related data
        fetchDashboardData(trainerId);
      } else {
        console.error("Failed to load trainer details");
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchDashboardData = async (trainerId: number) => {
    setLoading(true);
    try {
      // 1. Schedules
      const schedulesRes = await fetch("http://127.0.0.1:8000/api/trainer-schedules/");
      if (schedulesRes.ok) {
        const allSchedules = await schedulesRes.json();
        const trainerSchedules = allSchedules.filter((s: any) => s.trainer === trainerId);
        setSchedules(trainerSchedules);
      }

      // 2. Leaves
      const leavesRes = await fetch("http://127.0.0.1:8000/api/trainer-leaves/");
      if (leavesRes.ok) {
        const allLeaves = await leavesRes.json();
        const trainerLeaves = allLeaves.filter((l: any) => l.trainer === trainerId);
        setLeaves(trainerLeaves);
      }

      // 3. Own Attendance
      const attendanceRes = await fetch("http://127.0.0.1:8000/api/trainer-attendance/");
      if (attendanceRes.ok) {
        const allAttendance = await attendanceRes.json();
        const trainerAttendance = allAttendance.filter((a: any) => a.trainer === trainerId);
        setAttendanceLogs(trainerAttendance);
      }

      // 4. Present Members Biometric Log (all checked-in members for real-time monitoring)
      const memberAttRes = await fetch("http://127.0.0.1:8000/api/member-attendance/");
      if (memberAttRes.ok) {
        const allMemberAtt = await memberAttRes.json();
        setMemberAttendance(allMemberAtt);
      }

      // 5. Members (for biometric simulator drop-down)
      const membersRes = await fetch("http://127.0.0.1:8000/api/members/");
      if (membersRes.ok) {
        const allMembers = await membersRes.json();
        setMembers(allMembers.filter((m: any) => m.status === "Active"));
      }

      // 6. Queries assigned to this trainer, or unassigned (which trainers can resolve)
      const queriesRes = await fetch("http://127.0.0.1:8000/api/member-queries/");
      if (queriesRes.ok) {
        const allQueries = await queriesRes.json();
        const trainerQueries = allQueries.filter((q: any) => q.assigned_trainer === trainerId || !q.assigned_trainer);
        setQueries(trainerQueries);
      }

    } catch (err) {
      console.error("Error loading dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd || !leaveReason) {
      setLeaveError("Please fill out all fields.");
      return;
    }
    setLeaveSubmitting(true);
    setLeaveError(null);
    setLeaveSuccess(false);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/trainer-leaves/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trainer: trainer.id,
          leave_type: leaveType,
          start_date: leaveStart,
          end_date: leaveEnd,
          reason: leaveReason,
          status: "Pending"
        })
      });

      if (res.ok) {
        setLeaveSuccess(true);
        setLeaveStart("");
        setLeaveEnd("");
        setLeaveReason("");
        // Reload trainer profile (updates leave balance if leave was approved, though it starts pending)
        fetchTrainerProfile(trainer.id);
      } else {
        const errData = await res.json();
        setLeaveError(JSON.stringify(errData) || "Failed to submit leave request.");
      }
    } catch (err) {
      console.error(err);
      setLeaveError("Network error. Could not submit leave.");
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const handleResolveQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryResponseText.trim() || !selectedQuery) {
      setQueryError("Response cannot be empty.");
      return;
    }
    setQuerySubmitting(true);
    setQueryError(null);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/member-queries/${selectedQuery.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "Resolved",
          response: queryResponseText,
          responded_by: `${trainer.first_name} ${trainer.last_name}`,
          assigned_trainer: trainer.id // ensure assigned to this trainer
        })
      });

      if (res.ok) {
        setSelectedQuery(null);
        setQueryResponseText("");
        // Refresh dashboard data
        fetchDashboardData(trainer.id);
      } else {
        const errData = await res.json();
        setQueryError(JSON.stringify(errData) || "Failed to resolve query ticket.");
      }
    } catch (err) {
      console.error(err);
      setQueryError("Network error. Could not submit response.");
    } finally {
      setQuerySubmitting(false);
    }
  };

  // Biometric Simulator handler
  const handleSimulateCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simMemberId) {
      setSimError("Please select a member.");
      return;
    }
    setSimSubmitting(true);
    setSimError(null);
    setSimSuccess(false);

    // Get current date and time
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    const timeStr = now.toTimeString().split(" ")[0].substring(0, 8); // hh:mm:ss

    try {
      const res = await fetch("http://127.0.0.1:8000/api/member-attendance/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          member: parseInt(simMemberId),
          date: dateStr,
          check_in: timeStr,
          status: "Present",
          is_violation: simIsViolation,
          violation_details: simIsViolation ? (simViolationDetails || "Biometric check failed: Package Expired or Access Violation") : null,
          biometric_log: `Simulated biometric swipe at gate check. Scan status: ${simIsViolation ? 'REJECTED' : 'APPROVED'}.`
        })
      });

      if (res.ok) {
        setSimSuccess(true);
        setSimMemberId("");
        setSimIsViolation(false);
        setSimViolationDetails("");
        // Refresh biometric list
        const memberAttRes = await fetch("http://127.0.0.1:8000/api/member-attendance/");
        if (memberAttRes.ok) {
          const allMemberAtt = await memberAttRes.json();
          setMemberAttendance(allMemberAtt);
        }
        setTimeout(() => setSimSuccess(false), 2000);
      } else {
        const errData = await res.json();
        setSimError(errData.non_field_errors?.[0] || errData.detail || "Member already checked in for today.");
      }
    } catch (err) {
      console.error(err);
      setSimError("Network error. Simulator failed.");
    } finally {
      setSimSubmitting(false);
    }
  };

  if (loading && !trainer) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center font-serif text-white">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="tracking-widest uppercase text-xs text-zinc-400">Loading Trainer Portal...</p>
        </div>
      </div>
    );
  }

  // Calculate monthly attendance stats
  const presentDays = attendanceLogs.filter(a => a.status === "Present").length;
  const lateArrivals = attendanceLogs.filter(a => a.status === "Late Arrival").length;
  const leavesTaken = leaves.filter(l => l.status === "Approved").length;

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden pb-12">
      <Navbar />
      {/* Background neon flares */}
      <div className="absolute top-16 right-1/4 w-[450px] h-[300px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-red-600/3 rounded-full blur-[100px] pointer-events-none" />

      {/* Premium Glassmorphic Header */}
      <div className="relative border-b border-zinc-900 bg-zinc-950/40 py-8 px-4 sm:px-6 lg:px-8 z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-amber-500/5" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-red-500/10 text-red-500 text-[10px] font-bold tracking-[0.2em] px-2.5 py-1 rounded-full border border-red-500/20 uppercase">
                Trainer Portal
              </span>
              <span className="text-zinc-500 text-[10px] tracking-widest uppercase">
                ID: MUFI-TR-{trainer?.id}
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-wider text-zinc-100 uppercase mt-2">
              Welcome, {trainer?.first_name} {trainer?.last_name}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-sans flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-red-500" /> {trainer?.mobile_number}</span>
              <span className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-red-500" /> {trainer?.employment_type}</span>
              <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-red-500" /> {trainer?.specializations || "General Fitness"}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-900/50 backdrop-blur-md border border-zinc-800/80 rounded-xl p-4">
            <div className="text-center px-4 border-r border-zinc-800">
              <span className="text-[10px] text-zinc-500 tracking-wider uppercase block">Leave Balance</span>
              <span className="text-2xl font-black text-amber-500">{trainer?.leave_balance}</span>
              <span className="text-[9px] text-zinc-400 block font-sans">Days remaining</span>
            </div>
            <div className="text-center px-4">
              <span className="text-[10px] text-zinc-500 tracking-wider uppercase block">Attendance Status</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1 mt-2">
                <CheckCircle className="w-4 h-4" /> Active
              </span>
              <span className="text-[9px] text-zinc-400 block font-sans">Checked In today</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT & CENTER COLUMNS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Real-time Biometric Monitor & Violation Alerts */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                    Biometric Check-in Monitor
                  </h2>
                  <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5">
                    Real-time member visit logger & access control
                  </p>
                </div>
                <button 
                  onClick={() => fetchDashboardData(trainer.id)}
                  className="p-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900/30 hover:bg-zinc-900 transition-colors text-zinc-400 hover:text-zinc-200"
                  title="Refresh logs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* VIOLATIONS ALERTS BOARD */}
              <div className="mb-6 space-y-2">
                {memberAttendance.filter(a => a.is_violation).slice(0, 3).map((v, idx) => (
                  <motion.div
                    key={v.id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3 bg-red-950/20 border border-red-500/40 rounded-xl p-3 shadow-[0_0_15px_rgba(239,68,68,0.1)] relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 h-full w-1 bg-red-500 animate-pulse" />
                    <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-bounce" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Access Violation Alert!</span>
                        <span className="text-[9px] text-zinc-500">{v.check_in}</span>
                      </div>
                      <p className="text-xs text-zinc-200 font-sans mt-0.5">
                        Member <span className="font-bold text-white">{v.member_name}</span> ({v.member_code}) triggered a biometric exception.
                      </p>
                      <p className="text-[10px] text-red-400/90 font-mono mt-1 uppercase tracking-wider">
                        Reason: {v.violation_details}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {memberAttendance.filter(a => a.is_violation).length === 0 && (
                  <div className="border border-dashed border-zinc-800 rounded-xl p-4 text-center text-xs text-zinc-600 uppercase tracking-widest">
                    No active access violations logged today
                  </div>
                )}
              </div>

              {/* LIST OF RECENT CHECK-INS */}
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">Recent Gate Logs</h3>
              <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {memberAttendance.map((log, idx) => (
                  <div 
                    key={log.id || idx}
                    className={`flex items-center justify-between p-3 rounded-lg border text-xs font-sans transition-all duration-300 ${
                      log.is_violation 
                        ? "bg-red-950/10 border-red-900/40 text-red-300"
                        : "bg-zinc-950/80 border-zinc-900 hover:border-zinc-800 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${log.is_violation ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
                      <div>
                        <span className="font-bold text-zinc-100 font-serif block">{log.member_name}</span>
                        <span className="text-[10px] text-zinc-500">{log.member_code}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-zinc-400">{log.check_in}</span>
                      <span className="text-[10px] text-zinc-500 block uppercase tracking-wider">{log.date}</span>
                    </div>
                  </div>
                ))}
                {memberAttendance.length === 0 && (
                  <p className="text-center py-6 text-zinc-600 text-xs uppercase tracking-wider">No check-ins recorded today.</p>
                )}
              </div>
            </div>

            {/* MEMBER QUERY RESOLVER PANEL */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-amber-500 to-transparent" />
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Member Query Resolver
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  Respond to diet, schedule, and attendance service tickets
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Tickets list */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Query Tickets</h3>
                  <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {queries.map((q, idx) => {
                      const isSelected = selectedQuery?.id === q.id;
                      return (
                        <div
                          key={q.id || idx}
                          onClick={() => {
                            setSelectedQuery(q);
                            setQueryResponseText(q.response || "");
                            setQueryError(null);
                          }}
                          className={`p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
                            isSelected
                              ? "bg-amber-500/10 border-amber-500"
                              : q.status === "Resolved"
                              ? "bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800 text-zinc-500"
                              : "bg-zinc-950/80 border-zinc-900 hover:border-zinc-800"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase font-sans tracking-wide">
                              {q.query_type}
                            </span>
                            <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              q.status === "Resolved"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse"
                            }`}>
                              {q.status}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200 mt-1">{q.subject}</h4>
                          <p className="text-[10px] text-zinc-500 mt-1">From: {q.member_name} ({q.member_code})</p>
                        </div>
                      );
                    })}
                    {queries.length === 0 && (
                      <p className="text-center py-6 text-zinc-600 text-xs uppercase tracking-wider">No query tickets assigned.</p>
                    )}
                  </div>
                </div>

                {/* Resolve Form */}
                <div className="bg-zinc-950/50 rounded-xl border border-zinc-900 p-4">
                  {selectedQuery ? (
                    <form onSubmit={handleResolveQuery} className="space-y-4">
                      <div>
                        <span className="text-[9px] text-amber-500 uppercase tracking-widest font-bold font-sans">
                          Active Ticket Resolver
                        </span>
                        <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-wider mt-1">
                          {selectedQuery.subject}
                        </h4>
                        <p className="text-[11px] text-zinc-400 mt-1 font-sans italic">
                          "{selectedQuery.message}"
                        </p>
                        <p className="text-[9px] text-zinc-500 mt-1 uppercase">
                          Raised by: {selectedQuery.member_name}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-zinc-400 uppercase tracking-[0.2em] font-medium block">
                          Response Message
                        </label>
                        <textarea
                          required
                          rows={4}
                          value={queryResponseText}
                          onChange={(e) => setQueryResponseText(e.target.value)}
                          disabled={selectedQuery.status === "Resolved" && queryResponseText === selectedQuery.response}
                          placeholder="Type response text here to resolve the ticket..."
                          className="w-full bg-zinc-900 border border-zinc-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300 font-sans"
                        />
                      </div>

                      {queryError && (
                        <div className="text-[10px] text-red-500 uppercase font-bold font-mono">
                          Error: {queryError}
                        </div>
                      )}

                      {selectedQuery.status !== "Resolved" ? (
                        <button
                          type="submit"
                          disabled={querySubmitting}
                          className="w-full bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white rounded-lg py-2.5 px-4 font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {querySubmitting ? "RESOLVING..." : "SUBMIT RESPONSE"}
                        </button>
                      ) : (
                        <div className="text-center text-xs text-emerald-400 font-bold border border-emerald-500/20 bg-emerald-500/5 py-2 rounded-lg flex items-center justify-center gap-1.5">
                          <Check className="w-4 h-4" /> RESOLVED TICKET
                        </div>
                      )}
                    </form>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-zinc-600 py-12">
                      <MessageSquare className="w-8 h-8 text-zinc-800 mb-2" />
                      <p className="text-xs uppercase tracking-wider">Select a query ticket from the left panel to resolve</p>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* OWN ATTENDANCE HISTORY LOG */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Own Attendance Summary
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  Personal working hours & shift check-in records
                </p>
              </div>

              {/* stats summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-3.5 text-center">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest block">Present Days</span>
                  <span className="text-xl font-black text-emerald-400">{presentDays}</span>
                </div>
                <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-3.5 text-center">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest block">Late Arrivals</span>
                  <span className="text-xl font-black text-red-500">{lateArrivals}</span>
                </div>
                <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-3.5 text-center">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest block">Leaves Approved</span>
                  <span className="text-xl font-black text-amber-500">{leavesTaken}</span>
                </div>
              </div>

              <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {attendanceLogs.map((log, idx) => (
                  <div
                    key={log.id || idx}
                    className="flex justify-between items-center p-3 rounded-lg border border-zinc-900 bg-zinc-950/30 text-xs font-sans"
                  >
                    <div>
                      <span className="font-bold text-zinc-200 font-serif block">{log.date}</span>
                      <span className="text-[10px] text-zinc-500 block">Shift Check: {log.check_in || "N/A"} - {log.check_out || "N/A"}</span>
                    </div>
                    <div className="text-right">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        log.status === "Present"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : log.status === "Late Arrival"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : "bg-zinc-500/10 text-zinc-400 border border-zinc-800"
                      }`}>
                        {log.status}
                      </span>
                      {log.working_hours && (
                        <span className="text-[10px] text-zinc-400 block font-mono mt-1">{log.working_hours} Hrs</span>
                      )}
                    </div>
                  </div>
                ))}
                {attendanceLogs.length === 0 && (
                  <p className="text-center py-6 text-zinc-600 text-xs uppercase tracking-wider">No attendance logs available.</p>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-8 relative z-10">
            
            {/* TRAINER MODULES QUICK ACCESS */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-red-500" />
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Quick Actions
                </h2>
              </div>
              <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                Access assigned modules
              </p>

              <div className="space-y-3">
                <button onClick={() => router.push("/members")} className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-bold uppercase block tracking-wider">Member Management</span>
                  </div>
                </button>
                <button onClick={() => router.push("/roles")} className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-bold uppercase block tracking-wider">Module Management</span>
                  </div>
                </button>
                <button onClick={() => router.push("/diet-master")} className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-bold uppercase block tracking-wider">Diet Management</span>
                  </div>
                </button>
                <button onClick={() => router.push("/attendance")} className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-bold uppercase block tracking-wider">Attendance Module</span>
                  </div>
                </button>
                <button onClick={() => router.push("/workouts/plans")} className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-bold uppercase block tracking-wider">Workout Module</span>
                  </div>
                </button>
              </div>
            </div>
            
            {/* WORK SCHEDULE */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Trainer Schedule
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  Current assigned shifts & branch locations
                </p>
              </div>

              <div className="space-y-3">
                {schedules.map((s, idx) => (
                  <div 
                    key={s.id || idx}
                    className="p-4 rounded-xl border border-zinc-900 bg-zinc-950/60 font-sans space-y-2 relative"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-red-500 font-serif">
                        {s.shift_name}
                      </h3>
                      <span className="text-[9px] bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full px-2 py-0.5 uppercase">
                        {s.schedule_type}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-300 space-y-1">
                      <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-zinc-500" /> {s.batch_or_class}</p>
                      <p className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-zinc-500" /> {s.start_date} to {s.end_date}</p>
                      <p className="flex items-center gap-1.5 font-bold"><User className="w-3.5 h-3.5 text-zinc-500" /> Branch: {s.branch}</p>
                    </div>
                    {s.notes && (
                      <p className="text-[10px] text-zinc-500 border-t border-zinc-900 pt-1.5 mt-1">
                        Note: {s.notes}
                      </p>
                    )}
                  </div>
                ))}
                {schedules.length === 0 && (
                  <p className="text-center py-6 text-zinc-600 text-xs uppercase tracking-wider">No schedules assigned.</p>
                )}
              </div>
            </div>

            {/* LEAVE MANAGEMENT */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-amber-500 to-transparent" />
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Leave Planner
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  Request leave of absence and check status
                </p>
              </div>

              {/* Submit leave request form */}
              <form onSubmit={handleApplyLeave} className="space-y-3.5 border-b border-zinc-900 pb-5 mb-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                      Leave Type
                    </label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2.5 px-3 text-zinc-300 outline-none focus:border-amber-500"
                    >
                      <option value="Casual Leave">Casual Leave</option>
                      <option value="Sick Leave">Sick Leave</option>
                      <option value="Earned Leave">Earned Leave</option>
                      <option value="Maternity/Paternity Leave">Maternity/Paternity Leave</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2 px-3 text-zinc-300 outline-none focus:border-amber-500 font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveEnd}
                    onChange={(e) => setLeaveEnd(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2 px-3 text-zinc-300 outline-none focus:border-amber-500 font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Reason
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Enter reason details..."
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg p-2.5 text-zinc-300 outline-none focus:border-amber-500 font-sans resize-none"
                  />
                </div>

                {leaveError && (
                  <p className="text-[10px] text-red-500 uppercase font-mono font-bold">Error: {leaveError}</p>
                )}

                {leaveSuccess && (
                  <p className="text-[10px] text-emerald-400 uppercase font-mono font-bold">Leave request submitted!</p>
                )}

                <button
                  type="submit"
                  disabled={leaveSubmitting}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 active:bg-zinc-950 text-amber-500 hover:text-amber-400 rounded-lg py-2.5 font-bold text-xs uppercase tracking-[0.25em] transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {leaveSubmitting ? "SUBMITTING..." : "APPLY FOR LEAVE"}
                </button>
              </form>

              {/* Leaves Requests List */}
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">Previous Request Logs</h3>
              <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {leaves.map((l, idx) => (
                  <div
                    key={l.id || idx}
                    onClick={() => setSelectedLeave(l)}
                    className="flex justify-between items-center p-3 rounded-lg border border-zinc-900 bg-zinc-950/40 text-xs font-sans cursor-pointer hover:border-zinc-800"
                  >
                    <div>
                      <span className="font-bold text-zinc-200 font-serif block">{l.leave_type}</span>
                      <span className="text-[10px] text-zinc-500 block">{l.start_date} to {l.end_date}</span>
                    </div>
                    <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      l.status === "Approved"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : l.status === "Rejected"
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    }`}>
                      {l.status}
                    </span>
                  </div>
                ))}
                {leaves.length === 0 && (
                  <p className="text-center py-4 text-zinc-600 text-xs uppercase tracking-wider">No leave requests found.</p>
                )}
              </div>
            </div>

            {/* BIOMETRIC SIMULATOR ACTION CARD */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden bg-gradient-to-b from-zinc-950/50 to-black">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-600 via-amber-600 to-transparent" />
              <div className="flex items-center gap-2 mb-1">
                <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Biometric Simulator
                </h2>
              </div>
              <p className="text-[10px] text-zinc-500 tracking-wider uppercase mb-4">
                Simulate gate check-in & verify alert boards
              </p>

              <form onSubmit={handleSimulateCheckIn} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Select Member
                  </label>
                  <select
                    required
                    value={simMemberId}
                    onChange={(e) => setSimMemberId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2.5 px-3 text-zinc-300 outline-none focus:border-red-600"
                  >
                    <option value="">-- Choose Member --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.first_name} {m.last_name} ({m.member_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3 py-1">
                  <input
                    type="checkbox"
                    id="simIsViolation"
                    checked={simIsViolation}
                    onChange={(e) => setSimIsViolation(e.target.checked)}
                    className="w-4 h-4 accent-red-600 cursor-pointer rounded border-zinc-800 bg-zinc-900"
                  />
                  <label htmlFor="simIsViolation" className="text-xs text-zinc-300 cursor-pointer select-none font-bold uppercase tracking-wider">
                    Simulate Access Violation
                  </label>
                </div>

                {simIsViolation && (
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-red-500 uppercase tracking-widest font-bold block">
                      Violation Details / Code
                    </label>
                    <input
                      type="text"
                      required={simIsViolation}
                      value={simViolationDetails}
                      onChange={(e) => setSimViolationDetails(e.target.value)}
                      placeholder="e.g. Package Expired, Inactive membership..."
                      className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2 px-3 text-zinc-300 outline-none focus:border-red-600 font-sans"
                    />
                  </div>
                )}

                {simError && (
                  <p className="text-[10px] text-red-500 font-mono font-bold uppercase">Simulator Error: {simError}</p>
                )}

                {simSuccess && (
                  <p className="text-[10px] text-emerald-400 font-mono font-bold uppercase">Biometric Swipe Transmitted!</p>
                )}

                <button
                  type="submit"
                  disabled={simSubmitting || simSuccess}
                  className="w-full bg-red-950/20 hover:bg-red-950/40 border border-red-950 hover:border-red-900 text-red-500 hover:text-red-400 rounded-lg py-2.5 font-bold text-xs uppercase tracking-[0.25em] transition-all flex items-center justify-center gap-1.5"
                >
                  <Clipboard className="w-4 h-4" />
                  {simSubmitting ? "TRANSMITTING SCAN..." : "TRIGGER GATE SWIPE"}
                </button>
              </form>
            </div>

          </div>

        </div>
      </div>

      {/* LEAVE DETAILS MODAL */}
      <AnimatePresence>
        {selectedLeave && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glassmorphism w-full max-w-[420px] rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-amber-500" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-amber-500 mb-2">Leave Request Details</h3>
              
              <div className="space-y-3 font-sans text-xs text-zinc-300 py-3">
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Leave Type</span> {selectedLeave.leave_type}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Duration</span> {selectedLeave.start_date} to {selectedLeave.end_date}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Reason Statement</span> "{selectedLeave.reason}"</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Application Status</span> 
                  <span className={`inline-block font-bold uppercase px-2 py-0.5 rounded-full ml-1 text-[9px] ${
                    selectedLeave.status === "Approved"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : selectedLeave.status === "Rejected"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                  }`}>
                    {selectedLeave.status}
                  </span>
                </p>
              </div>

              <button
                onClick={() => setSelectedLeave(null)}
                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg py-2 mt-4 font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                Close View
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
