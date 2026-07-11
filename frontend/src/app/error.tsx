"use client";

import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { RefreshCw, ShieldAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const containerControls = useAnimation();
  const plateControls = useAnimation();

  useEffect(() => {
    // Cinematic drop and crash timeline sequence
    const triggerCrash = async () => {
      // 1. Drop plate down fast
      await plateControls.start({
        y: [ -400, 40 ],
        scaleY: [1.2, 0.95, 1.0],
        transition: { duration: 0.6, ease: [0.6, 0.05, 0.19, 0.9] }
      });

      // 2. Shake screen on crash
      await containerControls.start({
        x: [0, -15, 15, -10, 10, -5, 5, 0],
        y: [0, 8, -8, 5, -5, 2, -2, 0],
        transition: { duration: 0.5 }
      });
    };

    triggerCrash();
  }, [plateControls, containerControls]);

  return (
    <motion.div
      animate={containerControls}
      className="w-screen h-screen bg-black text-white flex flex-col items-center justify-center font-sans relative overflow-hidden select-none"
    >
      {/* Background glow sparks */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-red-950/15 blur-[120px] pointer-events-none" />

      {/* Heavy 45 LBS weight plate crash container */}
      <div className="relative w-72 h-64 flex items-center justify-center mb-6">
        
        {/* Drop shadow indicator */}
        <motion.div 
          animate={{ scale: [0.2, 1.0], opacity: [0.1, 0.5] }}
          transition={{ duration: 0.5 }}
          className="absolute bottom-4 w-40 h-4 bg-red-600/20 blur-[6px] rounded-full"
        />

        {/* 45LBS Weight Plate */}
        <motion.div
          animate={plateControls}
          className="w-40 h-40 rounded-full border-[10px] border-zinc-800 bg-zinc-900 flex items-center justify-center relative shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
        >
          {/* Inner ring */}
          <div className="w-24 h-24 rounded-full border-4 border-dashed border-zinc-700/40 flex items-center justify-center">
            {/* Center steel hub hole */}
            <div className="w-8 h-8 rounded-full bg-black border-[3px] border-zinc-600 shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)] flex items-center justify-center" />
          </div>

          {/* Plate text labels */}
          <span className="absolute top-2.5 text-[8px] font-black uppercase text-zinc-500 tracking-[0.2em]">MASTER MIND</span>
          <span className="absolute bottom-2.5 text-[9px] font-black text-red-600 tracking-wider">45 LBS</span>
          <span className="absolute left-3 text-[7px] font-bold text-zinc-400 rotate-90">ELITE</span>
          <span className="absolute right-3 text-[7px] font-bold text-zinc-400 -rotate-90">STUDIO</span>
        </motion.div>

        {/* Dynamic crash smoke effects */}
        <motion.div 
          animate={{ scale: [0.5, 1.8], opacity: [0, 0.8, 0] }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="absolute bottom-4 w-32 h-8 bg-zinc-800/30 blur-[10px] rounded-full z-10"
        />
        <motion.div 
          animate={{ scale: [0.5, 1.8], opacity: [0, 0.8, 0] }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="absolute bottom-4 w-12 h-6 bg-red-600/10 blur-[8px] rounded-full z-10"
        />

      </div>

      {/* Info details */}
      <div className="text-center px-4 max-w-md z-10">
        <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-2">SYSTEM CONFLICT // 500 CRASH</span>
        <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase mb-3">
          WEIGHT OVERLOAD CRASH
        </h1>
        <p className="text-zinc-500 text-xs tracking-wider leading-relaxed uppercase mb-8">
          The internal engine failed to carry this load. A database stack overflow or crash occurred.
        </p>

        {/* Actions */}
        <button
          onClick={() => {
            // Re-trigger drop sequence and reset route state
            reset();
          }}
          className="inline-flex items-center gap-2 border border-red-600 bg-red-950/20 hover:bg-red-600 text-white rounded-lg px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_0_15px_rgba(255,0,60,0.3)] hover:shadow-[0_0_25px_rgba(255,0,60,0.6)] cursor-pointer neon-glow-btn"
        >
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>RE-ATTEMPT LIFT (RETRY)</span>
        </button>
      </div>

    </motion.div>
  );
}
