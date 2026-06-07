"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Dumbbell, Home, RefreshCw } from "lucide-react";

export default function NotFound() {
  return (
    <div className="w-screen h-screen bg-black text-white flex flex-col items-center justify-center font-sans relative overflow-hidden select-none">
      
      {/* Red ambient neon background glows */}
      <div className="absolute w-[400px] h-[400px] rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />

      {/* Cinematic Broken Dumbbell Animation */}
      <div className="relative w-72 h-48 flex items-center justify-center pointer-events-none mb-6">
        
        {/* Left Half of Dumbbell (intact) */}
        <motion.div 
          animate={{ rotate: -5, y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="flex items-center absolute left-12"
        >
          {/* Central handle bar slice */}
          <div className="w-12 h-2.5 bg-zinc-600 border-r border-red-500 rounded-l" />
          {/* Heavy Plates */}
          <div className="w-3.5 h-16 bg-zinc-800 border-l border-zinc-700 rounded-sm shadow-[0_0_10px_rgba(0,0,0,0.8)]" />
          <div className="w-4 h-20 bg-zinc-900 border border-zinc-800 rounded shadow-[0_0_15px_rgba(0,0,0,0.9)] ml-0.5" />
        </motion.div>

        {/* Crack energy sparks */}
        <motion.div 
          animate={{ opacity: [0.2, 1.0, 0.2], scale: [0.8, 1.2, 0.8] }}
          transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
          className="absolute z-10 w-2 h-8 bg-red-500 blur-[2px] shadow-[0_0_12px_#ff003c]"
        />

        {/* Right Half of Dumbbell (Broken and fallen down) */}
        <motion.div 
          initial={{ rotate: 0, y: 0 }}
          animate={{ rotate: 35, y: 25, x: 8 }}
          transition={{ duration: 1.5, type: "spring", stiffness: 100, damping: 10 }}
          className="flex items-center absolute right-12"
        >
          {/* Central handle bar slice */}
          <div className="w-12 h-2.5 bg-zinc-600 border-l border-red-500 rounded-r" />
          {/* Heavy Plates */}
          <div className="w-4 h-20 bg-zinc-900 border border-zinc-800 rounded shadow-[0_0_15px_rgba(0,0,0,0.9)] mr-0.5" />
          <div className="w-3.5 h-16 bg-zinc-800 border-r border-zinc-700 rounded-sm shadow-[0_0_10px_rgba(0,0,0,0.8)]" />
        </motion.div>

      </div>

      {/* Info text */}
      <div className="text-center px-4 max-w-md z-10">
        <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-2">ERROR 404 // SESSION BROKEN</span>
        <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase mb-3">
          TRAINING AREA NOT FOUND
        </h1>
        <p className="text-zinc-500 text-xs tracking-wider leading-relaxed uppercase mb-8">
          The requested coordinate does not exist. The lifting bar was snapped or this page was archived.
        </p>

        {/* Action Button */}
        <Link 
          href="/dashboard"
          className="inline-flex items-center gap-2 border border-red-600 bg-red-950/20 hover:bg-red-600 text-white rounded-lg px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_0_15px_rgba(255,0,60,0.3)] hover:shadow-[0_0_25px_rgba(255,0,60,0.6)] neon-glow-btn cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>RETURN TO DASHBOARD</span>
        </Link>
      </div>

    </div>
  );
}
