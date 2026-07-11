"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Clock, Calendar, CheckCircle, 
  Trash2, X, AlertCircle, Fingerprint, ChevronLeft, ChevronRight, User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";

interface MemberAttendanceRecord {
  id: number;
  member: number;
  member_name: string;
  member_code: string;
  date: string;
  check_in: string;
  check_out: string | null;
  status: string;
  biometric_log: string | null;
  is_violation: boolean;
  violation_details: string | null;
}

interface Member {
  id: number;
  member_code: string;
  biometric_id?: string | null;
  first_name: string;
  last_name: string;
  mobile_number: string;
  profile_picture?: string | null;
  status: string;
}

export default function MemberAttendancePage() {
  const router = useRouter();

  const [records, setRecords] = useState<MemberAttendanceRecord[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [attendanceDate, setAttendanceDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Drawer / Modal states
  const [drawerMode, setDrawerMode] = useState<null | "checkin" | "correction">(null);
  const [selectedRecord, setSelectedRecord] = useState<MemberAttendanceRecord | null>(null);

  // Manual Checkin fields
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");
  const [checkInDate, setCheckInDate] = useState("");

  // Correction fields
  const [corrCheckIn, setCorrCheckIn] = useState("");
  const [corrCheckOut, setCorrCheckOut] = useState("");
  const [corrReason, setCorrReason] = useState("");

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchData = async () => {
    try {
      // 1. Fetch members list
      const memRes = await fetch("http://127.0.0.1:8000/api/members/");
      if (memRes.ok) {
        const memData = await memRes.json();
        setMembers(memData.filter((m: any) => m.status === "Active"));
      }

      // 2. Fetch daily member attendances
      const attRes = await fetch("http://127.0.0.1:8000/api/member-attendance/");
      if (attRes.ok) {
        const attData = await attRes.json();
        setRecords(attData);
      }
    } catch (e) {
      console.warn("Backend offline, utilizing mock member attendance data.");
      // Populating fallback data
      setMembers([
        { id: 1, member_code: "MUFI-MEM-0001", first_name: "Bruce", last_name: "Wayne", mobile_number: "9876543210", profile_picture: null, status: "Active" },
        { id: 2, member_code: "MUFI-MEM-0002", first_name: "Diana", last_name: "Prince", mobile_number: "9876543211", profile_picture: null, status: "Active" },
        { id: 3, member_code: "MUFI-MEM-0003", first_name: "Clark", last_name: "Kent", mobile_number: "9876543212", profile_picture: null, status: "Active" }
      ]);
      setRecords([
        {
          id: 1,
          member: 1,
          member_name: "Bruce Wayne",
          member_code: "MUFI-MEM-0001",
          date: new Date().toISOString().split('T')[0],
          check_in: "07:15:00",
          check_out: "09:00:00",
          status: "Present",
          biometric_log: "Fingerprint Scanner Front Desk",
          is_violation: false,
          violation_details: null
        },
        {
          id: 2,
          member: 2,
          member_name: "Diana Prince",
          member_code: "MUFI-MEM-0002",
          date: new Date().toISOString().split('T')[0],
          check_in: "08:30:00",
          check_out: null,
          status: "Present",
          biometric_log: "RFID Card Sensor Gate B",
          is_violation: false,
          violation_details: null
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleDirectCheckIn = async (memberId: number) => {
    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0].slice(0, 8); // "HH:MM:SS"
    const payload = {
      member: memberId,
      date: attendanceDate,
      check_in: currentTime,
      check_out: null,
      status: "Present",
      biometric_log: "Manual Log Override"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/member-attendance/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Athlete checked in successfully!", "success");
        fetchData();
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to check in.", "error");
      }
    } catch (err) {
      // Offline fallback
      const m = members.find(x => x.id === memberId);
      const dummy: MemberAttendanceRecord = {
        id: Date.now(),
        member: memberId,
        member_name: m ? `${m.first_name} ${m.last_name}` : "Unknown Athlete",
        member_code: m ? m.member_code : "MUFI-MEM-XXXX",
        date: attendanceDate,
        check_in: currentTime,
        check_out: null,
        status: "Present",
        biometric_log: "Manual Log Override (Offline)",
        is_violation: false,
        violation_details: null
      };
      setRecords([dummy, ...records]);
      showToast("Offline Simulation: Checked in locally.", "success");
    }
  };

  const handleDirectCheckOut = async (recordId: number, memberId: number, checkInTime: string) => {
    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0].slice(0, 8); // "HH:MM:SS"
    const payload = {
      member: memberId,
      date: attendanceDate,
      check_in: checkInTime,
      check_out: currentTime,
      status: "Present",
      biometric_log: "Manual Log Override"
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/member-attendance/${recordId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Athlete checked out successfully!", "success");
        fetchData();
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to check out.", "error");
      }
    } catch (err) {
      // Offline fallback
      setRecords(records.map(r => r.id === recordId ? { ...r, check_out: currentTime } : r));
      showToast("Offline Simulation: Checked out locally.", "success");
    }
  };

  const handleOpenCheckIn = () => {
    setSelectedMemberId(members.length > 0 ? members[0].id.toString() : "");
    const now = new Date();
    setCheckInTime(now.toTimeString().split(' ')[0].slice(0, 5));
    setCheckOutTime("");
    setCheckInDate(now.toISOString().split('T')[0]);
    setDrawerMode("checkin");
  };

  const handleOpenCorrection = (record: MemberAttendanceRecord) => {
    setSelectedRecord(record);
    setCorrCheckIn(record.check_in.slice(0, 5));
    setCorrCheckOut(record.check_out ? record.check_out.slice(0, 5) : "");
    setCorrReason("");
    setDrawerMode("correction");
  };

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId) return;

    const payload = {
      member: parseInt(selectedMemberId),
      date: checkInDate,
      check_in: checkInTime + ":00",
      check_out: checkOutTime ? checkOutTime + ":00" : null,
      status: "Present",
      biometric_log: "Manual Log Override"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/member-attendance/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Member check-in attendance logged successfully!", "success");
        fetchData();
        setDrawerMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to submit check-in.", "error");
      }
    } catch (err) {
      // Offline fallback
      const m = members.find(x => x.id === parseInt(selectedMemberId));
      const dummy: MemberAttendanceRecord = {
        id: Date.now(),
        member: parseInt(selectedMemberId),
        member_name: m ? `${m.first_name} ${m.last_name}` : "Unknown Athlete",
        member_code: m ? m.member_code : "MUFI-MEM-XXXX",
        date: checkInDate,
        check_in: checkInTime + ":00",
        check_out: checkOutTime ? checkOutTime + ":00" : null,
        status: "Present",
        biometric_log: "Manual Log Override (Offline)",
        is_violation: false,
        violation_details: null
      };
      setRecords([dummy, ...records]);
      showToast("Offline Simulation: Checked in locally.", "success");
      setDrawerMode(null);
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;

    // Storing manual correction request inside corrections queue model
    const payload = {
      attendance_type: "Member",
      record_id: selectedRecord.id,
      entity_id: selectedRecord.member,
      date: selectedRecord.date,
      check_in: corrCheckIn + ":00",
      check_out: corrCheckOut ? corrCheckOut + ":00" : null,
      reason: corrReason,
      status: "Pending",
      created_by: "Admin"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/attendance-corrections/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Manual correction request submitted to Admin queue!", "success");
        setDrawerMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to submit correction.", "error");
      }
    } catch (err) {
      showToast("Offline: Logged correction in mock approval queue.", "success");
      setDrawerMode(null);
    }
  };

  const handleDeleteRecord = async (id: number) => {
    if (!confirm("Are you sure you want to delete this check-in record?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/member-attendance/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Record purged.", "success");
        fetchData();
      }
    } catch (e) {
      setRecords(records.filter(r => r.id !== id));
      showToast("Offline: Removed from local layout.", "success");
    }
  };

  // Filter active members list based on query (name or mobile number/phone)
  const filteredMembers = members.filter(m => {
    const query = searchQuery.toLowerCase();
    const fullName = `${m.first_name} ${m.last_name}`.toLowerCase();
    const phone = m.mobile_number ? m.mobile_number.toLowerCase() : "";
    const code = m.member_code ? m.member_code.toLowerCase() : "";
    return fullName.includes(query) || phone.includes(query) || code.includes(query);
  });

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage) || 1;
  const currentMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return <GymLoader message="SYNCING ATHLETE ATTENDANCE" />;
  }

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme text-white font-sans flex flex-col relative overflow-x-hidden admin-theme-bg text-white">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Module Title Section */}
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
              <Fingerprint className="w-8 h-8 text-[#38bdf8]" />
              <span>MEMBER DAILY ATTENDANCE</span>
            </h1>
          </div>

          <button
            onClick={handleOpenCheckIn}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>MANUAL ATHLETE PUNCH</span>
          </button>
        </div>

        {/* Search and Date controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
          <div className="w-full max-w-md relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, phone, code..."
              className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 pl-11 pr-4 text-xs text-white placeholder-zinc-400 outline-none transition-all duration-200"
            />
          </div>
          
          <div className="flex items-center gap-2 bg-[#262932]/70 border border-white/5 rounded-xl px-3 py-1.5 shadow-sm">
            <span className="text-[9px] text-zinc-400 tracking-widest font-black uppercase whitespace-nowrap pl-0.5">Shift Date</span>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => {
                setAttendanceDate(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-white font-bold outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Member Grid List Container */}
        {filteredMembers.length === 0 ? (
          <div className="w-full bg-[#262932]/70 border border-white/50 shadow-md rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <Fingerprint className="w-16 h-16 text-zinc-300 mb-4 animate-pulse" />
            <h3 className="text-sm font-bold tracking-widest text-white uppercase mb-2">
              NO ACTIVE ATHLETES FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0 font-medium">
              No active gym members found matching the search filters.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-full overflow-x-auto rounded-xl border border-white/5 bg-[#262932]/70 shadow-md">
              <table className="w-full border-collapse text-left min-w-[850px] text-xs">
                <thead>
                  <tr className="border-b border-white/5 bg-[#1f2229] text-zinc-400 uppercase tracking-widest text-[9px] font-black select-none">
                    <th className="py-4 px-6">ATHLETE ID</th>
                    <th className="py-4 px-6">BIO ID</th>
                    <th className="py-4 px-6 w-[80px] text-center">PROFILE</th>
                    <th className="py-4 px-6">FULL NAME</th>
                    <th className="py-4 px-6">PHONE</th>
                    <th className="py-4 px-6">CHECK-IN</th>
                    <th className="py-4 px-6">CHECK-OUT</th>
                    <th className="py-4 px-6">STATUS / ACTION</th>
                    <th className="py-4 px-6 text-center pr-8">OPERATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-white">
                  {currentMembers.map((m) => {
                    const r = records.find(x => x.member === m.id && x.date === attendanceDate);
                    const isCheckedIn = !!r;
                    const isCheckedOut = !!(r && r.check_out);

                    return (
                      <tr key={m.id} className="hover:bg-[#38bdf8]/5 transition-colors duration-150">
                        <td className="py-4.5 px-6 font-mono font-bold text-[#38bdf8] tracking-wider">
                          {m.member_code}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold text-zinc-400 tracking-wider">
                          {m.biometric_id || "—"}
                        </td>
                        <td className="py-4.5 px-6">
                          <div className="flex justify-center">
                            <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                              <div className="w-12 h-12 rounded-full overflow-hidden border border-white/5 bg-[#262932] flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                                {m.profile_picture ? (
                                  <img src={m.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-[11px] font-black text-white shadow-md shadow-[#38bdf8]/10 uppercase">
                                    {m.first_name[0]}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4.5 px-6 font-semibold uppercase">
                          {m.first_name} {m.last_name}
                        </td>
                        <td className="py-4.5 px-6 font-mono text-zinc-400">
                          {m.mobile_number || "—"}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold text-white">
                          {isCheckedIn ? r.check_in : "—"}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold">
                          {isCheckedOut ? (
                            r.check_out
                          ) : isCheckedIn ? (
                            <span className="text-[10px] text-[#0ea5e9] font-bold uppercase animate-pulse">TRAINING</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-4.5 px-6">
                          {!isCheckedIn ? (
                            <button
                              onClick={() => handleDirectCheckIn(m.id)}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg px-4 py-2 transition-all duration-200 cursor-pointer shadow-sm"
                            >
                              Check In
                            </button>
                          ) : !isCheckedOut ? (
                            <button
                              onClick={() => handleDirectCheckOut(r.id, m.id, r.check_in)}
                              className="bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-[10px] uppercase tracking-wider rounded-lg px-4 py-2 transition-all duration-200 cursor-pointer shadow-sm animate-pulse"
                            >
                              Check Out
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase bg-emerald-50 border border-emerald-200 text-emerald-600">
                              Completed
                            </span>
                          )}
                        </td>
                        <td className="py-4.5 px-6 text-center pr-6 space-x-1.5 flex items-center justify-center min-h-[50px]">
                          {isCheckedIn ? (
                            <>
                              <button
                                onClick={() => handleOpenCorrection(r)}
                                className="flex items-center justify-center gap-1.5 bg-[#38bdf8]/10 border border-[#38bdf8]/20 text-[#0ea5e9] hover:bg-[#38bdf8] hover:text-white font-extrabold text-[9px] uppercase tracking-widest rounded px-3 py-2 transition-all duration-300 cursor-pointer shadow-sm shadow-amber-500/5"
                                title="EDIT / CORRECTION REQUEST"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>CORRECT</span>
                              </button>

                              <button
                                onClick={() => handleDeleteRecord(r.id)}
                                className="p-2 border border-white/5 hover:border-[#38bdf8]/50 bg-[#262932] rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer shadow-sm"
                                title="DELETE LOG"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-zinc-400 italic uppercase font-bold">No punches</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#262932]/70 backdrop-blur-md border border-white/50 shadow-md rounded-2xl p-4.5 text-white">
              <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
                SHOWING {(currentPage - 1) * itemsPerPage + 1} TO {Math.min(currentPage * itemsPerPage, filteredMembers.length)} OF {filteredMembers.length} ACTIVE MEMBERS LISTED
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-2 rounded-xl border border-white/5 bg-[#262932] hover:bg-[#1f2229] disabled:opacity-40 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${currentPage === page
                      ? "bg-[#38bdf8] border-none text-white shadow-md shadow-[#38bdf8]/20"
                      : "border border-white/5 bg-[#262932] hover:bg-[#1f2229] text-zinc-750"
                      }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-2 rounded-xl border border-white/5 bg-[#262932] hover:bg-[#1f2229] disabled:opacity-40 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Unified Sliding Panel Drawer */}
      <AnimatePresence>
        {drawerMode && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerMode(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[450px] h-full bg-[#262932] text-white border-l border-white/5 relative z-10 flex flex-col shadow-2xl"
            >
              {/* Header strip */}
              <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-[#1f2229]/50">
                <div>
                  <span className="text-[8px] text-[#38bdf8] tracking-[0.25em] font-black block uppercase mb-1">
                    {drawerMode === "checkin" ? "MANUAL ADDITION" : "CORRECTIONS QUEUE REQUEST"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {drawerMode === "checkin" ? "ATHLETE CHECK-IN" : "REQUEST TIME CORRECTION"}
                  </h3>
                </div>

                <button
                  onClick={() => setDrawerMode(null)}
                  className="text-zinc-400 hover:text-zinc-650 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Scrollable Container */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
                
                {/* 1. Manual check-in form */}
                {drawerMode === "checkin" && (
                  <form onSubmit={handleCheckInSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">SELECT ACTIVE ATHLETE</label>
                      <select
                        value={selectedMemberId}
                        onChange={(e) => setSelectedMemberId(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-bold cursor-pointer focus:border-[#38bdf8]"
                      >
                        {members.length === 0 ? (
                          <option value="">NO ACTIVE MEMBERS</option>
                        ) : (
                          members.map(m => (
                            <option key={m.id} value={m.id.toString()}>
                              {m.first_name.toUpperCase()} {m.last_name.toUpperCase()} ({m.member_code})
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CHECK-IN DATE</label>
                      <input
                        type="date"
                        required
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CHECK-IN TIME</label>
                        <input
                          type="time"
                          required
                          value={checkInTime}
                          onChange={(e) => setCheckInTime(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CHECK-OUT TIME (OPTIONAL)</label>
                        <input
                          type="time"
                          value={checkOutTime}
                          onChange={(e) => setCheckOutTime(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={members.length === 0}
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
                    >
                      PUNCH CHECK-IN RECORD
                    </button>
                  </form>
                )}

                {/* 2. Request Correction Form */}
                {drawerMode === "correction" && selectedRecord && (
                  <form onSubmit={handleCorrectionSubmit} className="space-y-4">
                    <div className="bg-[#1f2229] border border-white/5 rounded-xl p-4 flex justify-between items-center mb-4">
                      <div>
                        <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest">ATHLETE DETAILS</span>
                        <span className="text-xs text-white font-black block uppercase mt-0.5">
                          {selectedRecord.member_name}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] font-bold text-[#38bdf8]">{selectedRecord.member_code}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CORRECTED CHECK-IN</label>
                        <input
                          type="time"
                          required
                          value={corrCheckIn}
                          onChange={(e) => setCorrCheckIn(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CORRECTED CHECK-OUT</label>
                        <input
                          type="time"
                          value={corrCheckOut}
                          onChange={(e) => setCorrCheckOut(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">REASON FOR CORRECTION</label>
                      <textarea
                        required
                        value={corrReason}
                        onChange={(e) => setCorrReason(e.target.value)}
                        placeholder="e.g. Forgot to scan out / Biometric scan failed..."
                        rows={4}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none resize-none font-semibold focus:border-[#38bdf8]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
                    >
                      SUBMIT CORRECTION REQUEST
                    </button>
                  </form>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
