"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X,
  Calendar, User, Activity, Dumbbell, Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Member {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
}

interface WorkoutPlan {
  id: number;
  name: string;
  difficulty: string;
  duration_weeks: number;
}

interface WorkoutAssignment {
  id: number;
  plan: number;
  plan_name?: string;
  member: number;
  member_name?: string;
  start_date: string;
  end_date: string | null;
  assigned_by: number | null;
  assigned_by_name?: string;
}

const formatApiErrors = (errors: any): string => {
  if (!errors) return "An unknown error occurred.";
  if (typeof errors === "string") return errors;
  
  if (Array.isArray(errors)) {
    return errors.map(err => formatApiErrors(err)).join(", ");
  }

  if (typeof errors === "object") {
    return Object.entries(errors)
      .map(([field, fieldErrors]) => {
        const name = field.replace(/_/g, " ").toUpperCase();
        let errorMsg = "";
        if (Array.isArray(fieldErrors)) {
          errorMsg = fieldErrors.map(e => typeof e === "object" ? formatApiErrors(e) : e).join(", ");
        } else if (typeof fieldErrors === "object") {
          errorMsg = formatApiErrors(fieldErrors);
        } else {
          errorMsg = String(fieldErrors);
        }
        return `${name}: ${errorMsg}`;
      })
      .join(" | ");
  }
  
  return String(errors);
};

