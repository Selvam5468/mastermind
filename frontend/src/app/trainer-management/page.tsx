"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Calendar, Clock, Award, Plus, Trash2, X, Check, XCircle, 
  RefreshCw, Users, ShieldAlert, Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Trainer {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  status: string;
  leave_balance: number;
}

interface Schedule {
  id: number;
  trainer: number;
  trainer_name?: string;
  schedule_type: string;
  start_date: string;
  end_date: string;
  shift_name: string;
  batch_or_class: string;
  branch: string;
  notes: string;
}

interface Attendance {
  id: number;
  trainer: number;
  trainer_name?: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  working_hours: number | null;
  status: string;
  biometric_log: string | null;
}

interface Leave {
  id: number;
  trainer: number;
  trainer_name?: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  applied_at: string;
}

export default function TrainerManagementPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"schedules" | "attendance" | "leaves">("schedules");
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Drawer states
  const [panelMode, setPanelMode] = useState<null | "create_schedule" | "create_attendance" | "create_leave">(null);

  // Schedule Fields
  const [schedTrainer, setSchedTrainer] = useState("");
  const [schedType, setSchedType] = useState("Weekly");
  const [schedStart, setSchedStart] = useState("");
  const [schedEnd, setSchedEnd] = useState("");
  const [schedShift, setSchedShift] = useState("");
  const [schedBatch, setSchedBatch] = useState("");
  const [schedBranch, setSchedBranch] = useState("");
  const [schedNotes, setSchedNotes] = useState("");

  // Attendance Fields
  const [attTrainer, setAttTrainer] = useState("");
  const [attDate, setAttDate] = useState("");
  const [attCheckIn, setAttCheckIn] = useState("");
  const [attCheckOut, setAttCheckOut] = useState("");
  const [attStatus, setAttStatus] = useState("Present");

  // Leave Fields
  const [leaveTrainer, setLeaveTrainer] = useState("");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchData = async () => {
    try {
      // 1. Fetch Trainers
      const trRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      let trData: Trainer[] = [];
      if (trRes.ok) {
        trData = await trRes.json();
        setTrainers(trData);
      }

      // 2. Fetch Schedules
      const scRes = await fetch("http://127.0.0.1:8000/api/trainer-schedules/");
      if (scRes.ok) {
        setSchedules(await scRes.json());
      }

      // 3. Fetch Attendance
      const atRes = await fetch("http://127.0.0.1:8000/api/trainer-attendance/");
      if (atRes.ok) {
        setAttendances(await atRes.json());
      }

      // 4. Fetch Leaves
      const lvRes = await fetch("http://127.0.0.1:8000/api/trainer-leaves/");
      if (lvRes.ok) {
        setLeaves(await lvRes.json());
      }

      // Seed default selections
      if (trData.length > 0) {
        setSchedTrainer(trData[0].id.toString());
        setAttTrainer(trData[0].id.toString());
        setLeaveTrainer(trData[0].id.toString());
      }

    } catch (err) {
      console.warn("Offline fallback triggered.", err);
      showToast("Backend offline. Using local simulated records.", "warning");
      
      const mockTrainers = [
        { id: 1, first_name: "Chris", last_name: "Bumstead", email: "cbum@mufi.com", mobile_number: "+1 555 9876", status: "Active", leave_balance: 12 },
        { id: 2, first_name: "Phil", last_name: "Heath", email: "phil@mufi.com", mobile_number: "+1 555 1234", status: "Active", leave_balance: 8 }
      ];
      setTrainers(mockTrainers);
      setSchedTrainer("1");
      setAttTrainer("1");
      setLeaveTrainer("1");

      setSchedules([
        {
          id: 1,
          trainer: 1,
          trainer_name: "Chris Bumstead",
          schedule_type: "Weekly",
          start_date: "2026-06-01",
          end_date: "2026-06-07",
          shift_name: "Morning Shift",
          batch_or_class: "Strength Training",
          branch: "Main Branch",
          notes: "Focus on classic physique compound lifting."
        }
      ]);

      setAttendances([
        {
          id: 1,
          trainer: 1,
          trainer_name: "Chris Bumstead",
          date: "2026-06-04",
          check_in: "07:55:00",
          check_out: "16:02:00",
          working_hours: 8.12,
          status: "Present",
          biometric_log: "BIO_ID_001_SWIPE_IN_0755"
        }
      ]);

      setLeaves([
        {
          id: 1,
          trainer: 2,
          trainer_name: "Phil Heath",
          leave_type: "Casual Leave",
          start_date: "2026-06-10",
          end_date: "2026-06-12",
          reason: "Attending bodybuilding expo guest posing.",
          status: "Pending",
          applied_at: "2026-06-04"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("mufi_access_token");
    const storedUser = localStorage.getItem("mufi_user");

    if (!token) {
      router.push("/");
      return;
    }

    try {
      const userObj = storedUser ? JSON.parse(storedUser) : null;
      if (userObj?.username === "admin" || userObj?.role === "Master Admin") {
        setAuthorized(true);
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Trainer Module/Trainer Management"]?.includes("View") || perms["Trainer Module"]?.includes("View")) {
          setAuthorized(true);
          fetchData();
        } else {
          setForbidden(true);
          setLoading(false);
        }
      }
    } catch (e) {
      console.error("Route guard verification error:", e);
      setForbidden(true);
      setLoading(false);
    }
  }, [router]);

  const handleOpenCreateSchedule = () => {
    setSchedType("Weekly");
    setSchedStart("");
    setSchedEnd("");
    setSchedShift("Morning Shift (06:00 AM - 02:00 PM)");
    setSchedBatch("General Gym Floor");
    setSchedBranch("Downtown HQ");
    setSchedNotes("");
    setPanelMode("create_schedule");
  };

  const handleOpenCreateAttendance = () => {
    setAttDate(new Date().toISOString().split("T")[0]);
    setAttCheckIn("08:00");
    setAttCheckOut("16:00");
    setAttStatus("Present");
    setPanelMode("create_attendance");
  };

  const handleOpenCreateLeave = () => {
    setLeaveType("Casual Leave");
    setLeaveStart("");
    setLeaveEnd("");
    setLeaveReason("");
    setPanelMode("create_leave");
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      trainer: parseInt(schedTrainer),
      schedule_type: schedType,
      start_date: schedStart,
      end_date: schedEnd,
      shift_name: schedShift,
      batch_or_class: schedBatch,
      branch: schedBranch,
      notes: schedNotes
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/trainer-schedules/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Trainer work schedule created successfully!", "success");
        fetchData();
        setPanelMode(null);
      }
    } catch (err) {
      const tr = trainers.find(t => t.id.toString() === schedTrainer);
      const dummy: Schedule = {
        id: Date.now(),
        ...payload,
        trainer_name: tr ? `${tr.first_name} ${tr.last_name}` : "Unknown Trainer"
      };
      setSchedules([dummy, ...schedules]);
      showToast("Offline: schedule committed locally.", "success");
      setPanelMode(null);
    }
  };

  const handleCreateAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate working hours dynamically
    const [inH, inM] = attCheckIn.split(":").map(Number);
    const [outH, outM] = attCheckOut.split(":").map(Number);
    let hours = 0;
    if (!isNaN(inH) && !isNaN(outH)) {
      hours = (outH + outM / 60) - (inH + inM / 60);
      if (hours < 0) hours += 24;
    }

    const payload = {
      trainer: parseInt(attTrainer),
      date: attDate,
      check_in: attCheckIn ? `${attCheckIn}:00` : null,
      check_out: attCheckOut ? `${attCheckOut}:00` : null,
      working_hours: parseFloat(hours.toFixed(2)),
      status: attStatus,
      biometric_log: `MANUAL_ENTRY_LOG_BY_COORD`
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/trainer-attendance/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Manual attendance logged successfully!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Conflict: Attendance log already exists for this date.", "error");
      }
    } catch (err) {
      const tr = trainers.find(t => t.id.toString() === attTrainer);
      const dummy: Attendance = {
        id: Date.now(),
        ...payload,
        trainer_name: tr ? `${tr.first_name} ${tr.last_name}` : "Unknown Trainer"
      };
      setAttendances([dummy, ...attendances]);
      showToast("Offline: manual attendance logged locally.", "success");
      setPanelMode(null);
    }
  };

  const handleCreateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      trainer: parseInt(leaveTrainer),
      leave_type: leaveType,
      start_date: leaveStart,
      end_date: leaveEnd,
      reason: leaveReason,
      status: "Pending"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/trainer-leaves/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Leave request submitted for manager clearance.", "success");
        fetchData();
        setPanelMode(null);
      }
    } catch (err) {
      const tr = trainers.find(t => t.id.toString() === leaveTrainer);
      const dummy: Leave = {
        id: Date.now(),
        ...payload,
        trainer_name: tr ? `${tr.first_name} ${tr.last_name}` : "Unknown Trainer",
        applied_at: new Date().toISOString().split("T")[0]
      };
      setLeaves([dummy, ...leaves]);
      showToast("Offline: leave request logged locally.", "success");
      setPanelMode(null);
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this trainer's assigned schedule?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/trainer-schedules/${id}/`, { method: "DELETE" });
      if (res.ok) {
        showToast("Schedule removed successfully.", "success");
        fetchData();
      }
    } catch (err) {
      setSchedules(schedules.filter(s => s.id !== id));
      showToast("Offline: schedule removed locally.", "success");
    }
  };

  const handleSimulateBiometric = async () => {
    showToast("Simulating biometric check-in/out log events...", "warning");
    const today = new Date().toISOString().split("T")[0];
    
    // Choose active trainers
    const activeTrainers = trainers.filter(t => t.status === "Active");
    if (activeTrainers.length === 0) {
      showToast("Enroll active trainers to run biometric simulations.", "error");
      return;
    }

    let successCount = 0;

    for (const t of activeTrainers) {
      // Simulate random check-in: 07:15 to 09:15
      const checkInHour = 7 + Math.floor(Math.random() * 3); // 7, 8, 9
      const checkInMin = Math.floor(Math.random() * 60);
      const checkInStr = `${checkInHour.toString().padStart(2, '0')}:${checkInMin.toString().padStart(2, '0')}:00`;

      // Simulate random check-out: 15:45 to 17:45
      const checkOutHour = 15 + Math.floor(Math.random() * 3); // 15, 16, 17
      const checkOutMin = Math.floor(Math.random() * 60);
      const checkOutStr = `${checkOutHour.toString().padStart(2, '0')}:${checkOutMin.toString().padStart(2, '0')}:00`;

      // Calculate status
      // Late arrival if after 08:30 AM
      let stat = "Present";
      if (checkInHour > 8 || (checkInHour === 8 && checkInMin > 30)) {
        stat = "Late Arrival";
      } else if (checkOutHour < 16 || (checkOutHour === 16 && checkOutMin < 30)) {
        stat = "Early Departure";
      }

      // Calculate working hours
      const inVal = checkInHour + checkInMin / 60;
      const outVal = checkOutHour + checkOutMin / 60;
      const hours = parseFloat((outVal - inVal).toFixed(2));

      const log = `BIOMETRIC_DEVICE_IP_192.168.10.45_SWIPE_OK_TRAINER_${t.id}`;

      const payload = {
        trainer: t.id,
        date: today,
        check_in: checkInStr,
        check_out: checkOutStr,
        working_hours: hours,
        status: stat,
        biometric_log: log
      };

      try {
        const res = await fetch("http://127.0.0.1:8000/api/trainer-attendance/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          successCount++;
        }
      } catch (err) {
        // Offline mock push
        const dummy: Attendance = {
          id: Date.now() + t.id,
          ...payload,
          trainer_name: `${t.first_name} ${t.last_name}`
        };
        // Avoid duplicate dates
        setAttendances(prev => {
          const filtered = prev.filter(att => !(att.trainer === t.id && att.date === today));
          return [dummy, ...filtered];
        });
        successCount++;
      }
    }

    showToast(`Simulation completed: ${successCount} attendance swipe logs parsed.`, "success");
    fetchData();
  };

  const handleReviewLeave = async (id: number, decision: "Approved" | "Rejected") => {
    try {
      const leaveObj = leaves.find(l => l.id === id);
      if (!leaveObj) return;

      const payload = {
        trainer: leaveObj.trainer,
        leave_type: leaveObj.leave_type,
        start_date: leaveObj.start_date,
        end_date: leaveObj.end_date,
        reason: leaveObj.reason,
        status: decision
      };

      const res = await fetch(`http://127.0.0.1:8000/api/trainer-leaves/${id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(`Leave application status: ${decision}`, "success");
        fetchData();
      }
    } catch (err) {
      // Local fallback
      setLeaves(prev =>
        prev.map(l => {
          if (l.id === id) {
            // Decrement balance if approved offline
            if (decision === "Approved") {
              const tr = trainers.find(t => t.id === l.trainer);
              if (tr) {
                const days = Math.round(
                  (new Date(l.end_date).getTime() - new Date(l.start_date).getTime()) / (1000 * 3600 * 24)
                ) + 1;
                tr.leave_balance = Math.max(0, tr.leave_balance - days);
              }
            }
            return { ...l, status: decision };
          }
          return l;
        })
      );
      showToast(`Offline decision logged: ${decision}`, "success");
    }
  };

  if (loading) {
    return <GymLoader message="SYNCING STAFF MANAGEMENT MODULE" />;
  }

  if (forbidden) {
    return (
      <div className="min-h-screen bg-[#1f2229] admin-theme-bg text-white flex flex-col admin-theme-bg text-white">
        <Navbar />
        <Forbidden />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-center">
        
        {/* Title bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND STAFF ADMINISTRATION
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              TRAINER MANAGEMENT
            </h1>
          </div>

          <div className="flex gap-2">
            {activeTab === "schedules" && (
              <button
                onClick={handleOpenCreateSchedule}
                className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>CREATE WORK SCHEDULE</span>
              </button>
            )}

            {activeTab === "attendance" && (
              <>
                <button
                  onClick={handleSimulateBiometric}
                  className="flex items-center justify-center gap-2 bg-red-950/40 border border-[#38bdf8]/20 hover:bg-red-950/60 text-[#38bdf8] font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all cursor-pointer"
                >
                  <Cpu className="w-4 h-4" />
                  <span>SIMULATE BIOMETRIC SWIPES</span>
                </button>
                <button
                  onClick={handleOpenCreateAttendance}
                  className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>LOG ATTENDANCE MANUAL</span>
                </button>
              </>
            )}

            {activeTab === "leaves" && (
              <button
                onClick={handleOpenCreateLeave}
                className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>SUBMIT LEAVE REQUEST</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-zinc-900 mb-6 gap-2">
          <button
            onClick={() => setActiveTab("schedules")}
            className={`px-6 py-3.5 text-xs font-black uppercase tracking-widest border-b-[2px] transition-all cursor-pointer ${
              activeTab === "schedules"
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Schedules & Shifts
          </button>
          <button
            onClick={() => setActiveTab("attendance")}
            className={`px-6 py-3.5 text-xs font-black uppercase tracking-widest border-b-[2px] transition-all cursor-pointer ${
              activeTab === "attendance"
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Attendance Logs
          </button>
          <button
            onClick={() => setActiveTab("leaves")}
            className={`px-6 py-3.5 text-xs font-black uppercase tracking-widest border-b-[2px] transition-all cursor-pointer ${
              activeTab === "leaves"
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Leave clearances
          </button>
        </div>

        {/* Tab content view */}
        <div className="w-full">
          
          {/* A. Schedules Tab */}
          {activeTab === "schedules" && (
            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[800px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6">TRAINER</th>
                    <th className="py-4 px-6">SCHEDULE TYPE</th>
                    <th className="py-4 px-6">SHIFT DETAILS</th>
                    <th className="py-4 px-6">CLASS / BATCH</th>
                    <th className="py-4 px-6">ASSIGNED BRANCH</th>
                    <th className="py-4 px-6">DURATION</th>
                    <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300 font-sans">
                  {schedules.map(s => (
                    <tr key={s.id} className="hover:bg-zinc-900/10 transition-colors">
                      <td className="py-4 px-6 font-bold text-zinc-200 uppercase">{s.trainer_name || trainers.find(t => t.id === s.trainer)?.first_name}</td>
                      <td className="py-4 px-6"><span className="bg-zinc-900 px-2 py-1 rounded text-[10px] uppercase font-bold text-zinc-400">{s.schedule_type}</span></td>
                      <td className="py-4 px-6 text-[#38bdf8] font-bold uppercase">{s.shift_name}</td>
                      <td className="py-4 px-6 uppercase font-medium">{s.batch_or_class}</td>
                      <td className="py-4 px-6 uppercase text-zinc-400">{s.branch}</td>
                      <td className="py-4 px-6 font-mono text-zinc-400">{s.start_date} to {s.end_date}</td>
                      <td className="py-4 px-6 text-right pr-6">
                        <button
                          onClick={() => handleDeleteSchedule(s.id)}
                          className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-500 hover:text-[#38bdf8] transition-all cursor-pointer"
                          title="CANCEL SCHEDULE"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {schedules.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-500 uppercase tracking-wider">No trainer work schedules registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* B. Attendance Tab */}
          {activeTab === "attendance" && (
            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[800px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6">TRAINER</th>
                    <th className="py-4 px-6">DATE</th>
                    <th className="py-4 px-6">CHECK IN</th>
                    <th className="py-4 px-6">CHECK OUT</th>
                    <th className="py-4 px-6">WORKING HOURS</th>
                    <th className="py-4 px-6">BIOMETRIC LOG</th>
                    <th className="py-4 px-6">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300 font-sans">
                  {attendances.map(a => (
                    <tr key={a.id} className="hover:bg-zinc-900/10 transition-colors">
                      <td className="py-4 px-6 font-bold text-zinc-200 uppercase">{a.trainer_name || trainers.find(t => t.id === a.trainer)?.first_name}</td>
                      <td className="py-4 px-6 font-mono text-zinc-400">{a.date}</td>
                      <td className="py-4 px-6 font-mono text-emerald-400 font-semibold">{a.check_in || "Pending"}</td>
                      <td className="py-4 px-6 font-mono text-red-400 font-semibold">{a.check_out || "Pending"}</td>
                      <td className="py-4 px-6 font-mono font-bold">{a.working_hours ? `${a.working_hours} Hrs` : "--"}</td>
                      <td className="py-4 px-6 font-mono text-[10px] text-zinc-500 max-w-[200px] truncate">{a.biometric_log || "Manual Registry"}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          a.status === "Present" 
                            ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                            : a.status === "Late Arrival" 
                            ? "bg-amber-950/40 border border-amber-800/40 text-[#38bdf8]" 
                            : a.status === "Early Departure"
                            ? "bg-blue-950/40 border border-blue-800/40 text-blue-400"
                            : "bg-red-950/40 border border-red-800/40 text-[#38bdf8]"
                        }`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {attendances.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-500 uppercase tracking-wider">No daily attendance logged. Run simulator or log manually.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* C. Leaves Tab */}
          {activeTab === "leaves" && (
            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[850px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6">TRAINER</th>
                    <th className="py-4 px-6">LEAVE TYPE</th>
                    <th className="py-4 px-6">LEAVE TIMELINE</th>
                    <th className="py-4 px-6">REASON / NOTES</th>
                    <th className="py-4 px-6">STATUS</th>
                    <th className="py-4 px-6 text-right pr-8">DECISION WORKFLOW</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300 font-sans">
                  {leaves.map(l => (
                    <tr key={l.id} className="hover:bg-zinc-900/10 transition-colors">
                      <td className="py-4 px-6 font-bold text-zinc-200 uppercase">{l.trainer_name || trainers.find(t => t.id === l.trainer)?.first_name}</td>
                      <td className="py-4 px-6 font-semibold uppercase text-[#38bdf8]">{l.leave_type}</td>
                      <td className="py-4 px-6 font-mono text-zinc-400">{l.start_date} to {l.end_date}</td>
                      <td className="py-4 px-6 max-w-xs truncate text-zinc-400 uppercase">{l.reason}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                          l.status === "Approved" 
                            ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                            : l.status === "Rejected" 
                            ? "bg-red-950/40 border border-red-800/40 text-[#38bdf8]"
                            : "bg-zinc-900 border border-zinc-800 text-zinc-400"
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right pr-6 space-x-1">
                        {l.status === "Pending" ? (
                          <>
                            <button
                              onClick={() => handleReviewLeave(l.id, "Approved")}
                              className="px-3 py-1.5 border border-emerald-900 bg-emerald-950/30 hover:bg-emerald-950 text-emerald-400 font-bold uppercase text-[9px] rounded tracking-wider cursor-pointer transition-all"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReviewLeave(l.id, "Rejected")}
                              className="px-3 py-1.5 border border-red-900 bg-red-950/30 hover:bg-red-950 text-[#38bdf8] font-bold uppercase text-[9px] rounded tracking-wider cursor-pointer transition-all"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Finalized</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {leaves.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-zinc-500 uppercase tracking-wider">No leave clearances requested.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </main>

      {/* Drawer Panels */}
      <AnimatePresence>
        {panelMode && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="absolute inset-0 bg-black"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[500px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">Trainer Management</span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create_schedule" ? "CREATE WORK SCHEDULE" : panelMode === "create_attendance" ? "MANUAL ATTENDANCE LOG" : "SUBMIT LEAVE REQUEST"}
                  </h3>
                </div>
                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {/* Form A: Create Schedule */}
                {panelMode === "create_schedule" && (
                  <form onSubmit={handleCreateSchedule} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">SELECT TRAINER</label>
                      <select
                        value={schedTrainer}
                        onChange={(e) => setSchedTrainer(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        {trainers.map(t => (
                          <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">SCHEDULE TYPE</label>
                      <select
                        value={schedType}
                        onChange={(e) => setSchedType(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Custom">Custom Schedule</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">START DATE</label>
                        <input
                          type="date"
                          required
                          value={schedStart}
                          onChange={(e) => setSchedStart(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">END DATE</label>
                        <input
                          type="date"
                          required
                          value={schedEnd}
                          onChange={(e) => setSchedEnd(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">SHIFT NAME / TIMINGS</label>
                      <input
                        type="text"
                        required
                        value={schedShift}
                        onChange={(e) => setSchedShift(e.target.value)}
                        placeholder="Morning Shift (06:00 AM - 02:00 PM)"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">BATCH / CLASS ASSIGNED</label>
                      <input
                        type="text"
                        required
                        value={schedBatch}
                        onChange={(e) => setSchedBatch(e.target.value)}
                        placeholder="CrossFit Class / Weight Loss Batch"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">GYM BRANCH</label>
                      <input
                        type="text"
                        required
                        value={schedBranch}
                        onChange={(e) => setSchedBranch(e.target.value)}
                        placeholder="Downtown Branch"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">NOTES</label>
                      <textarea
                        value={schedNotes}
                        onChange={(e) => setSchedNotes(e.target.value)}
                        placeholder="Additional notes for work plan instructions..."
                        rows={2}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black font-bold py-3.5 rounded-lg text-xs uppercase tracking-widest transition-all mt-6 cursor-pointer"
                    >
                      COMMIT WORK SCHEDULE
                    </button>
                  </form>
                )}

                {/* Form B: Create Attendance */}
                {panelMode === "create_attendance" && (
                  <form onSubmit={handleCreateAttendance} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">SELECT TRAINER</label>
                      <select
                        value={attTrainer}
                        onChange={(e) => setAttTrainer(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        {trainers.map(t => (
                          <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">DATE</label>
                      <input
                        type="date"
                        required
                        value={attDate}
                        onChange={(e) => setAttDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">CHECK IN TIME</label>
                        <input
                          type="time"
                          required
                          value={attCheckIn}
                          onChange={(e) => setAttCheckIn(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">CHECK OUT TIME</label>
                        <input
                          type="time"
                          required
                          value={attCheckOut}
                          onChange={(e) => setAttCheckOut(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">ATTENDANCE STATUS</label>
                      <select
                        value={attStatus}
                        onChange={(e) => setAttStatus(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="Late Arrival">Late Arrival</option>
                        <option value="Early Departure">Early Departure</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black font-bold py-3.5 rounded-lg text-xs uppercase tracking-widest transition-all mt-6 cursor-pointer"
                    >
                      COMMIT ATTENDANCE LOG
                    </button>
                  </form>
                )}

                {/* Form C: Submit Leave Request */}
                {panelMode === "create_leave" && (
                  <form onSubmit={handleCreateLeave} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">SELECT TRAINER</label>
                      <select
                        value={leaveTrainer}
                        onChange={(e) => setLeaveTrainer(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        {trainers.map(t => {
                          return (
                            <option key={t.id} value={t.id}>
                              {t.first_name} {t.last_name} (Balance: {t.leave_balance} Days)
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">LEAVE TYPE</label>
                      <select
                        value={leaveType}
                        onChange={(e) => setLeaveType(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      >
                        <option value="Casual Leave">Casual Leave</option>
                        <option value="Sick Leave">Sick Leave</option>
                        <option value="Privilege Leave">Privilege Leave</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">START DATE</label>
                        <input
                          type="date"
                          required
                          value={leaveStart}
                          onChange={(e) => setLeaveStart(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">END DATE</label>
                        <input
                          type="date"
                          required
                          value={leaveEnd}
                          onChange={(e) => setLeaveEnd(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block">REASON FOR REQUEST</label>
                      <textarea
                        required
                        value={leaveReason}
                        onChange={(e) => setLeaveReason(e.target.value)}
                        placeholder="State clear reasons for your leave clearance application..."
                        rows={3}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black font-bold py-3.5 rounded-lg text-xs uppercase tracking-widest transition-all mt-6 cursor-pointer"
                    >
                      SUBMIT LEAVE APPLICATION
                    </button>
                  </form>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <GymToast 
        show={toastShow} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastShow(false)} 
      />

      <footer className="border-t border-zinc-900 bg-black/20 text-center py-6 text-[9px] text-zinc-400 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
