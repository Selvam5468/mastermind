"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  TrendingUp, Search, Calendar, Package, User, 
  Apple, ClipboardList, Info, BarChart2, PieChart, ShieldAlert
} from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface DietPlan {
  id: number;
  plan_name: string;
  is_template: boolean;
  calories_target: number;
  protein_grams: number;
  carbs_grams: number;
  fats_grams: number;
}

interface DietAssignment {
  id: number;
  diet_plan: number;
  diet_plan_name?: string;
  member: number | null;
  member_name?: string;
  member_code?: string;
  member_gender?: string; // Loaded from member profile
  package: number | null;
  package_name?: string;
  assigned_date: string;
  end_date: string | null;
  status: "Active" | "Inactive" | "Completed";
}

interface Member {
  id: number;
  first_name: string;
  last_name: string;
  gender: string;
  member_code: string;
}

export default function DietReportsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<DietAssignment[]>([]);
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<"All" | "Male" | "Female">("All");

  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  const fetchData = async () => {
    try {
      // 1. Fetch Plans
      const plansRes = await fetch("http://127.0.0.1:8000/api/diets/");
      let plansData: DietPlan[] = [];
      if (plansRes.ok) {
        plansData = await plansRes.json();
        setPlans(plansData);
      }

      // 2. Fetch Members
      const membersRes = await fetch("http://127.0.0.1:8000/api/members/");
      let membersData: Member[] = [];
      if (membersRes.ok) {
        membersData = await membersRes.json();
        setMembers(membersData);
      }

      // 3. Fetch Assignments
      const assignmentsRes = await fetch("http://127.0.0.1:8000/api/diet-assignments/");
      if (assignmentsRes.ok) {
        const assignmentsData = await assignmentsRes.json();
        
        // Map member gender to assignments
        const mapped = assignmentsData.map((a: any) => {
          const m = membersData.find(mem => mem.id === a.member);
          return {
            ...a,
            member_gender: m ? m.gender : "Other"
          };
        });

        setAssignments(mapped);
      }
    } catch (err) {
      console.warn("Backend API offline. Loading local demo audit reports.", err);
      showToast("Backend offline. Loading local demo reporting charts.", "warning");

      setPlans([
        { id: 1, plan_name: "Standard Weight Loss Plan", is_template: true, calories_target: 1400, protein_grams: 110, carbs_grams: 130, fats_grams: 40 },
        { id: 2, plan_name: "Rahul Sharma - Custom Bulk", is_template: false, calories_target: 2800, protein_grams: 180, carbs_grams: 320, fats_grams: 70 },
        { id: 3, plan_name: "Endurance Athlete Fueling", is_template: true, calories_target: 2400, protein_grams: 140, carbs_grams: 300, fats_grams: 65 }
      ]);

      setMembers([
        { id: 10, first_name: "Rahul", last_name: "Sharma", gender: "Male", member_code: "MUFI-MEM-0010" },
        { id: 11, first_name: "Priya", last_name: "Patel", gender: "Female", member_code: "MUFI-MEM-0011" }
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
          status: "Active"
        },
        {
          id: 2,
          diet_plan: 2,
          diet_plan_name: "Rahul Sharma - Custom Bulk",
          member: 10,
          member_name: "Rahul Sharma",
          member_code: "MUFI-MEM-0010",
          member_gender: "Male",
          package: null,
          assigned_date: "2026-06-04",
          end_date: "2026-08-04",
          status: "Active"
        },
        {
          id: 3,
          diet_plan: 1,
          diet_plan_name: "Standard Weight Loss Plan",
          member: 11,
          member_name: "Priya Patel",
          member_code: "MUFI-MEM-0011",
          member_gender: "Female",
          package: null,
          assigned_date: "2026-05-15",
          end_date: "2026-07-15",
          status: "Active"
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
        
        if (perms["Diet Management/Diet Reports"]?.includes("View") || perms["Diet Management"]?.includes("View")) {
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

  // Compute reporting aggregates
  const activeAssignmentsCount = assignments.filter(a => a.status === "Active").length;
  const packageAssignmentsCount = assignments.filter(a => a.package !== null).length;
  const individualAssignmentsCount = assignments.filter(a => a.member !== null).length;

  const totalTemplatesCount = plans.filter(p => p.is_template).length;
  const totalCustomPlansCount = plans.filter(p => !p.is_template).length;

  // Calorie Distribution mapping
  const lowCaloriePlans = plans.filter(p => p.calories_target < 1800).length;
  const midCaloriePlans = plans.filter(p => p.calories_target >= 1800 && p.calories_target <= 2400).length;
  const highCaloriePlans = plans.filter(p => p.calories_target > 2400).length;

  const filteredHistory = assignments.filter(a => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      (a.diet_plan_name && a.diet_plan_name.toLowerCase().includes(query)) ||
      (a.member_name && a.member_name.toLowerCase().includes(query)) ||
      (a.member_code && a.member_code.toLowerCase().includes(query)) ||
      (a.package_name && a.package_name.toLowerCase().includes(query));

    const matchesGender = genderFilter === "All" ||
      (a.member_gender && a.member_gender === genderFilter);

    return matchesSearch && matchesGender;
  });

  if (loading) {
    return <GymLoader message="SYNCING DIET REPORTING LOGS" />;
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
        
        {/* Title */}
        <div className="mb-8">
          <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
            MASTER MIND NUTRITION METRICS
          </span>
          <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
            DIET AUDIT REPORTS
          </h1>
        </div>

        {/* Dashboard Widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          {/* Active Assignments */}
          <div className="glassmorphism rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center text-[#38bdf8]">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[7px] text-zinc-500 block tracking-widest uppercase font-bold">Active Allocations</span>
              <span className="text-2xl font-black font-mono block mt-1">{activeAssignmentsCount}</span>
            </div>
          </div>

          {/* Individual vs Package */}
          <div className="glassmorphism rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[7px] text-zinc-500 block tracking-widest uppercase font-bold">Group vs Member</span>
              <span className="text-sm font-bold block mt-1 uppercase">
                {packageAssignmentsCount} Pkg / {individualAssignmentsCount} Ind
              </span>
            </div>
          </div>

          {/* Total Templates */}
          <div className="glassmorphism rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center text-[#38bdf8]">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[7px] text-zinc-500 block tracking-widest uppercase font-bold">Standard Templates</span>
              <span className="text-2xl font-black font-mono block mt-1">{totalTemplatesCount}</span>
            </div>
          </div>

          {/* Custom Copied charts */}
          <div className="glassmorphism rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Apple className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[7px] text-zinc-500 block tracking-widest uppercase font-bold">Member Custom Plans</span>
              <span className="text-2xl font-black font-mono block mt-1">{totalCustomPlansCount}</span>
            </div>
          </div>

        </div>

        {/* Visual Charts section using custom styled CSS bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          {/* Calorie Targets distribution */}
          <div className="glassmorphism rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
              <BarChart2 className="w-4 h-4 text-[#38bdf8]" />
              <h3 className="text-xs font-black tracking-widest uppercase text-zinc-100">DIET PLAN CALORIE TARGET DENSITY</h3>
            </div>

            <div className="space-y-4 pt-2">
              
              {/* Low Calorie */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                  <span>Deficit Targets (&lt; 1800 kcal)</span>
                  <span className="font-mono text-zinc-300">{lowCaloriePlans} Plans</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full" 
                    style={{ width: `${plans.length > 0 ? (lowCaloriePlans / plans.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Maintenance */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                  <span>Maintenance (1800 - 2400 kcal)</span>
                  <span className="font-mono text-zinc-300">{midCaloriePlans} Plans</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#38bdf8] rounded-full" 
                    style={{ width: `${plans.length > 0 ? (midCaloriePlans / plans.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Surplus bulk */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                  <span>Surplus Bulk (&gt; 2400 kcal)</span>
                  <span className="font-mono text-zinc-300">{highCaloriePlans} Plans</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#38bdf8] rounded-full" 
                    style={{ width: `${plans.length > 0 ? (highCaloriePlans / plans.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Allocation Distribution */}
          <div className="glassmorphism rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
              <PieChart className="w-4 h-4 text-[#38bdf8]" />
              <h3 className="text-xs font-black tracking-widest uppercase text-zinc-100">ALLOCATION METHOD AUDIT</h3>
            </div>

            <div className="space-y-4 pt-2">
              
              {/* Member-wise bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                  <span>Member-specific custom assignment</span>
                  <span className="font-mono text-zinc-300">{individualAssignmentsCount} Assignments</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#38bdf8] rounded-full" 
                    style={{ width: `${assignments.length > 0 ? (individualAssignmentsCount / assignments.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Package-wise bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                  <span>Package-wise group assignment</span>
                  <span className="font-mono text-zinc-300">{packageAssignmentsCount} Assignments</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${assignments.length > 0 ? (packageAssignmentsCount / assignments.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Member-wise Diet Assignment history list */}
        <div className="glassmorphism rounded-2xl p-6">
          <div className="border-b border-zinc-900 pb-3 mb-6">
            <h3 className="text-sm font-black tracking-widest uppercase text-zinc-100">MEMBER-WISE DIET ASSIGNMENT HISTORY</h3>
          </div>

          {/* Filters inside history */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="w-full max-w-md relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history by member code, name, plan..."
                className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-2.5 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as any)}
                className="bg-zinc-950/80 border border-zinc-800 text-xs text-zinc-300 px-4 py-2.5 rounded-lg outline-none cursor-pointer focus:border-[#38bdf8]/60"
              >
                <option value="All">All Genders</option>
                <option value="Male">Male Recipients Only</option>
                <option value="Female">Female Recipients Only</option>
              </select>
            </div>
          </div>

          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/10">
            <table className="w-full border-collapse text-left min-w-[700px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-3 px-6">MEMBER NAME</th>
                  <th className="py-3 px-6">MEMBER CODE</th>
                  <th className="py-3 px-6">GENDER</th>
                  <th className="py-3 px-6">ASSIGNED PLAN</th>
                  <th className="py-3 px-6">START DATE</th>
                  <th className="py-3 px-6">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                {filteredHistory.map(hist => (
                  <tr 
                    key={hist.id} 
                    className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-150"
                  >
                    <td className="py-3.5 px-6 font-semibold">
                      {hist.member_name || (
                        <span className="text-zinc-500 italic uppercase">Group: {hist.package_name}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-zinc-400">
                      {hist.member_code || "Group"}
                    </td>
                    <td className="py-3.5 px-6 text-zinc-400 uppercase font-medium">
                      {hist.member_gender || "Group"}
                    </td>
                    <td className="py-3.5 px-6 font-bold text-[#38bdf8] uppercase">
                      {hist.diet_plan_name}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-zinc-400">
                      {hist.assigned_date}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        hist.status === "Active" 
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        {hist.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-500 uppercase tracking-widest">
                      No matching historical logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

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
