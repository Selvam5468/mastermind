"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Dumbbell, Users, DollarSign, Activity, Cpu,
  Settings, ShieldAlert, Award, BellRing, ArrowUpRight,
  Flame, Calendar, ShieldCheck, Medal, PlayCircle, PlusSquare, RefreshCw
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
  const [totalMembers, setTotalMembers] = useState(0);
  const [activeMembers, setActiveMembers] = useState(0);
  const [activeTrainers, setActiveTrainers] = useState(0);

  const [todayCollection, setTodayCollection] = useState(0);
  const [monthCollection, setMonthCollection] = useState(0);
  const [outstandingDue, setOutstandingDue] = useState(0);
  const [pendingRenewalCount, setPendingRenewalCount] = useState(0);
  const [thisMonthDiscontinued, setThisMonthDiscontinued] = useState(0);

  // For Chart
  const [enrollmentData, setEnrollmentData] = useState<any[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState<number[]>([new Date().getFullYear()]);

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
          setTotalMembers(members.length);
          setActiveMembers(members.filter((m: any) => m.status === 'Active').length);

          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          let discontinued = 0;

          // Process enrollment dates
          const years = new Set<number>([currentYear]);
          members.forEach((m: any) => {
            const date = new Date(m.joining_date || m.created_at);
            if (!isNaN(date.getTime())) {
              years.add(date.getFullYear());
            }

            // Calculate discontinued this month
            if (m.status === 'Inactive' || m.status === 'Discontinued') {
              const updated = new Date(m.updated_at || m.created_at);
              if (updated.getMonth() === currentMonth && updated.getFullYear() === currentYear) {
                discontinued++;
              }
            }
          });
          setThisMonthDiscontinued(discontinued);
          setAvailableYears(Array.from(years).sort((a, b) => b - a));
          setEnrollmentData(members);
        }

        // Fetch active trainers
        const trainerRes = await fetch("http://127.0.0.1:8000/api/trainers/");
        if (trainerRes.ok) {
          const trainers = await trainerRes.json();
          const realTrainers = trainers.filter((t: any) => t.first_name !== "ALL" && t.status === 'Active');
          setActiveTrainers(realTrainers.length);
        }

        // Fetch ledger for collections
        const ledgerRes = await fetch("http://127.0.0.1:8000/api/ledger/");
        if (ledgerRes.ok) {
          const ledger = await ledgerRes.json();
          const todayStr = new Date().toISOString().split('T')[0];
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();

          let todaySum = 0;
          let monthSum = 0;
          let renewals = 0;

          ledger.forEach((txn: any) => {
            if (txn.transaction_type === 'Credit') {
              const amt = parseFloat(txn.amount);
              const txnDate = new Date(txn.date);
              if (txn.date === todayStr) {
                todaySum += amt;
              }
              if (txnDate.getMonth() === currentMonth && txnDate.getFullYear() === currentYear) {
                monthSum += amt;
              }
            }
          });

          setTodayCollection(todaySum);
          setMonthCollection(monthSum);
        }

        // Fetch dues — Outstanding = only Pending status
        const duesRes = await fetch("http://127.0.0.1:8000/api/dues/");
        if (duesRes.ok) {
          const dues = await duesRes.json();
          let outSum = 0;
          dues.forEach((d: any) => {
            const paid = parseFloat(d.amount_paid) || 0;
            const due = parseFloat(d.amount_due) || 0;
            if (paid < due) {
              outSum += (due - paid);
            }
          });
          setOutstandingDue(outSum);
        }

        // Fetch memberships to calculate Pending Renewals correctly
        const msRes = await fetch("http://127.0.0.1:8000/api/memberships/");
        if (msRes.ok) {
          const memberships = await msRes.json();
          let renewals = 0;
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          memberships.forEach((m: any) => {
            if (m.status !== "Cancelled") {
              const hasActive = memberships.some((other: any) => other.member === m.member && other.status === "Active" && other.id !== m.id);
              if (!hasActive) {
                // simple latest membership check for member
                const memberMemberships = memberships.filter((o: any) => o.member === m.member && o.status !== "Cancelled");
                const latest = memberMemberships.reduce((prev: any, current: any) => {
                  return (new Date(prev.end_date) > new Date(current.end_date)) ? prev : current;
                }, m);
                
                if (latest.id === m.id) {
                  const expiry = new Date(m.end_date);
                  expiry.setHours(0, 0, 0, 0);
                  const diffTime = expiry.getTime() - today.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  if (diffDays >= -15 && diffDays <= 15) {
                    renewals++;
                  }
                }
              }
            }
          });
          setPendingRenewalCount(renewals);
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

  const monthlyCounts = Array(12).fill(0);
  const monthlyInactiveCounts = Array(12).fill(0);

  enrollmentData.forEach((m: any) => {
    // Enrolled logic
    const joinDate = new Date(m.joining_date || m.created_at);
    if (joinDate.getFullYear() === selectedYear) {
      monthlyCounts[joinDate.getMonth()] += 1;
    }

    // Inactive logic
    if (m.status === 'Inactive' || m.status === 'Discontinued') {
      const inactiveDate = new Date(m.updated_at || m.created_at);
      if (inactiveDate.getFullYear() === selectedYear) {
        monthlyInactiveCounts[inactiveDate.getMonth()] += 1;
      }
    }
  });

  const maxMonthlyCount = Math.max(...monthlyCounts, ...monthlyInactiveCounts, 10);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
          <span className="text-[20px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-1">
            MU-FI ENTERPRISE MATRIX OVERVIEW
          </span>
        </motion.section>

        {/* 1. Complete Gym-branded Overview Summary Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-zinc-600/10 rounded-full blur-xl transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase">TOTAL ENROLLED</span>
              <Users className="w-5 h-5 text-zinc-500" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">{totalMembers}</div>
            <div className="text-[9px] text-zinc-500 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              ALL TIME MEMBERS
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            onClick={() => router.push('/members')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-red-500/20 cursor-pointer hover:border-red-500/50 hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/10 rounded-full blur-xl group-hover:bg-red-600/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-red-500 tracking-wider font-semibold uppercase">ACTIVE MEMBERS</span>
              <MuscleIcon className="w-5 h-5 text-red-500/80 animate-pulse" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">{activeMembers}</div>
            <div className="text-[9px] text-red-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              GYM MEMBERS <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            onClick={() => router.push('/staff')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden cursor-pointer hover:border-amber-500/30 border border-transparent hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-amber-500 tracking-wider font-semibold uppercase">ACTIVE TRAINERS</span>
              <Award className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">{activeTrainers}</div>
            <div className="text-[9px] text-amber-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              STAFF MANAGEMENT <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            onClick={() => router.push('/accounts/dues')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-red-500/20 cursor-pointer hover:border-red-500/50 hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-600/10 rounded-full blur-xl group-hover:bg-red-600/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-red-500 tracking-wider font-semibold uppercase">OUTSTANDING DUE</span>
              <ShieldAlert className="w-5 h-5 text-red-500/80 animate-bounce" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">₹{outstandingDue.toLocaleString('en-IN')}</div>
            <div className="text-[9px] text-red-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              FINANCIAL DUES <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            onClick={() => router.push('/accounts/ledger')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-emerald-500/20 cursor-pointer hover:border-emerald-500/50 hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-emerald-500 tracking-wider font-bold uppercase">TODAY COLLECTION</span>
              <DollarSign className="w-5 h-5 text-emerald-500/80" />
            </div>
            <div className="text-2xl font-black text-emerald-500 tracking-wider">₹{todayCollection.toLocaleString()}</div>
            <div className="text-[9px] text-emerald-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              TODAY'S INFLOW
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            onClick={() => router.push('/accounts/ledger')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-emerald-500/20 cursor-pointer hover:border-emerald-500/50 hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-emerald-500 tracking-wider font-bold uppercase">THIS MONTH COLLECTION</span>
              <DollarSign className="w-5 h-5 text-emerald-500/80" />
            </div>
            <div className="text-2xl font-black text-emerald-500 tracking-wider">₹{monthCollection.toLocaleString()}</div>
            <div className="text-[9px] text-emerald-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              MONTH'S INFLOW
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            onClick={() => router.push('/memberships?tab=renewals')}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-blue-500/20 cursor-pointer hover:border-blue-500/50 hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-blue-500 tracking-wider font-bold uppercase">PENDING RENEWAL</span>
              <RefreshCw className="w-5 h-5 text-blue-500/80" />
            </div>
            <div className="text-2xl font-black text-blue-500 tracking-wider">{pendingRenewalCount}</div>
            <div className="text-[9px] text-blue-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              VIEW RENEWALS <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>

          <motion.div
            onClick={() => router.push('/members?tab=Inactive')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="glassmorphism rounded-xl p-5 relative group overflow-hidden border border-red-500/20 cursor-pointer hover:border-red-500/40"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/10 rounded-full blur-xl group-hover:bg-red-500/20 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-red-500 tracking-wider font-bold uppercase">MONTH DISCONTINUED</span>
              <ShieldAlert className="w-5 h-5 text-red-500/80" />
            </div>
            <div className="text-2xl font-black text-red-500 tracking-wider">{thisMonthDiscontinued}</div>
            <div className="text-[9px] text-red-400 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              INACTIVE (CLICK TO VIEW)
            </div>
          </motion.div>
        </section>

        {/* 2. Recent Activities & Quick Actions console row */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Month Wise Enrolled Members Box */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="glassmorphism rounded-xl p-6 lg:col-span-2 flex flex-col"
          >
            <div className="flex items-center justify-between mb-6 border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-300">MEMBERSHIP TRENDS (ENROLLED VS INACTIVE)</h3>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-3 mr-2">
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></span><span className="text-[9px] text-zinc-400 font-bold tracking-widest uppercase">Enrolled</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_5px_#ef4444]"></span><span className="text-[9px] text-zinc-400 font-bold tracking-widest uppercase">Inactive</span></div>
                </div>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-zinc-900 text-white text-xs border border-zinc-800 rounded px-2 py-1 outline-none"
                >
                  {availableYears.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-grow min-h-[250px] flex items-end gap-1 sm:gap-2 justify-between pt-8 pb-2 relative">
              {monthlyCounts.map((enrolledCount, index) => {
                const inactiveCount = monthlyInactiveCounts[index];
                return (
                  <div key={index} className="flex flex-col items-center flex-1 group relative">

                    {/* Hover Tooltip */}
                    <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none flex flex-col items-center border border-zinc-800 bg-zinc-950/90 backdrop-blur-md rounded-lg px-3 py-2 shadow-[0_0_20px_rgba(0,0,0,0.8)] z-20 transform group-hover:-translate-y-2 scale-95 group-hover:scale-100">
                      <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest mb-1 pb-1 border-b border-zinc-800 w-full text-center">{monthNames[index]} {selectedYear}</span>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="text-[14px] font-black text-emerald-500">{enrolledCount}</span>
                          <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider">Enrolled</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[14px] font-black text-red-500">{inactiveCount}</span>
                          <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider">Inactive</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full max-w-[50px] flex items-end justify-center gap-[2px] h-48 relative">
                      {/* Enrolled Bar */}
                      <div className="w-1/2 h-full flex items-end justify-center bg-zinc-900/50 rounded-t border-b border-zinc-800 group-hover:bg-emerald-500/10 transition-colors duration-300 overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-sm transition-all duration-700 ease-out shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          style={{ height: `${maxMonthlyCount > 0 ? (enrolledCount / maxMonthlyCount) * 100 : 0}%`, minHeight: enrolledCount > 0 ? '4px' : '0' }}
                        />
                      </div>
                      {/* Inactive Bar */}
                      <div className="w-1/2 h-full flex items-end justify-center bg-zinc-900/50 rounded-t border-b border-zinc-800 group-hover:bg-red-500/10 transition-colors duration-300 overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-red-600 to-red-400 rounded-t-sm transition-all duration-700 ease-out delay-75 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                          style={{ height: `${maxMonthlyCount > 0 ? (inactiveCount / maxMonthlyCount) * 100 : 0}%`, minHeight: inactiveCount > 0 ? '4px' : '0' }}
                        />
                      </div>
                    </div>
                    <span className="text-[9px] text-zinc-500 font-bold mt-3 uppercase tracking-widest group-hover:text-zinc-300 transition-colors">{monthNames[index]}</span>
                  </div>
                )
              })}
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
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-300">Shortcuts</h3>
            </div>

            <div className="space-y-3 flex-grow flex flex-col justify-center">

              <button
                onClick={() => router.push("/members")}
                className="w-full bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-900 hover:border-red-500/60 rounded-xl p-3 flex items-center justify-between text-zinc-300 hover:text-white transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center gap-3">
                  <MuscleIcon className="w-5 h-5 text-red-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-bold uppercase block tracking-wider">REGISTER MEMBERS</span>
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
              </button>            </div>
          </motion.div>

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-black/20 py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-[9px] text-zinc-600 tracking-[0.2em] uppercase">© 2026 MUSCLE FITNESS STUDIO // ALL RIGHTS RESERVED</span>
          <span className="text-[9px] text-zinc-700 tracking-[0.15em] uppercase">
            DEVELOPED BY{" "}
            <a href="https://waynetechindia.com/" target="_blank" rel="noopener noreferrer" className="text-red-500/60 hover:text-red-400 transition-colors underline">WAYNETECH INDIA</a>
          </span>
        </div>
      </footer>

    </div>
  );
}
