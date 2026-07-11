"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";

export default function Forbidden() {
  return (
    <div className="w-full min-h-[80vh] flex flex-col items-center justify-center font-sans relative overflow-hidden select-none p-6">
      
      {/* Background red neon wash */}
      <div className="absolute w-[350px] h-[350px] rounded-full bg-red-950/10 blur-[100px] pointer-events-none" />

      {/* Locked Gym Door / Lock Animation */}
      <div className="relative w-80 h-56 flex flex-col items-center justify-center mb-6">
        
        {/* Metal Gate Grates (Background layer) */}
        <div className="absolute inset-x-12 top-4 bottom-4 flex justify-between px-4 border border-zinc-800 bg-zinc-950/40 rounded-xl overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
          <div className="w-1.5 h-full bg-zinc-800" />
          <div className="w-1.5 h-full bg-zinc-800" />
          <div className="w-1.5 h-full bg-zinc-800" />
          <div className="w-1.5 h-full bg-zinc-800" />
          <div className="w-1.5 h-full bg-zinc-800" />
        </div>

        {/* Heavy Locking Bar (slams horizontal) */}
        <motion.div 
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 120, damping: 8 }}
          className="absolute z-10 w-64 h-5 bg-zinc-700 border border-zinc-500 rounded shadow-[0_4px_12px_rgba(0,0,0,0.8)] flex items-center justify-center"
        >
          <div className="w-full h-[2px] bg-red-600/80 shadow-[0_0_8px_#ff003c]" />
        </motion.div>

        {/* Big Neon Red Padlock (drops and locks) */}
        <motion.div 
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1.0, rotate: 0 }}
          transition={{ delay: 0.8, type: "spring", stiffness: 140, damping: 12 }}
          className="absolute z-20 w-24 h-24 flex items-center justify-center"
        >
          {/* Padlock structure */}
          <div className="w-20 h-16 rounded-xl border border-red-500 bg-zinc-950 shadow-[0_0_25px_rgba(255,0,60,0.4)] flex flex-col items-center justify-center relative">
            {/* Flashing shackle lock */}
            <div className="absolute -top-7 w-12 h-10 border-4 border-b-transparent border-red-500 rounded-t-full" />
            <ShieldAlert className="w-8 h-8 text-red-500 animate-pulse" />
            <span className="text-[7px] font-black text-red-500 tracking-[0.2em] uppercase mt-1">LOCKED</span>
          </div>
        </motion.div>

      </div>

      {/* Access Denied Description */}
      <div className="text-center px-4 max-w-md z-10">
        <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-2">ACCESS FORBIDDEN // CODE 403</span>
        <h2 className="text-2xl font-black tracking-wide text-zinc-100 uppercase mb-3">
          SECURITY BOUNDARY REACHED
        </h2>
        <p className="text-zinc-500 text-xs tracking-wider leading-relaxed uppercase mb-8">
          Your current security clearance level is insufficient to unlock this area. Access is restricted by direct order.
        </p>

        {/* Action button */}
        <Link 
          href="/dashboard"
          className="inline-flex items-center gap-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg px-6 py-3.5 text-xs font-bold uppercase tracking-[0.25em] transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO CORES</span>
        </Link>
      </div>

    </div>
  );
}
