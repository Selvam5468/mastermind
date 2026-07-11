"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Apple, 
  Calendar, Package, User, FileText, CheckCircle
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

interface MembershipPackage {
  id: number;
  package_name: string;
}

interface DietPlan {
  id: number;
  plan_name: string;
}

interface DietAssignment {
  id: number;
  diet_plan: number;
  diet_plan_name?: string;
  member: number | null;
  member_name?: string;
  member_code?: string;
  package: number | null;
  package_name?: string;
  assigned_date: string;
  end_date: string | null;
  status: "Active" | "Inactive" | "Completed";
  notes: string;
  created_at?: string;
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

export default function DietAssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<DietAssignment[]>([]);
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Member" | "Package">("All");

  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer states
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view">(null);
  const [selectedAssignment, setSelectedAssignment] = useState<DietAssignment | null>(null);

  // Form Fields
  const [dietPlan, setDietPlan] = useState("");
  const [assignmentScope, setAssignmentScope] = useState<"Member" | "Package">("Member");
  const [associatedMember, setAssociatedMember] = useState("");
  const [associatedPackage, setAssociatedPackage] = useState("");
  const [assignedDate, setAssignedDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive" | "Completed">("Active");
  const [notes, setNotes] = useState("");

  const fetchData = async () => {
    try {
      // 1. Fetch Diet Plans
      const plansRes = await fetch("http://127.0.0.1:8000/api/diets/");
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

      // 3. Fetch Packages
      const packagesRes = await fetch("http://127.0.0.1:8000/api/packages/");
      if (packagesRes.ok) {
        const packagesData = await packagesRes.json();
        setPackages(packagesData);
      }

      // 4. Fetch Assignments
      const assignmentsRes = await fetch("http://127.0.0.1:8000/api/diet-assignments/");
      if (assignmentsRes.ok) {
        const assignmentsData = await assignmentsRes.json();
        setAssignments(assignmentsData);
      }
    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo assignments.", err);
      showToast("Backend offline. Loading local demo assignments data.", "warning");

      setPlans([
        { id: 1, plan_name: "Standard Weight Loss Plan" },
        { id: 2, plan_name: "Rahul Sharma - Custom Bulk" }
      ]);

      setMembers([
        { id: 10, first_name: "Rahul", last_name: "Sharma", member_code: "MUFI-MEM-0010" },
        { id: 11, first_name: "Priya", last_name: "Patel", member_code: "MUFI-MEM-0011" }
      ]);

      setPackages([
        { id: 1, package_name: "Fat Loss Gold Package" },
        { id: 2, package_name: "Strength Training Plan" }
      ]);

      setAssignments([
        {
          id: 1,
          diet_plan: 1,
          diet_plan_name: "Standard Weight Loss Plan",
          member: null,
          package: 1,
          package_name: "Fat Loss Gold Package",
          assigned_date: "2026-06-01",
          end_date: "2026-09-01",
          status: "Active",
          notes: "Assigned collectively to all members enrolled in the Gold Fat Loss package."
        },
        {
          id: 2,
          diet_plan: 2,
          diet_plan_name: "Rahul Sharma - Custom Bulk",
          member: 10,
          member_name: "Rahul Sharma",
          member_code: "MUFI-MEM-0010",
          package: null,
          assigned_date: "2026-06-04",
          end_date: "2026-08-04",
          status: "Active",
          notes: "Custom calorie loading layout for Rahul's muscle gain goal."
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
        
        if (perms["Diet Management/Diet Assignment"]?.includes("View") || perms["Diet Management"]?.includes("View")) {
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
    setDietPlan(plans.length > 0 ? plans[0].id.toString() : "");
    setAssignmentScope("Member");
    setAssociatedMember(members.length > 0 ? members[0].id.toString() : "");
    setAssociatedPackage("");
    setAssignedDate(new Date().toISOString().split('T')[0]);
    setEndDate("");
    setStatus("Active");
    setNotes("");
    setPanelMode("create");
  };

  const handleOpenEdit = (assign: DietAssignment) => {
    setSelectedAssignment(assign);
    setDietPlan(assign.diet_plan.toString());
    setAssignmentScope(assign.package ? "Package" : "Member");
    setAssociatedMember(assign.member ? assign.member.toString() : "");
    setAssociatedPackage(assign.package ? assign.package.toString() : "");
    setAssignedDate(assign.assigned_date);
    setEndDate(assign.end_date || "");
    setStatus(assign.status);
    setNotes(assign.notes);
    setPanelMode("edit");
  };

  const handleOpenView = (assign: DietAssignment) => {
    setSelectedAssignment(assign);
    setPanelMode("view");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      diet_plan: parseInt(dietPlan),
      member: assignmentScope === "Member" && associatedMember ? parseInt(associatedMember) : null,
      package: assignmentScope === "Package" && associatedPackage ? parseInt(associatedPackage) : null,
      assigned_date: assignedDate,
      end_date: endDate || null,
      status,
      notes
    };

    try {
      let url = "http://127.0.0.1:8000/api/diet-assignments/";
      let method = "POST";

      if (panelMode === "edit" && selectedAssignment) {
        url = `http://127.0.0.1:8000/api/diet-assignments/${selectedAssignment.id}/`;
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
            ? "Diet chart assigned successfully!" 
            : "Diet assignment updated.", 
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
      // Offline fallback
      const planObj = plans.find(p => p.id.toString() === dietPlan);
      const memberObj = members.find(m => m.id.toString() === associatedMember);
      const pkgObj = packages.find(pkg => pkg.id.toString() === associatedPackage);

      if (panelMode === "create") {
        const dummy: DietAssignment = {
          id: Date.now(),
          diet_plan: parseInt(dietPlan),
          diet_plan_name: planObj ? planObj.plan_name : "Unknown Plan",
          member: assignmentScope === "Member" && associatedMember ? parseInt(associatedMember) : null,
          member_name: assignmentScope === "Member" && memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          member_code: assignmentScope === "Member" && memberObj ? memberObj.member_code : undefined,
          package: assignmentScope === "Package" && associatedPackage ? parseInt(associatedPackage) : null,
          package_name: assignmentScope === "Package" && pkgObj ? pkgObj.package_name : undefined,
          assigned_date: assignedDate,
          end_date: endDate || null,
          status,
          notes
        };
        setAssignments([dummy, ...assignments]);
        showToast("Offline: assignment created in local memory.", "success");
      } else if (panelMode === "edit" && selectedAssignment) {
        setAssignments(assignments.map(a => a.id === selectedAssignment.id ? {
          ...a,
          diet_plan: parseInt(dietPlan),
          diet_plan_name: planObj ? planObj.plan_name : "Unknown Plan",
          member: assignmentScope === "Member" && associatedMember ? parseInt(associatedMember) : null,
          member_name: assignmentScope === "Member" && memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          member_code: assignmentScope === "Member" && memberObj ? memberObj.member_code : undefined,
          package: assignmentScope === "Package" && associatedPackage ? parseInt(associatedPackage) : null,
          package_name: assignmentScope === "Package" && pkgObj ? pkgObj.package_name : undefined,
          assigned_date: assignedDate,
          end_date: endDate || null,
          status,
          notes
        } : a));
        showToast("Offline: assignment updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently cancel this diet assignment?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/diet-assignments/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Assignment removed successfully.", "success");
        fetchData();
      }
    } catch (err) {
      console.error("API error deleting assignment:", err);
      setAssignments(assignments.filter(a => a.id !== id));
      showToast("Offline: assignment removed from local memory.", "success");
    }
  };

  const filteredAssignments = assignments.filter(a => {
    const query = searchQuery.toLowerCase();
    
    const matchesSearch = 
      (a.diet_plan_name && a.diet_plan_name.toLowerCase().includes(query)) ||
      (a.member_name && a.member_name.toLowerCase().includes(query)) ||
      (a.member_code && a.member_code.toLowerCase().includes(query)) ||
      (a.package_name && a.package_name.toLowerCase().includes(query));

    const matchesType = filterType === "All" ||
      (filterType === "Member" && a.member !== null) ||
      (filterType === "Package" && a.package !== null);

    return matchesSearch && matchesType;
  });

  if (loading) {
    return <GymLoader message="SYNCING DIET ASSIGNMENTS" />;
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
              MASTER MIND DISTRIBUTION PORTAL
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              DIET ASSIGNMENTS
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>ASSIGN DIET CHART</span>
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
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-zinc-950/80 border border-zinc-900 text-xs text-zinc-300 px-4 py-3 rounded-lg outline-none cursor-pointer focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 transition-all"
            >
              <option value="All">All Assignments</option>
              <option value="Member">Individual Member-wise</option>
              <option value="Package">Collective Package-wise</option>
            </select>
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
              <Calendar className="w-10 h-10 stroke-[1.25]" />
            </div>
            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO ACTIVE ASSIGNMENTS
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              Diet plan cards have not been assigned to any member accounts or group packages yet. Use the action button above to link nutrition routines.
            </p>
          </motion.div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <table className="w-full border-collapse text-left min-w-[850px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-4 px-6">DIET PLAN</th>
                  <th className="py-4 px-6">SCOPE</th>
                  <th className="py-4 px-6">ASSIGNED TO</th>
                  <th className="py-4 px-6">START DATE</th>
                  <th className="py-4 px-6">EXPIRY DATE</th>
                  <th className="py-4 px-6">STATUS</th>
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
                      {assign.diet_plan_name}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        assign.package 
                          ? "bg-blue-950/30 border border-blue-800/30 text-blue-400" 
                          : "bg-amber-950/30 border border-amber-800/30 text-amber-400"
                      }`}>
                        {assign.package ? <Package className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {assign.package ? "Package" : "Member"}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 font-semibold text-zinc-300">
                      {assign.package ? (
                        <span className="uppercase text-blue-400">{assign.package_name}</span>
                      ) : (
                        <span>{assign.member_name} <span className="text-[9px] text-zinc-500">({assign.member_code})</span></span>
                      )}
                    </td>
                    <td className="py-4.5 px-6 font-mono text-zinc-400">
                      {assign.assigned_date}
                    </td>
                    <td className="py-4.5 px-6 font-mono text-zinc-400">
                      {assign.end_date || "Continuous"}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        assign.status === "Active" 
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                          : assign.status === "Completed"
                          ? "bg-blue-950/40 border border-blue-800/40 text-blue-400"
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          assign.status === "Active" ? "bg-emerald-400 animate-ping" : assign.status === "Completed" ? "bg-blue-400" : "bg-zinc-600"
                        }`} />
                        {assign.status}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                      <button 
                        onClick={() => handleOpenView(assign)}
                        className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW DOSSIER"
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
                        title="CANCEL ASSIGNMENT"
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
                    {panelMode === "create" ? "INGEST ALLOCATION" : panelMode === "edit" ? "COMMIT ASSIGNMENT" : "ALLOCATION FILE"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "ASSIGN DIET CHART" : panelMode === "edit" ? "EDIT ASSIGNMENT" : "ASSIGNMENT PROFILE"}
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
                        <Calendar className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-[#38bdf8] font-bold block tracking-wider mb-0.5">Assigned Diet Chart</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedAssignment.diet_plan_name}</h4>
                      </div>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Assignment Target</span>
                      <div className="flex items-center gap-2 mt-1">
                        {selectedAssignment.package ? (
                          <>
                            <Package className="w-4 h-4 text-blue-400" />
                            <span className="text-xs font-bold text-blue-400 uppercase">Package: {selectedAssignment.package_name}</span>
                          </>
                        ) : (
                          <>
                            <User className="w-4 h-4 text-[#38bdf8]" />
                            <span className="text-xs font-bold text-zinc-200 uppercase">Member: {selectedAssignment.member_name} ({selectedAssignment.member_code})</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Assigned Date</span>
                        <span className="text-xs font-mono text-zinc-300 font-medium block mt-0.5">{selectedAssignment.assigned_date}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Expiry Date</span>
                        <span className="text-xs font-mono text-zinc-300 font-medium block mt-0.5">{selectedAssignment.end_date || "Continuous/Ongoing"}</span>
                      </div>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Status</span>
                      <span className="text-xs text-zinc-300 font-medium block mt-0.5 uppercase">{selectedAssignment.status}</span>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Notes / Instructions</span>
                      <p className="text-xs text-zinc-300 font-medium leading-relaxed mt-0.5 uppercase">{selectedAssignment.notes || "No notes registered."}</p>
                    </div>

                  </div>

                ) : (
                  
                  /* Form Input */
                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SELECT DIET PLAN</label>
                      <select
                        value={dietPlan}
                        onChange={(e) => setDietPlan(e.target.value)}
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        <option value="">Select Plan...</option>
                        {plans.map(p => (
                          <option key={p.id} value={p.id}>{p.plan_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ASSIGNMENT TYPE</label>
                        <select
                          value={assignmentScope}
                          onChange={(e) => setAssignmentScope(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="Member">Individual Member-wise</option>
                          <option value="Package">Group Package-wise</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">STATUS</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    {assignmentScope === "Member" ? (
                      <div className="space-y-1.5 bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MEMBER RECIPIENT</label>
                        <select
                          value={associatedMember}
                          onChange={(e) => setAssociatedMember(e.target.value)}
                          required={assignmentScope === "Member"}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="">Select Member...</option>
                          {members.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.first_name} {m.last_name} ({m.member_code})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1.5 bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PACKAGE RECIPIENT</label>
                        <select
                          value={associatedPackage}
                          onChange={(e) => setAssociatedPackage(e.target.value)}
                          required={assignmentScope === "Package"}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="">Select Package...</option>
                          {packages.map(pkg => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.package_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ASSIGNED DATE</label>
                        <input
                          type="date"
                          required
                          value={assignedDate}
                          onChange={(e) => setAssignedDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">END DATE (OPTIONAL)</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">NOTES / SPECIFIC DIRECTIVES</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Register specific instructions (e.g., drink 4L water, avoid sugars)..."
                        rows={3}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT DIET ALLOCATION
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
