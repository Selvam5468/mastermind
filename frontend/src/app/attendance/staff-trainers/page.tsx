"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Clock, Calendar, CheckCircle, 
  Trash2, X, AlertCircle, Fingerprint, ChevronLeft, ChevronRight, Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";

interface StaffTrainerRecord {
  id: number;
  type: "Trainer" | "Staff";
  entity_id: number;
  name: string;
  date: string;
  check_in: string;
  check_out: string | null;
  working_hours: string | null;
  status: string;
  biometric_log: string | null;
}

interface Trainer {
  id: number;
  first_name: string;
  last_name: string;
  mobile_number: string;
  profile_picture?: string | null;
  status: string;
  biometric_id?: string | null;
}

interface StaffUser {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  mobile_number: string;
  profile_picture?: string | null;
  status: string;
  biometric_id?: string | null;
}

export default function StaffTrainerAttendancePage() {
  const router = useRouter();

  const [records, setRecords] = useState<StaffTrainerRecord[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Trainer" | "Staff">("All");
  const [loading, setLoading] = useState(true);
  const [attendanceDate, setAttendanceDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Drawer states
  const [drawerMode, setDrawerMode] = useState<null | "checkin" | "correction">(null);
  const [selectedRecord, setSelectedRecord] = useState<StaffTrainerRecord | null>(null);

  // Punch parameters
  const [punchType, setPunchType] = useState<"Trainer" | "Staff">("Trainer");
  const [selectedEntityId, setSelectedEntityId] = useState("");
  const [punchDate, setPunchDate] = useState("");
  const [punchCheckIn, setPunchCheckIn] = useState("");
  const [punchCheckOut, setPunchCheckOut] = useState("");
  const [punchStatus, setPunchStatus] = useState("Present");

  // Correction params
  const [corrCheckIn, setCorrCheckIn] = useState("");
  const [corrCheckOut, setCorrCheckOut] = useState("");
  const [corrReason, setCorrReason] = useState("");

  // Toast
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
      // 1. Fetch active trainers
      const trRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      if (trRes.ok) {
        const trData = await trRes.json();
        setTrainers(trData.filter((t: any) => t.status === "Active" && t.first_name !== "ALL"));
      }

      // 2. Fetch active staff users
      const stRes = await fetch("http://127.0.0.1:8000/api/users/");
      if (stRes.ok) {
        const stData = await stRes.json();
        setStaffList(stData.filter((s: any) => s.status === "Active"));
      }

      // 3. Fetch trainer attendance logs
      const trAttRes = await fetch("http://127.0.0.1:8000/api/trainer-attendance/");
      let trAttList: StaffTrainerRecord[] = [];
      if (trAttRes.ok) {
        const trAttData = await trAttRes.json();
        trAttList = trAttData.map((d: any) => ({
          id: d.id,
          type: "Trainer",
          entity_id: d.trainer,
          name: d.trainer_name || "Trainer",
          date: d.date,
          check_in: d.check_in,
          check_out: d.check_out,
          working_hours: d.working_hours,
          status: d.status,
          biometric_log: d.biometric_log
        }));
      }

      // 4. Fetch staff attendance logs
      const stAttRes = await fetch("http://127.0.0.1:8000/api/staff-attendance/");
      let stAttList: StaffTrainerRecord[] = [];
      if (stAttRes.ok) {
        const stAttData = await stAttRes.json();
        stAttList = stAttData.map((d: any) => ({
          id: d.id,
          type: "Staff",
          entity_id: d.user,
          name: d.staff_name || "Staff",
          date: d.date,
          check_in: d.check_in,
          check_out: d.check_out,
          working_hours: d.working_hours,
          status: d.status,
          biometric_log: d.biometric_log
        }));
      }

      // Combine records sorting by date desc
      const combined = [...trAttList, ...stAttList].sort((a, b) => b.date.localeCompare(a.date));
      setRecords(combined);
    } catch (e) {
      console.warn("Backend offline, utilizing mock staff and trainer attendance logs.");
      // Populating presets
      setTrainers([
        { id: 1, first_name: "Chris", last_name: "Bumstead", mobile_number: "9876543213", profile_picture: null, status: "Active" },
        { id: 2, first_name: "Arnold", last_name: "Schwarzenegger", mobile_number: "9876543214", profile_picture: null, status: "Active" }
      ]);
      setStaffList([
        { id: 1, first_name: "Selvam", last_name: "Admin", username: "selvam", mobile_number: "9876543215", profile_picture: null, status: "Active" }
      ]);
      setRecords([
        {
          id: 1,
          type: "Trainer",
          entity_id: 1,
          name: "Chris Bumstead",
          date: new Date().toISOString().split('T')[0],
          check_in: "06:00:00",
          check_out: "14:00:00",
          working_hours: "8.00",
          status: "Present",
          biometric_log: "Scanner Gate Entrance A"
        },
        {
          id: 2,
          type: "Staff",
          entity_id: 1,
          name: "Selvam Admin",
          date: new Date().toISOString().split('T')[0],
          check_in: "09:05:00",
          check_out: null,
          working_hours: null,
          status: "Late Arrival",
          biometric_log: "RFID scan terminal"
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

  const handleDirectCheckIn = async (type: "Trainer" | "Staff", entityId: number) => {
    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0].slice(0, 8); // "HH:MM:SS"
    const payload: any = {
      date: attendanceDate,
      check_in: currentTime,
      check_out: null,
      status: "Present",
      biometric_log: "Manual Log Override"
    };

    let url = "";
    if (type === "Trainer") {
      payload.trainer = entityId;
      url = "http://127.0.0.1:8000/api/trainer-attendance/";
    } else {
      payload.user = entityId;
      url = "http://127.0.0.1:8000/api/staff-attendance/";
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(`${type} checked in successfully!`, "success");
        fetchData();
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to check in.", "error");
      }
    } catch (err) {
      // Offline fallback
      const listName = type === "Trainer"
        ? trainers.find(t => t.id === entityId)
        : staffList.find(s => s.id === entityId);
      const name = listName ? `${listName.first_name} ${listName.last_name}` : "Unknown Profile";

      const dummy: StaffTrainerRecord = {
        id: Date.now(),
        type,
        entity_id: entityId,
        name: name,
        date: attendanceDate,
        check_in: currentTime,
        check_out: null,
        working_hours: null,
        status: "Present",
        biometric_log: "Manual Entry (Offline)"
      };
      setRecords([dummy, ...records]);
      showToast("Offline Simulation: Checked in locally.", "success");
    }
  };

  const handleDirectCheckOut = async (type: "Trainer" | "Staff", recordId: number, entityId: number, checkInTime: string) => {
    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0].slice(0, 8); // "HH:MM:SS"
    
    // Calculate working hours
    let workingHours: number | null = null;
    if (checkInTime) {
      const h1 = parseInt(checkInTime.split(":")[0]);
      const m1 = parseInt(checkInTime.split(":")[1]);
      const h2 = parseInt(currentTime.split(":")[0]);
      const m2 = parseInt(currentTime.split(":")[1]);
      workingHours = roundValue((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2);
    }

    const payload: any = {
      date: attendanceDate,
      check_in: checkInTime,
      check_out: currentTime,
      working_hours: workingHours,
      status: "Present",
      biometric_log: "Manual Log Override"
    };

    let url = "";
    if (type === "Trainer") {
      payload.trainer = entityId;
      url = `http://127.0.0.1:8000/api/trainer-attendance/${recordId}/`;
    } else {
      payload.user = entityId;
      url = `http://127.0.0.1:8000/api/staff-attendance/${recordId}/`;
    }

    try {
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(`${type} checked out successfully!`, "success");
        fetchData();
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to check out.", "error");
      }
    } catch (err) {
      // Offline fallback
      setRecords(records.map(r => (r.id === recordId && r.type === type) ? { ...r, check_out: currentTime, working_hours: workingHours ? workingHours.toFixed(2) : null } : r));
      showToast("Offline Simulation: Checked out locally.", "success");
    }
  };

  const handleOpenCheckIn = () => {
    setPunchType("Trainer");
    setSelectedEntityId(trainers.length > 0 ? trainers[0].id.toString() : "");
    const now = new Date();
    setPunchDate(now.toISOString().split('T')[0]);
    setPunchCheckIn(now.toTimeString().split(' ')[0].slice(0, 5));
    setPunchCheckOut("");
    setPunchStatus("Present");
    setDrawerMode("checkin");
  };

  const handleOpenCorrection = (record: StaffTrainerRecord) => {
    setSelectedRecord(record);
    setCorrCheckIn(record.check_in.slice(0, 5));
    setCorrCheckOut(record.check_out ? record.check_out.slice(0, 5) : "");
    setCorrReason("");
    setDrawerMode("correction");
  };

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntityId) return;

    // Calculate working hours if check_out is provided
    let workingHours: number | null = null;
    if (punchCheckIn && punchCheckOut) {
      const h1 = parseInt(punchCheckIn.split(":")[0]);
      const m1 = parseInt(punchCheckIn.split(":")[1]);
      const h2 = parseInt(punchCheckOut.split(":")[0]);
      const m2 = parseInt(punchCheckOut.split(":")[1]);
      workingHours = roundValue((h2 * 60 + m2 - (h1 * 60 + m1)) / 60.0, 2);
    }

    const payload: any = {
      date: punchDate,
      check_in: punchCheckIn + ":00",
      check_out: punchCheckOut ? punchCheckOut + ":00" : null,
      working_hours: workingHours,
      status: punchStatus,
      biometric_log: "Manual Punch Entry Override"
    };

    let url = "";
    if (punchType === "Trainer") {
      payload.trainer = parseInt(selectedEntityId);
      url = "http://127.0.0.1:8000/api/trainer-attendance/";
    } else {
      payload.user = parseInt(selectedEntityId);
      url = "http://127.0.0.1:8000/api/staff-attendance/";
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Attendance punch logged successfully!", "success");
        fetchData();
        setDrawerMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to submit punch.", "error");
      }
    } catch (err) {
      // Simulated fallback
      const listName = punchType === "Trainer" 
        ? trainers.find(t => t.id === parseInt(selectedEntityId))
        : staffList.find(s => s.id === parseInt(selectedEntityId));
      
      const name = listName ? `${listName.first_name} ${listName.last_name}` : "Unknown Entity";
      
      const dummy: StaffTrainerRecord = {
        id: Date.now(),
        type: punchType,
        entity_id: parseInt(selectedEntityId),
        name: name,
        date: punchDate,
        check_in: punchCheckIn + ":00",
        check_out: punchCheckOut ? punchCheckOut + ":00" : null,
        working_hours: workingHours ? workingHours.toFixed(2) : null,
        status: punchStatus,
        biometric_log: "Manual Entry (Offline)"
      };

      setRecords([dummy, ...records]);
      showToast("Offline: Logged punch in simulation memory.", "success");
      setDrawerMode(null);
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;

    const payload = {
      attendance_type: selectedRecord.type,
      record_id: selectedRecord.id,
      entity_id: selectedRecord.entity_id,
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
        showToast("Time correction request submitted to Admin queue!", "success");
        setDrawerMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to submit correction.", "error");
      }
    } catch (err) {
      showToast("Offline: Request registered in local corrections database.", "success");
      setDrawerMode(null);
    }
  };

  const handleDeleteRecord = async (record: StaffTrainerRecord) => {
    if (!confirm("Are you sure you want to delete this punch record?")) return;
    const url = record.type === "Trainer"
      ? `http://127.0.0.1:8000/api/trainer-attendance/${record.id}/`
      : `http://127.0.0.1:8000/api/staff-attendance/${record.id}/`;

    try {
      const res = await fetch(url, { method: "DELETE" });
      if (res.ok) {
        showToast("Record deleted.", "success");
        fetchData();
      }
    } catch (e) {
      setRecords(records.filter(r => !(r.id === record.id && r.type === record.type)));
      showToast("Offline: Removed log from session layout.", "success");
    }
  };

  const roundValue = (value: number, decimals: number) => {
    return Number(Math.round(Number(value + 'e' + decimals)) + 'e-' + decimals);
  };

  // Switch selector when punch type changes
  useEffect(() => {
    if (punchType === "Trainer") {
      setSelectedEntityId(trainers.length > 0 ? trainers[0].id.toString() : "");
    } else {
      setSelectedEntityId(staffList.length > 0 ? staffList[0].id.toString() : "");
    }
  }, [punchType, trainers, staffList]);

  const assembleProfiles = () => {
    const profiles: any[] = [];
    trainers.forEach(t => {
      profiles.push({
        id: `Trainer-${t.id}`,
        db_id: t.id,
        type: "Trainer",
        name: `${t.first_name} ${t.last_name}`,
        phone: t.mobile_number || "",
        profile_picture: t.profile_picture || null,
        biometric_id: t.biometric_id || null
      });
    });
    staffList.forEach(s => {
      profiles.push({
        id: `Staff-${s.id}`,
        db_id: s.id,
        type: "Staff",
        name: `${s.first_name} ${s.last_name}`,
        phone: s.mobile_number || "",
        profile_picture: s.profile_picture || null,
        biometric_id: s.biometric_id || null
      });
    });
    return profiles;
  };

  const allProfiles = assembleProfiles();

  // Filter criteria
  const filteredProfiles = allProfiles.filter(p => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(query) || p.phone.toLowerCase().includes(query);
    const matchesFilter = filterType === "All" || p.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const totalPages = Math.ceil(filteredProfiles.length / itemsPerPage) || 1;
  const currentProfiles = filteredProfiles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return <GymLoader message="SYNCING STAFF & COACH TIMELINES" />;
  }

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme text-white font-sans flex flex-col relative overflow-x-hidden admin-theme-bg text-white">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Title Header */}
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
              <span>STAFF & TRAINER ATTENDANCE</span>
            </h1>
          </div>

          <button
            onClick={handleOpenCheckIn}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>PUNCH STAFF ATTENDANCE</span>
          </button>
        </div>

        {/* Filters, search and date row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center w-full max-w-2xl">
            <div className="w-full max-w-md relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, phone..."
                className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 pl-11 pr-4 text-xs text-white placeholder-zinc-400 outline-none transition-all duration-200"
              />
            </div>

            <div className="flex items-center gap-2 bg-[#262932]/70 border border-white/5 rounded-xl px-3 py-1.5 shadow-sm shrink-0">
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

          {/* Type switcher tabs */}
          <div className="flex bg-[#262932]/70 border border-white/5 rounded-xl p-1 shrink-0 select-none">
            {["All", "Trainer", "Staff"].map((type) => (
              <button
                key={type}
                onClick={() => {
                  setFilterType(type as any);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${filterType === type
                  ? "bg-[#38bdf8] text-white"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Attendance Records grid */}
        {filteredProfiles.length === 0 ? (
          <div className="w-full bg-[#262932]/70 border border-white/50 shadow-md rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <Briefcase className="w-16 h-16 text-zinc-300 mb-4 animate-pulse" />
            <h3 className="text-sm font-bold tracking-widest text-white uppercase mb-2">
              NO ACTIVE STAFF FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0 font-medium">
              No staff or coach profiles match the current filters.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-full overflow-x-auto rounded-xl border border-white/5 bg-[#262932]/70 shadow-md">
              <table className="w-full border-collapse text-left min-w-[850px] text-xs">
                <thead>
                  <tr className="border-b border-white/5 bg-[#1f2229] text-zinc-400 uppercase tracking-widest text-[9px] font-black select-none">
                    <th className="py-4 px-6">ROLE</th>
                    <th className="py-4 px-6">BIO ID</th>
                    <th className="py-4 px-6 w-[80px] text-center">PROFILE</th>
                    <th className="py-4 px-6">NAME</th>
                    <th className="py-4 px-6">PHONE</th>
                    <th className="py-4 px-6">PUNCH-IN</th>
                    <th className="py-4 px-6">PUNCH-OUT</th>
                    <th className="py-4 px-6 font-mono">HOURS LOGGED</th>
                    <th className="py-4 px-6">STATUS / ACTION</th>
                    <th className="py-4 px-6 text-center pr-8">OPERATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-white">
                  {currentProfiles.map((p) => {
                    const r = records.find(x => x.entity_id === p.db_id && x.type === p.type && x.date === attendanceDate);
                    const isCheckedIn = !!r;
                    const isCheckedOut = !!(r && r.check_out);

                    return (
                      <tr key={p.id} className="hover:bg-[#38bdf8]/5 transition-colors duration-150">
                        <td className="py-4.5 px-6">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${p.type === "Trainer"
                            ? "bg-[#38bdf8]/10 text-[#0ea5e9] border-amber-200"
                            : "bg-blue-50 text-blue-600 border-blue-200"
                            }`}>
                            {p.type}
                          </span>
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold text-zinc-400 tracking-wider">
                          {p.biometric_id || "—"}
                        </td>
                        <td className="py-4.5 px-6">
                          <div className="flex justify-center">
                            <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                              <div className="w-12 h-12 rounded-full overflow-hidden border border-white/5 bg-[#262932] flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                                {p.profile_picture ? (
                                  <img src={p.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-[11px] font-black text-white shadow-md shadow-[#38bdf8]/10 uppercase">
                                    {p.name[0]}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4.5 px-6 font-semibold uppercase">
                          {p.name}
                        </td>
                        <td className="py-4.5 px-6 font-mono text-zinc-400">
                          {p.phone || "—"}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold text-white">
                          {isCheckedIn ? r.check_in : "—"}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold">
                          {isCheckedOut ? (
                            r.check_out
                          ) : isCheckedIn ? (
                            <span className="text-[10px] text-[#0ea5e9] font-bold uppercase animate-pulse">ON SHIFT</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-4.5 px-6 font-mono font-bold text-[#38bdf8]">
                          {isCheckedOut && r.working_hours ? `${parseFloat(r.working_hours).toFixed(2)} HRS` : "—"}
                        </td>
                        <td className="py-4.5 px-6">
                          {!isCheckedIn ? (
                            <button
                              onClick={() => handleDirectCheckIn(p.type, p.db_id)}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg px-4 py-2 transition-all duration-200 cursor-pointer shadow-sm"
                            >
                              Check In
                            </button>
                          ) : !isCheckedOut ? (
                            <button
                              onClick={() => handleDirectCheckOut(p.type, r.id, p.db_id, r.check_in)}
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
                                onClick={() => handleDeleteRecord(r)}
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
                SHOWING {(currentPage - 1) * itemsPerPage + 1} TO {Math.min(currentPage * itemsPerPage, filteredProfiles.length)} OF {filteredProfiles.length} ACTIVE PROFILES LISTED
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
                    {drawerMode === "checkin" ? "MANUAL STAFF ADDITION" : "CORRECTIONS QUEUE REQUEST"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {drawerMode === "checkin" ? "STAFF PUNCH REGISTRATION" : "REQUEST TIME CORRECTION"}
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
                    
                    {/* Punch Type Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">SELECT PROFILE TYPE</label>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setPunchType("Trainer")}
                          className={`py-2 rounded-md text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${punchType === "Trainer" ? "bg-[#262932] text-white shadow-sm" : "text-zinc-400 hover:text-white"}`}
                        >
                          Trainer
                        </button>
                        <button
                          type="button"
                          onClick={() => setPunchType("Staff")}
                          className={`py-2 rounded-md text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${punchType === "Staff" ? "bg-[#262932] text-white shadow-sm" : "text-zinc-400 hover:text-white"}`}
                        >
                          Staff User
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">
                        SELECT {punchType === "Trainer" ? "COACH" : "STAFF MEMBER"}
                      </label>
                      <select
                        value={selectedEntityId}
                        onChange={(e) => setSelectedEntityId(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-bold cursor-pointer focus:border-[#38bdf8]"
                      >
                        {punchType === "Trainer" ? (
                          trainers.length === 0 ? (
                            <option value="">NO TRAINERS FOUND</option>
                          ) : (
                            trainers.map(t => (
                              <option key={t.id} value={t.id.toString()}>
                                {t.first_name.toUpperCase()} {t.last_name.toUpperCase()}
                              </option>
                            ))
                          )
                        ) : (
                          staffList.length === 0 ? (
                            <option value="">NO STAFF USERS FOUND</option>
                          ) : (
                            staffList.map(s => (
                              <option key={s.id} value={s.id.toString()}>
                                {s.first_name.toUpperCase()} {s.last_name.toUpperCase()} ({s.username})
                              </option>
                            ))
                          )
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">DATE OF SHIFT</label>
                      <input
                        type="date"
                        required
                        value={punchDate}
                        onChange={(e) => setPunchDate(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">SHIFT PUNCH-IN</label>
                        <input
                          type="time"
                          required
                          value={punchCheckIn}
                          onChange={(e) => setPunchCheckIn(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">SHIFT PUNCH-OUT</label>
                        <input
                          type="time"
                          value={punchCheckOut}
                          onChange={(e) => setPunchCheckOut(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">ATTENDANCE STATUS CHOICE</label>
                      <select
                        value={punchStatus}
                        onChange={(e) => setPunchStatus(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-bold cursor-pointer focus:border-[#38bdf8]"
                      >
                        <option value="Present">Present (Standard Shift)</option>
                        <option value="Late Arrival">Late Arrival Tardy</option>
                        <option value="Absent">Absent Leave</option>
                        <option value="Early Departure">Early Departure Shift End</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={punchType === "Trainer" ? trainers.length === 0 : staffList.length === 0}
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
                    >
                      PUNCH STAFF RECORD
                    </button>
                  </form>
                )}

                {/* 2. Request Correction Form */}
                {drawerMode === "correction" && selectedRecord && (
                  <form onSubmit={handleCorrectionSubmit} className="space-y-4">
                    <div className="bg-[#1f2229] border border-white/5 rounded-xl p-4 flex justify-between items-center mb-4">
                      <div>
                        <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest">STAFF / TRAINER NAME</span>
                        <span className="text-xs text-white font-black block uppercase mt-0.5">
                          {selectedRecord.name}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest bg-zinc-200 text-zinc-700">
                        {selectedRecord.type}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CORRECTED PUNCH-IN</label>
                        <input
                          type="time"
                          required
                          value={corrCheckIn}
                          onChange={(e) => setCorrCheckIn(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">CORRECTED PUNCH-OUT</label>
                        <input
                          type="time"
                          value={corrCheckOut}
                          onChange={(e) => setCorrCheckOut(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">REASON FOR MANUAL CORRECTION</label>
                      <textarea
                        required
                        value={corrReason}
                        onChange={(e) => setCorrReason(e.target.value)}
                        placeholder="State reason for manual time adjustment..."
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
