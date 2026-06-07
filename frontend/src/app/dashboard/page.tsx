"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Dumbbell, Users, DollarSign, Activity, Cpu, 
  Settings, ShieldAlert, Award, BellRing, ArrowUpRight, 
  Flame, Calendar, ShieldCheck, Medal, PlayCircle, PlusSquare 
} from "lucide-react";
import Navbar from "@/components/Navbar";
import GymLoader from "@/components/GymLoader";

// Flexing Muscle custom SVG icon representing members
const MuscleIcon = ({ className = "w-5 h-5" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M6 18c-2 0-3.5-1.5-3.5-3.5 0-1 .5-2 1.5-2.5.5-1 1-2.5 2.5-2.5h.5V8.5C7 6.5 8.5 5 10.5 5c1 0 2 .5 2.5 1.5 1-.5 2.5-1 2.5-1v.5c1.5 0 2.5 1 2.5 2.5 0 .5-.5 1-1 1.5.5.5 1 1.5 1 2.5 0 2-1.5 3.5-3.5 3.5h-1c-.5 1-1.5 1.5-2.5 1.5h-2c-1 0-2-.5-2.5-1.5H6Z" />
    <path d="M12.5 10.5c.5.5 1.5.5 2 0m-8 0v.01" />
  </svg>
);

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  
  // Dynamic stats loaded from backend SQLite tables
  const [memberCount, setMemberCount] = useState(1482);
  const [userCount, setUserCount] = useState(4);
  const [roleCount, setRoleCount] = useState(2);

  useEffect(() => {
    const token = localStorage.getItem("mufi_access_token");
    if (!token) {
      router.push("/");
      return;
    }

    const fetchDatabaseCounts = async () => {
      try {
        // Fetch active member counts
        const memberRes = await fetch("http://127.0.0.1:8000/api/members/");
        if (memberRes.ok) {
          const members = await memberRes.json();
          if (members.length > 0) {
            setMemberCount(members.length);
          }
        }

        // Fetch user counts
        const userRes = await fetch("http://127.0.0.1:8000/api/users/");
        if (userRes.ok) {
          const users = await userRes.json();
          if (users.length > 0) {
            setUserCount(users.length);
          }
        }

        // Fetch role counts
        const roleRes = await fetch("http://127.0.0.1:8000/api/roles/");
        if (roleRes.ok) {
          const roles = await roleRes.json();
          if (roles.length > 0) {
            setRoleCount(roles.length);
          }
        }

      } catch (err) {
        console.warn("Backend offline. Using pre-seeded dashboard visual metrics.", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDatabaseCounts();
  }, [router]);

  if (loading) {
    return <GymLoader message="SYNCING MASTER MATRIX" />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden">
      
      {/* Dynamic Sub Navbar header */}
      <Navbar />

      {/* Background neon flares */}
      <div className="absolute top-16 right-1/4 w-[450px] h-[300px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-red-600/3 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10 flex flex-col justify-center select-none">
        
        {/* Banner Section */}
        <motion.section 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8 border-l-2 border-red-600 pl-4 md:pl-6"
        >
          <span className="text-[9px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-1">
            MU-FI ENTERPRISE MATRIX OVERVIEW
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-wide text-zinc-100 uppercase leading-snug">
            Welcome to Muscle Fitness Studio – Master Admin Panel
          </h2>
          <p className="text-zinc-500 text-[10px] tracking-[0.25em] mt-1.5 uppercase font-medium">
            CRYPTOGRAPHIC OPERATOR TERMINAL ESTABLISHED // SECURE DATASTREAM SYNCING
          </p>
        </motion.section>

        {/* 1. Complete Gym-branded Overview Summary Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
          
          {/* Card 1: Active Members (Dumbbell/Muscle Gym Icon) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/5 rounded-full blur-xl group-hover:bg-red-600/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase">ACTIVE ATHLETES</span>
              <MuscleIcon className="w-5 h-5 text-red-500/80 animate-pulse" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">{memberCount}</div>
            <div className="text-[9px] text-emerald-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              +14% MONTHLY
            </div>
          </motion.div>

          {/* Card 2: Today's Attendance (Activity Gym Icon) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/5 rounded-full blur-xl group-hover:bg-red-600/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase">TODAY CHECK-INS</span>
              <Flame className="w-5 h-5 text-amber-500/80" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">342</div>
            <div className="text-[9px] text-amber-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              PEAK ATTENDANCE
            </div>
          </motion.div>

          {/* Card 3: New Members Count (Muscle/Users Gym Icon) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/5 rounded-full blur-xl group-hover:bg-red-600/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase">NEW INGESTIONS</span>
              <Users className="w-5 h-5 text-zinc-400" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">84</div>
            <div className="text-[9px] text-zinc-500 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              REGISTRATION WEEKLY
            </div>
          </motion.div>

          {/* Card 4: Membership Expiry Count (Shield Alert Gym Icon) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/5 rounded-full blur-xl group-hover:bg-red-600/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase">LAPSE EXPIRIES</span>
              <ShieldAlert className="w-5 h-5 text-red-500/80 animate-bounce" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">12</div>
            <div className="text-[9px] text-red-500 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              CLEARANCES EXPIRING
            </div>
          </motion.div>

          {/* Card 5: Revenue Summary (Dollar Sign Premium Icon) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-amber-500/20"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-amber-500 tracking-wider font-bold uppercase">REVENUE TOTALS</span>
              <DollarSign className="w-5 h-5 text-amber-500/80" />
            </div>
            <div className="text-2xl font-black text-amber-500 tracking-wider">₹48,250</div>
            <div className="text-[9px] text-emerald-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              +8.3% EST TARGETS
            </div>
          </motion.div>

        </section>

        {/* 2. Recent Activities & Quick Actions console row */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Activities (Dashboard Log stream) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="glassmorphism rounded-xl p-6 lg:col-span-2 flex flex-col"
          >
            <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3">
              <Activity className="w-4 h-4 text-red-500 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-300">RECENT GYM OPERATIONS ACTIVITY</h3>
            </div>
            
            <div className="bg-black/50 border border-zinc-900 rounded-lg p-4 font-mono text-[10px] text-zinc-400 space-y-3 flex-grow min-h-[200px] shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)] select-all leading-normal">
              <div className="flex justify-between border-b border-zinc-950 pb-1.5">
                <span className="text-emerald-500 font-bold">[ATTENDANCE ENTRY]</span>
                <span className="text-zinc-600">Bruce Wayne signed in at gate #01</span>
                <span className="text-zinc-700">19:20:01</span>
              </div>
              <div className="flex justify-between border-b border-zinc-950 pb-1.5">
                <span className="text-red-500 font-bold">[DATABASE INGEST]</span>
                <span className="text-zinc-600">New athlete record MUFI-MEM-0002 Diana Prince committed</span>
                <span className="text-zinc-700">18:45:12</span>
              </div>
              <div className="flex justify-between border-b border-zinc-950 pb-1.5">
                <span className="text-amber-500 font-bold">[SECURITY ROLE]</span>
                <span className="text-zinc-600">Role "Desk Receptionist" matrix updated in database</span>
                <span className="text-zinc-700">16:30:22</span>
              </div>
              <div className="flex justify-between border-b border-zinc-950 pb-1.5">
                <span className="text-red-500 font-bold">[IDENTITY CLEAR]</span>
                <span className="text-zinc-600">User recept1 assigned to receptionist matrix</span>
                <span className="text-zinc-700">15:10:00</span>
              </div>
              <div className="flex justify-between pb-0">
                <span className="text-zinc-600 font-bold">[SYSTEM START]</span>
                <span className="text-zinc-600">CORS handshakes completed for origin localhost:5001</span>
                <span className="text-zinc-700">09:30:00</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions (Shortcut links) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="glassmorphism rounded-xl p-6 flex flex-col"
          >
            <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-3">
              <PlayCircle className="w-4 h-4 text-red-500" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-300">QUICK ADMINISTRATIVE ACTIONS</h3>
            </div>
            
            <div className="space-y-3 flex-grow flex flex-col justify-center">
              
              <button 
                onClick={() => router.push("/members")}
                className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center gap-3">
                  <MuscleIcon className="w-5 h-5 text-red-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase block tracking-wider">REGISTER ATHLETE</span>
                    <span className="text-[8px] text-zinc-500 block tracking-wide uppercase mt-0.5">Ingest new gym memberships</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600" />
              </button>

              <button 
                onClick={() => router.push("/users")}
                className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-red-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase block tracking-wider">ASSIGN CONSOLE USER</span>
                    <span className="text-[8px] text-zinc-500 block tracking-wide uppercase mt-0.5">Create administrative credentials</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600" />
              </button>

              <button 
                onClick={() => router.push("/roles")}
                className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center gap-3">
                  <Medal className="w-5 h-5 text-red-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase block tracking-wider">MANAGE PRIVILEGES</span>
                    <span className="text-[8px] text-zinc-500 block tracking-wide uppercase mt-0.5">Edit clearances & modules matrix</span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600" />
              </button>

            </div>
          </motion.div>

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-black/20 text-center py-6 text-[9px] text-zinc-600 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MU-FI MUSCLE FITNESS STUDIO // ALL RIGHTS SECURED ELITE INC.</span>
      </footer>

    </div>
  );
}