export default function WorkoutAssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<WorkoutAssignment[]>([]);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer states
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view">(null);
  const [selectedAssignment, setSelectedAssignment] = useState<WorkoutAssignment | null>(null);

  // Form Fields
  const [planId, setPlanId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchData = async () => {
    try {
      // 1. Fetch Workout Plans
      const plansRes = await fetch("http://127.0.0.1:8000/api/workout-plans/");
      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setPlans(plansData);
      }

      // 2. Fetch Members
      const membersRes = await fetch("http://127.0.0.1:8000/api/members/");
      if (membersRes.ok) {
        const membersData = await membersRes.json();
        setMembers(membersData);
      }

      // 3. Fetch Assignments
      const assignmentsRes = await fetch("http://127.0.0.1:8000/api/workout-assignments/");
      if (assignmentsRes.ok) {
        const assignmentsData = await assignmentsRes.json();
        setAssignments(assignmentsData);
      }
    } catch (err) {
      console.warn("Backend API not reachable.", err);
      showToast("Backend offline or unreachable.", "warning");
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
      // Allow access for Master Admin and Trainers
      if (userObj?.username === "admin" || userObj?.role === "Master Admin" || userObj?.role === "Trainer") {
        setAuthorized(true);
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        // Let's assume general Dashboard access is enough for this simple check, or specific perm
        if (perms["Dashboard"]) {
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

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const handleOpenCreate = () => {
    setSelectedAssignment(null);
    setPlanId(plans.length > 0 ? plans[0].id.toString() : "");
    setMemberId(members.length > 0 ? members[0].id.toString() : "");
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate("");
    setPanelMode("create");
  };

  const handleOpenEdit = (assign: WorkoutAssignment) => {
    setSelectedAssignment(assign);
    setPlanId(assign.plan.toString());
    setMemberId(assign.member.toString());
    setStartDate(assign.start_date);
    setEndDate(assign.end_date || "");
    setPanelMode("edit");
  };

  const handleOpenView = (assign: WorkoutAssignment) => {
    setSelectedAssignment(assign);
    setPanelMode("view");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedUser = localStorage.getItem("mufi_user");
    const userObj = storedUser ? JSON.parse(storedUser) : null;
    const trainerId = userObj?.trainer_id || null; // Capture assigned_by from logged-in trainer

    const payload = {
      plan: parseInt(planId),
      member: parseInt(memberId),
      start_date: startDate,
      end_date: endDate || null,
      assigned_by: trainerId
    };

    try {
      let url = "http://127.0.0.1:8000/api/workout-assignments/";
      let method = "POST";

      if (panelMode === "edit" && selectedAssignment) {
        url = `http://127.0.0.1:8000/api/workout-assignments/${selectedAssignment.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(
          panelMode === "create" 
            ? "Workout plan assigned successfully!" 
            : "Assignment updated.", 
          "success"
        );
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(formatApiErrors(errors) || "Failed to commit assignment.", "error");
      }
    } catch (err) {
      console.error("API error submitting assignment:", err);
      showToast("Network error submitting assignment.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently cancel this workout plan assignment?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/workout-assignments/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Assignment removed successfully.", "success");
        fetchData();
      }
    } catch (err) {
      console.error("API error deleting assignment:", err);
      showToast("Network error removing assignment.", "error");
    }
  };

  const filteredAssignments = assignments.filter(a => {
    const query = searchQuery.toLowerCase();
    
    return (
      (a.plan_name && a.plan_name.toLowerCase().includes(query)) ||
      (a.member_name && a.member_name.toLowerCase().includes(query))
    );
  });

  if (loading) {
    return <GymLoader message="SYNCING WORKOUT ASSIGNMENTS" />;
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
        
        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND TRAINING PORTAL
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              WORKOUT ASSIGNMENTS
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-red-600 hover:bg-[#38bdf8] active:bg-[#0284c7] text-white font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(220,38,38,0.25)] hover:shadow-[0_0_25px_rgba(220,38,38,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>ASSIGN PLAN</span>
          </button>
        </div>

        {/* Search controls */}
        <div className="w-full flex flex-col sm:flex-row gap-4 mb-6">
          <div className="w-full max-w-md relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignments, plans, members..."
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
            />
          </div>
        </div>

        {/* Assignments list table */}
        {filteredAssignments.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            <div className="w-24 h-24 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center mb-6 shadow-inner text-zinc-400">
              <Dumbbell className="w-10 h-10 stroke-[1.25]" />
            </div>
            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO ACTIVE ASSIGNMENTS
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              No workout plans have been assigned to members yet. Use the action button above to link a training routine.
            </p>
          </motion.div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <table className="w-full border-collapse text-left min-w-[850px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-4 px-6">WORKOUT PLAN</th>
                  <th className="py-4 px-6">MEMBER</th>
                  <th className="py-4 px-6">ASSIGNED BY</th>
                  <th className="py-4 px-6">START DATE</th>
                  <th className="py-4 px-6">END DATE</th>
                  <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                {filteredAssignments.map(assign => (
                  <tr 
                    key={assign.id} 
                    className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200"
                  >
                    <td className="py-4.5 px-6 font-bold tracking-wide text-zinc-200 uppercase">
                      {assign.plan_name}
                    </td>
                    <td className="py-4.5 px-6 font-semibold text-[#38bdf8] uppercase">
                      {assign.member_name}
                    </td>
                    <td className="py-4.5 px-6 font-semibold text-zinc-400 uppercase">
                      {assign.assigned_by_name}
                    </td>
                    <td className="py-4.5 px-6 font-mono text-emerald-400">
                      {assign.start_date}
                    </td>
                    <td className="py-4.5 px-6 font-mono text-rose-400">
                      {assign.end_date || "N/A"}
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                      <button 
                        onClick={() => handleOpenView(assign)}
                        className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW ASSIGNMENT"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(assign)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="EDIT ASSIGNMENT"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(assign.id)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="DELETE ASSIGNMENT"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>

      {/* Sliding Drawer */}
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
              
              {/* Header */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "NEW ALLOCATION" : panelMode === "edit" ? "UPDATE ASSIGNMENT" : "ASSIGNMENT PROFILE"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "ASSIGN PLAN" : panelMode === "edit" ? "EDIT ASSIGNMENT" : "ASSIGNMENT PROFILE"}
                  </h3>
                </div>

                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {panelMode === "view" && selectedAssignment ? (
                  
                  /* Dossier detail view */
                  <div className="space-y-6 font-sans">
                    
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-[#38bdf8]/60 shadow-[0_0_15px_rgba(255,0,60,0.2)] flex items-center justify-center text-xl font-bold text-[#38bdf8]">
                        <Dumbbell className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-[#38bdf8] font-bold block tracking-wider mb-0.5">Workout Plan</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedAssignment.plan_name}</h4>
                      </div>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Assigned Member</span>
                      <div className="flex items-center gap-2 mt-1">
                        <User className="w-4 h-4 text-[#38bdf8]" />
                        <span className="text-xs font-bold text-zinc-200 uppercase">{selectedAssignment.member_name}</span>
                      </div>
                    </div>
                    
                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Assigned By</span>
                      <span className="text-xs text-zinc-300 font-medium block mt-0.5 uppercase">{selectedAssignment.assigned_by_name}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Start Date</span>
                        <span className="text-xs font-mono text-zinc-300 font-medium block mt-0.5">{selectedAssignment.start_date}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">End Date</span>
                        <span className="text-xs font-mono text-zinc-300 font-medium block mt-0.5">{selectedAssignment.end_date || "N/A"}</span>
                      </div>
                    </div>

                  </div>

                ) : (
                  
                  /* Form Input */
                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SELECT WORKOUT PLAN</label>
                      <select
                        value={planId}
                        onChange={(e) => setPlanId(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        <option value="">Select Plan...</option>
                        {plans.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.difficulty})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5 bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MEMBER RECIPIENT</label>
                      <select
                        value={memberId}
                        onChange={(e) => setMemberId(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        <option value="">Select Member...</option>
                        {members.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.first_name} {m.last_name} ({m.member_code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">START DATE</label>
                        <input
                          type="date"
                          required
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">END DATE (OPTIONAL)</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-red-600 hover:bg-[#38bdf8] active:bg-[#0284c7] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(220,38,38,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT ALLOCATION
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
