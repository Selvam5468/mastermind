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
    <div className="min-h-screen bg-[#1f2229] text-white font-sans flex flex-col relative overflow-x-hidden">
      
      {/* Dynamic Sub Navbar header */}
      <Navbar />

      {/* Topographical Background Pattern */}
      <div 
        className="fixed inset-0 z-0 opacity-[0.05] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          backgroundSize: '150px 150px'
        }}
      />
      <div className="absolute top-16 right-1/4 w-[450px] h-[300px] bg-[#38bdf8]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10 flex flex-col justify-center select-none mt-[4.5rem]">

        {/* Banner Section */}
        <motion.section
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8 border-l-2 border-[#38bdf8] pl-4 md:pl-6"
        >
          <span className="text-[20px] text-white font-bold tracking-[0.4em] uppercase block mb-1">
            MASTER MIND <span className="text-[#38bdf8]">MATRIX</span> OVERVIEW
          </span>
        </motion.section>

        {/* 1. Complete Gym-branded Overview Summary Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-xl transition-colors" />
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
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-[#38bdf8]/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-[#38bdf8]/5 rounded-full blur-xl group-hover:bg-[#38bdf8]/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-[#38bdf8] tracking-wider font-semibold uppercase">ACTIVE MEMBERS</span>
              <MuscleIcon className="w-5 h-5 text-[#38bdf8] animate-pulse" />
            </div>
            <div className="text-2xl font-black text-white tracking-wider">{activeMembers}</div>
            <div className="text-[9px] text-[#38bdf8]/80 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              GYM MEMBERS <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            onClick={() => router.push('/staff')}
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors" />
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
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-[#38bdf8]/50 hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-[#38bdf8]/5 rounded-full blur-xl group-hover:bg-[#38bdf8]/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-[#38bdf8] tracking-wider font-semibold uppercase">OUTSTANDING DUE</span>
              <ShieldAlert className="w-5 h-5 text-[#38bdf8] animate-bounce" />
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
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-emerald-500 tracking-wider font-bold uppercase">TODAY COLLECTION</span>
              <DollarSign className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-400 tracking-wider">₹{todayCollection.toLocaleString()}</div>
            <div className="text-[9px] text-emerald-500/80 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              TODAY'S INFLOW
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            onClick={() => router.push('/accounts/ledger')}
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-emerald-500 tracking-wider font-bold uppercase">THIS MONTH COLLECTION</span>
              <DollarSign className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-400 tracking-wider">₹{monthCollection.toLocaleString()}</div>
            <div className="text-[9px] text-emerald-500/80 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              MONTH'S INFLOW
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            onClick={() => router.push('/memberships?tab=renewals')}
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-blue-400 tracking-wider font-bold uppercase">PENDING RENEWAL</span>
              <RefreshCw className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-2xl font-black text-blue-400 tracking-wider">{pendingRenewalCount}</div>
            <div className="text-[9px] text-blue-500/80 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
              VIEW RENEWALS <ArrowUpRight className="w-3 h-3" />
            </div>
          </motion.div>

          <motion.div
            onClick={() => router.push('/members?tab=Inactive')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="bg-[#262932] border border-white/5 rounded-xl p-5 relative group overflow-hidden shadow-lg cursor-pointer hover:border-orange-500/50 hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] hover:scale-[1.02] transition-all"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/5 rounded-full blur-xl group-hover:bg-orange-500/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] text-orange-400 tracking-wider font-bold uppercase">MONTH DISCONTINUED</span>
              <ShieldAlert className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-2xl font-black text-orange-400 tracking-wider">{thisMonthDiscontinued}</div>
            <div className="text-[9px] text-orange-500/80 mt-2 font-bold tracking-widest flex items-center gap-1 uppercase">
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
            className="bg-[#262932] border border-white/5 shadow-lg rounded-xl p-6 lg:col-span-2 flex flex-col"
          >
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#38bdf8]" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-white">MEMBERSHIP TRENDS (ENROLLED VS INACTIVE)</h3>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-3 mr-2">
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#38bdf8] shadow-[0_0_5px_#38bdf8]"></span><span className="text-[9px] text-zinc-400 font-bold tracking-widest uppercase">Enrolled</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_5px_#f97316]"></span><span className="text-[9px] text-zinc-400 font-bold tracking-widest uppercase">Inactive</span></div>
                </div>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-[#1f2229] text-white text-xs border border-white/10 rounded px-2 py-1 outline-none"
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
                    <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none flex flex-col items-center border border-white/10 bg-[#1f2229]/90 backdrop-blur-md rounded-lg px-3 py-2 shadow-xl z-20 transform group-hover:-translate-y-2 scale-95 group-hover:scale-100">
                      <span className="text-[10px] font-black text-white uppercase tracking-widest mb-1 pb-1 border-b border-white/10 w-full text-center">{monthNames[index]} {selectedYear}</span>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="text-[14px] font-black text-[#38bdf8]">{enrolledCount}</span>
                          <span className="text-[8px] text-zinc-400 uppercase font-bold tracking-wider">Enrolled</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[14px] font-black text-orange-500">{inactiveCount}</span>
                          <span className="text-[8px] text-zinc-400 uppercase font-bold tracking-wider">Inactive</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full max-w-[50px] flex items-end justify-center gap-[2px] h-48 relative">
                      {/* Enrolled Bar */}
                      <div className="w-1/2 h-full flex items-end justify-center bg-white/5 rounded-t border-b border-white/10 group-hover:bg-[#38bdf8]/10 transition-colors duration-300 overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-[#0284c7] to-[#38bdf8] rounded-t-sm transition-all duration-700 ease-out shadow-[0_0_10px_rgba(56,189,248,0.2)]"
                          style={{ height: `${maxMonthlyCount > 0 ? (enrolledCount / maxMonthlyCount) * 100 : 0}%`, minHeight: enrolledCount > 0 ? '4px' : '0' }}
                        />
                      </div>
                      {/* Inactive Bar */}
                      <div className="w-1/2 h-full flex items-end justify-center bg-white/5 rounded-t border-b border-white/10 group-hover:bg-orange-500/10 transition-colors duration-300 overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-[#c2410c] to-[#f97316] rounded-t-sm transition-all duration-700 ease-out shadow-[0_0_10px_rgba(249,115,22,0.2)]"
                          style={{ height: `${maxMonthlyCount > 0 ? (inactiveCount / maxMonthlyCount) * 100 : 0}%`, minHeight: inactiveCount > 0 ? '4px' : '0' }}
                        />
                      </div>
                    </div>
                    <span className="text-[9px] md:text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-2">{monthNames[index]}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Quick Actions Console */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="bg-[#262932] border border-white/5 shadow-lg rounded-xl p-6 flex flex-col"
          >
            <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-3">
              <Cpu className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">SHORTCUTS</h3>
            </div>

            <div className="flex-grow flex flex-col gap-4">
              <button onClick={() => router.push('/members/add')} className="group flex items-center justify-between p-4 bg-[#1f2229] border border-white/5 rounded-lg hover:border-[#38bdf8]/50 hover:shadow-[0_0_15px_rgba(56,189,248,0.1)] transition-all">
                <div className="flex items-center gap-3">
                  <PlusSquare className="w-5 h-5 text-[#38bdf8]" />
                  <div className="text-left">
                    <div className="text-[10px] font-black text-white uppercase tracking-widest">REGISTER MEMBERS</div>
                    <div className="text-[8px] text-zinc-500 uppercase tracking-widest">INSERT NEW GYM MEMBERSHIPS</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-[#38bdf8] transition-colors" />
              </button>

              <button onClick={() => router.push('/users')} className="group flex items-center justify-between p-4 bg-[#1f2229] border border-white/5 rounded-lg hover:border-amber-500/50 hover:shadow-[0_0_15px_rgba(245,158,11,0.1)] transition-all">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                  <div className="text-left">
                    <div className="text-[10px] font-black text-white uppercase tracking-widest">ASSIGN CONSOLE USER</div>
                    <div className="text-[8px] text-zinc-500 uppercase tracking-widest">CREATE ADMINISTRATIVE CREDENTIALS</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-amber-500 transition-colors" />
              </button>
            </div>
          </motion.div>
        </section>

      </main>
    </div>
  );
}
