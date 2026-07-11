"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Calendar, FileText, Download, Filter, Search, 
  ChevronLeft, Fingerprint, RefreshCw, AlertCircle, HelpCircle
} from "lucide-react";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";

interface Member {
  id: number;
  member_code: string;
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  profile_picture: string | null;
  status: string;
}

interface Trainer {
  id: number;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  gender?: string;
  profile_picture?: string | null;
  status: string;
}

interface StaffUser {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  date_of_birth: string | null;
  gender?: string;
  profile_picture?: string | null;
  status: string;
}

interface AttendanceLog {
  id: number;
  entity_id: number;
  date: string;
  status: string;
}

export default function ConsolidatedSheetPage() {
  const router = useRouter();

  // Filters
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filterRole, setFilterRole] = useState<"All" | "Member" | "Trainer" | "Staff">("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Entities and Attendances lists
  const [members, setMembers] = useState<Member[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [memberAtt, setMemberAtt] = useState<AttendanceLog[]>([]);
  const [trainerAtt, setTrainerAtt] = useState<AttendanceLog[]>([]);
  const [staffAtt, setStaffAtt] = useState<AttendanceLog[]>([]);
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
      // 1. Fetch active members
      const memRes = await fetch("http://127.0.0.1:8000/api/members/");
      const membersData = memRes.ok ? await memRes.json() : [];
      setMembers(membersData);

      // 2. Fetch active trainers
      const trRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      const trainersData = trRes.ok ? await trRes.json() : [];
      setTrainers(trainersData.filter((t: any) => t.first_name !== "ALL"));

      // 3. Fetch active staff users
      const stRes = await fetch("http://127.0.0.1:8000/api/users/");
      const staffData = stRes.ok ? await stRes.json() : [];
      setStaff(staffData);

      // 4. Fetch Member Attendance logs
      const memAttRes = await fetch("http://127.0.0.1:8000/api/member-attendance/");
      const memAttData = memAttRes.ok ? await memAttRes.json() : [];
      setMemberAtt(memAttData.map((d: any) => ({
        id: d.id,
        entity_id: d.member,
        date: d.date,
        status: d.status
      })));

      // 5. Fetch Trainer Attendance logs
      const trAttRes = await fetch("http://127.0.0.1:8000/api/trainer-attendance/");
      const trAttData = trAttRes.ok ? await trAttRes.json() : [];
      setTrainerAtt(trAttData.map((d: any) => ({
        id: d.id,
        entity_id: d.trainer,
        date: d.date,
        status: d.status
      })));

      // 6. Fetch Staff Attendance logs
      const stAttRes = await fetch("http://127.0.0.1:8000/api/staff-attendance/");
      const stAttData = stAttRes.ok ? await stAttRes.json() : [];
      setStaffAtt(stAttData.map((d: any) => ({
        id: d.id,
        entity_id: d.user,
        date: d.date,
        status: d.status
      })));

    } catch (e) {
      console.warn("Backend offline, utilizing mock sheet records.");
      // Fallback presets
      setMembers([
        { id: 1, member_code: "MUFI-MEM-0001", first_name: "Bruce", last_name: "Wayne", date_of_birth: "1985-04-17", gender: "Male", profile_picture: null, status: "Active" },
        { id: 2, member_code: "MUFI-MEM-0002", first_name: "Diana", last_name: "Prince", date_of_birth: "1990-09-22", gender: "Female", profile_picture: null, status: "Active" }
      ]);
      setTrainers([
        { id: 1, first_name: "Chris", last_name: "Bumstead", date_of_birth: "1994-02-02", status: "Active" }
      ]);
      setStaff([
        { id: 1, first_name: "Selvam", last_name: "Admin", username: "selvam", date_of_birth: "1988-08-08", status: "Active" }
      ]);

      const todayStr = new Date().toISOString().split('T')[0];
      setMemberAtt([
        { id: 1, entity_id: 1, date: todayStr, status: "Present" }
      ]);
      setTrainerAtt([
        { id: 1, entity_id: 1, date: todayStr, status: "Present" }
      ]);
      setStaffAtt([
        { id: 1, entity_id: 1, date: todayStr, status: "Late Arrival" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Default dates to current week range (last 5 days) for visual clarity
    const now = new Date();
    const past = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);
    setFromDate(past.toISOString().split('T')[0]);
    setToDate(now.toISOString().split('T')[0]);
    fetchData();
  }, []);

  const calculateAge = (dobString: string | null) => {
    if (!dobString) return "—";
    try {
      const birthDate = new Date(dobString);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age > 0 ? age : "—";
    } catch {
      return "—";
    }
  };

  const getDatesInRange = (startStr: string, endStr: string) => {
    const dates: string[] = [];
    if (!startStr || !endStr) return dates;
    try {
      const start = new Date(startStr);
      const end = new Date(endStr);
      const curr = new Date(start);
      let count = 0;
      // Cap at 31 columns to ensure table stays readable and doesn't lock rendering
      while (curr <= end && count < 31) {
        dates.push(curr.toISOString().split('T')[0]);
        curr.setDate(curr.getDate() + 1);
        count++;
      }
    } catch (e) {
      console.error(e);
    }
    return dates;
  };

  const formatDateHeader = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const day = String(date.getDate()).padStart(2, "0");
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const month = date.toLocaleDateString("en-US", { month: "short" });
      return { day, dayName, month };
    } catch {
      return { day: "", dayName: "", month: "" };
    }
  };

  // Generate date list columns
  const dateList = getDatesInRange(fromDate, toDate);

  // Assemble people with attendance mapping matrix
  const assemblePeople = () => {
    const allPeople: any[] = [];

    // 1. Members
    if (filterRole === "All" || filterRole === "Member") {
      members.forEach(m => {
        const name = `${m.first_name} ${m.last_name}`;
        if (searchQuery && !name.toLowerCase().includes(searchQuery.toLowerCase())) return;

        const attMap: Record<string, string> = {};
        memberAtt.forEach(att => {
          if (att.entity_id === m.id) {
            attMap[att.date] = att.status;
          }
        });

        allPeople.push({
          id: `Member-${m.id}`,
          name,
          role: "Member",
          profile_picture: m.profile_picture || "",
          gender: m.gender || "Male",
          age: calculateAge(m.date_of_birth),
          attendanceMap: attMap
        });
      });
    }

    // 2. Trainers
    if (filterRole === "All" || filterRole === "Trainer") {
      trainers.forEach(t => {
        const name = `${t.first_name} ${t.last_name}`;
        if (searchQuery && !name.toLowerCase().includes(searchQuery.toLowerCase())) return;

        const attMap: Record<string, string> = {};
        trainerAtt.forEach(att => {
          if (att.entity_id === t.id) {
            attMap[att.date] = att.status;
          }
        });

        allPeople.push({
          id: `Trainer-${t.id}`,
          name,
          role: "Trainer",
          profile_picture: t.profile_picture || "",
          gender: t.gender || "Male",
          age: calculateAge(t.date_of_birth),
          attendanceMap: attMap
        });
      });
    }

    // 3. Staff
    if (filterRole === "All" || filterRole === "Staff") {
      staff.forEach(s => {
        const name = `${s.first_name} ${s.last_name}`;
        if (searchQuery && !name.toLowerCase().includes(searchQuery.toLowerCase())) return;

        const attMap: Record<string, string> = {};
        staffAtt.forEach(att => {
          if (att.entity_id === s.id) {
            attMap[att.date] = att.status;
          }
        });

        allPeople.push({
          id: `Staff-${s.id}`,
          name,
          role: "Staff",
          profile_picture: s.profile_picture || "",
          gender: s.gender || "Male",
          age: calculateAge(s.date_of_birth),
          attendanceMap: attMap
        });
      });
    }

    return allPeople;
  };

  const filteredPeople = assemblePeople();

  const handleExportCSV = () => {
    try {
      const headers = ["S.NO", "NAME", "AGE", "GENDER", ...dateList];
      const csvRows = [headers.join(",")];

      filteredPeople.forEach((p, idx) => {
        const row = [
          idx + 1,
          `"${p.name}"`,
          p.age,
          p.gender,
          ...dateList.map(d => {
            const status = p.attendanceMap[d];
            return status ? (status === "Present" || status === "Late Arrival" || status === "Early Departure" ? "Present" : "Absent") : "Absent";
          })
        ];
        csvRows.push(row.join(","));
      });

      const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.setAttribute("href", url);
      a.setAttribute("download", `consolidated_attendance_landscape_${fromDate}_to_${toDate}.csv`);
      a.click();
      showToast("Consolidated Landscape Attendance CSV downloaded!", "success");
    } catch (e) {
      showToast("Failed to compile CSV data.", "error");
    }
  };

  const handlePrintSheet = () => {
    const printWin = window.open("", "_blank");
    if (!printWin) return;

    printWin.document.write(`
      <html>
        <head>
          <title>Landscape Attendance Sheet - MASTER MIND</title>
          <style>
            @page { size: landscape; margin: 15mm; }
            body { font-family: sans-serif; padding: 20px; color: #1f2937; margin: 0; }
            h1 { text-align: center; text-transform: uppercase; letter-spacing: 0.1em; color: #ef4444; margin: 0; }
            h3 { text-align: center; color: #6b7280; font-weight: normal; margin-top: 5px; margin-bottom: 25px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 11px; }
            th { background-color: #f3f4f6; padding: 8px; text-transform: uppercase; border: 1px solid #d1d5db; font-size: 9px; text-align: center; }
            th.left { text-align: left; }
            td { padding: 8px; border: 1px solid #d1d5db; text-align: center; }
            td.left { text-align: left; font-weight: bold; }
            .badge-p { color: #10b981; font-weight: bold; }
            .badge-a { color: #ef4444; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>MASTER MIND Fitness Studio</h1>
          <h3>Landscape Attendance Matrix Register (${fromDate} to ${toDate})</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 40px;">S.No</th>
                <th style="width: 50px;">Profile</th>
                <th class="left">Name</th>
                <th>Age</th>
                <th>Gender</th>
                ${dateList.map(d => {
                  const header = formatDateHeader(d);
                  return `
                    <th>
                      <div>${header.day}/${header.dayName.toUpperCase()}/${header.month.toUpperCase()}</div>
                    </th>
                  `;
                }).join("")}
              </tr>
            </thead>
            <tbody>
              ${filteredPeople.map((p, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td>
                    ${p.profile_picture ? `
                      <img src="${p.profile_picture}" style="width: 24px; height: 24px; border-radius: 50%; object-fit: cover;" />
                    ` : `
                      <div style="width: 24px; height: 24px; border-radius: 50%; background-color: #ef4444; color: white; display: inline-flex; items-center; justify-content: center; font-size: 10px; font-weight: bold; line-height: 24px; text-transform: uppercase;">
                        ${p.name[0]}
                      </div>
                    `}
                  </td>
                  <td class="left">${p.name.toUpperCase()}</td>
                  <td>${p.age}</td>
                  <td>${p.gender}</td>
                  ${dateList.map(d => {
                    const status = p.attendanceMap[d];
                    const isPresent = status === "Present" || status === "Late Arrival" || status === "Early Departure";
                    return isPresent ? `<td class="badge-p">P</td>` : `<td class="badge-a">A</td>`;
                  }).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWin.document.close();
    showToast("Opening Print Dialogue in Landscape orientation...", "success");
  };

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
              <Calendar className="w-8 h-8 text-[#38bdf8]" />
              <span>LANDSCAPE REGISTER SHEET</span>
            </h1>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handlePrintSheet}
              className="flex items-center justify-center gap-2 bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all duration-300 cursor-pointer shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>EXPORT PDF</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-[#0ea5e9] text-white font-bold text-xs uppercase tracking-widest rounded-lg px-4 py-3.5 transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT EXCEL</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[#262932]/70 border border-white/5 rounded-2xl p-6 shadow-sm mb-6 space-y-4">
          <h3 className="text-xs font-black uppercase text-white tracking-wider border-b border-white/5/50 pb-2 flex items-center gap-2">
            <Filter className="w-4.5 h-4.5 text-[#38bdf8]" />
            <span>Search & Date Range Filters</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">FROM DATE</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-3.5 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">TO DATE</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-3.5 text-xs text-white outline-none font-semibold focus:border-[#38bdf8]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">ROLE SELECTOR</label>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value as any)}
                className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-3.5 text-xs text-white outline-none cursor-pointer font-bold focus:border-[#38bdf8]"
              >
                <option value="All">All Profiles</option>
                <option value="Member">Gym Members</option>
                <option value="Trainer">Coaches / Trainers</option>
                <option value="Staff">Staff Management</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">SEARCH NAME</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Bruce Wayne"
                  className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-0 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white outline-none font-semibold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Landscape table registry matrix */}
        {filteredPeople.length === 0 ? (
          <div className="w-full bg-[#262932]/70 border border-white/50 shadow-md rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
            <HelpCircle className="w-16 h-16 text-zinc-300 mb-4 animate-pulse" />
            <h3 className="text-sm font-bold tracking-widest text-white uppercase mb-2">
              NO MATCHING ARCHIVES
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0 font-medium">
              No consolidated logs matched the current search criteria.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-white/5 bg-[#262932]/70 shadow-md scrollbar-thin scrollbar-thumb-zinc-300">
            <table className="w-full border-collapse text-left text-xs min-w-max">
              <thead>
                <tr className="border-b border-white/5 bg-[#1f2229] text-zinc-400 uppercase tracking-widest text-[9px] font-black select-none">
                  <th className="py-4 px-5 text-center w-[50px]">S.No</th>
                  <th className="py-4 px-5 w-[100px] text-center">Profile Image</th>
                  <th className="py-4 px-5 min-w-[150px]">Name</th>
                  <th className="py-4 px-5 text-center w-[60px]">Age</th>
                  <th className="py-4 px-5 text-center w-[80px]">Gender</th>
                  
                  {/* Dynamic Date Columns */}
                  {dateList.map(date => {
                    const header = formatDateHeader(date);
                    return (
                      <th key={date} className="py-3 px-4 text-center border-l border-white/5/80 min-w-[110px]">
                        <div className="text-[10px] font-black text-white leading-tight">
                          {header.day}/{header.dayName.toUpperCase()}/{header.month.toUpperCase()}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-white">
                {filteredPeople.map((person, idx) => (
                  <tr key={person.id} className="hover:bg-[#38bdf8]/5 transition-colors duration-150">
                    {/* S.No */}
                    <td className="py-4 px-5 text-center font-mono font-bold text-zinc-400">
                      {idx + 1}
                    </td>
                    
                    {/* Profile Image */}
                    <td className="py-4 px-5">
                      <div className="flex justify-center">
                        <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                          <div className="w-12 h-12 rounded-full overflow-hidden border border-white/5 bg-[#262932] flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                            {person.profile_picture ? (
                              <img src={person.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-[11px] font-black text-white shadow-md shadow-[#38bdf8]/10 uppercase">
                                {person.name[0]}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Name */}
                    <td className="py-4 px-5 font-bold uppercase text-[#0f172a]">
                      {person.name}
                    </td>

                    {/* Age */}
                    <td className="py-4 px-5 text-center font-mono font-bold text-zinc-400">
                      {person.age}
                    </td>

                    {/* Gender */}
                    <td className="py-4 px-5 text-center font-bold uppercase text-[10px] text-zinc-400">
                      {person.gender}
                    </td>

                    {/* Daily Attendance Punches */}
                    {dateList.map(date => {
                      const status = person.attendanceMap[date];
                      const isPresent = status === "Present" || status === "Late Arrival" || status === "Early Departure";
                      return (
                        <td key={date} className="py-3 px-4 text-center border-l border-white/5/80 min-w-[110px] font-semibold">
                          <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                            isPresent
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                              : "bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/30"
                          }`} title={status || "No log registered"}>
                            {isPresent ? "Present" : "Absent"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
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
