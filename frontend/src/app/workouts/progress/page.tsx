"use client";

import React, { useState } from "react";
import { TrendingUp, BarChart2, Flame, Award, Weight } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function WorkoutProgressPage() {
  const [prs] = useState([
    { id: 1, exercise: "Barbell Bench Press", type: "Max Weight", value: "100kg", date: "2026-06-10" },
    { id: 2, exercise: "Deadlift", type: "Max Weight", value: "140kg", date: "2026-06-05" },
    { id: 3, exercise: "Plank", type: "Longest Duration", value: "3m 30s", date: "2026-06-01" },
  ]);

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden admin-theme-bg text-white">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-[#38bdf8]" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">My Progress</h1>
                <p className="text-sm text-zinc-500 font-medium">Track your workout history and performance</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Calories Chart Mock */}
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-5 h-5 text-[#38bdf8]" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Calories Burned (Last 7 Days)</h3>
            </div>
            <div className="h-48 flex items-end justify-between gap-2">
              {[400, 300, 500, 0, 450, 600, 350].map((val, i) => (
                <div key={i} className="w-full bg-zinc-800 rounded-t-sm relative group" style={{ height: `${(val / 600) * 100}%` }}>
                  <div className="absolute inset-0 bg-[#38bdf8] rounded-t-sm opacity-50 group-hover:opacity-100 transition-opacity"></div>
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-xs px-2 py-1 rounded text-white transition-opacity">
                    {val} kcal
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-zinc-500 mt-2">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
          </div>

          {/* Weight Progress Mock */}
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Weight className="w-5 h-5 text-[#38bdf8]" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Weight Progress</h3>
            </div>
            <div className="h-48 flex items-center justify-center border-b border-l border-zinc-800 relative">
              {/* Mock line chart SVG */}
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline
                  points="0,80 20,75 40,70 60,65 80,68 100,60"
                  fill="none"
                  stroke="red"
                  strokeWidth="2"
                  className="drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                />
                <circle cx="0" cy="80" r="2" fill="white" />
                <circle cx="20" cy="75" r="2" fill="white" />
                <circle cx="40" cy="70" r="2" fill="white" />
                <circle cx="60" cy="65" r="2" fill="white" />
                <circle cx="80" cy="68" r="2" fill="white" />
                <circle cx="100" cy="60" r="2" fill="white" />
              </svg>
            </div>
            <div className="flex justify-between text-xs text-zinc-500 mt-2">
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            </div>
          </div>
        </div>

        {/* Personal Records Section */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
              <Award className="w-5 h-5 text-[#38bdf8]" />
            </div>
            <h2 className="text-xl font-black text-white tracking-wider uppercase">Personal Records (PR)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {prs.map(pr => (
              <div key={pr.id} className="bg-zinc-900/50 border border-[#38bdf8]/20 rounded-xl p-5 hover:bg-zinc-900 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-white">{pr.exercise}</h3>
                  <Award className="w-5 h-5 text-[#38bdf8]" />
                </div>
                <p className="text-xs text-zinc-400 mb-4">{pr.type}</p>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-black text-red-400">{pr.value}</span>
                  <span className="text-xs text-zinc-500">{pr.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
