"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle, Dumbbell } from "lucide-react";

interface GymToastProps {
  show: boolean;
  message: string;
  type?: "success" | "warning" | "error";
  onClose: () => void;
}

export default function GymToast({ show, message, type = "success", onClose }: GymToastProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onClose, 3500);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  // Styling maps based on Toast type (gold for success, red for errors, amber for warning)
  const configs = {
    success: {
      accent: "border-amber-500/50 shadow-[0_10px_30px_rgba(245,158,11,0.15)]",
      title: "text-amber-500",
      bgIcon: "bg-amber-500/20 text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]",
      label: "TRANSACTION SYNCED // SUCCESS",
      icon: <Check className="w-4.5 h-4.5 stroke-[3]" />
    },
    error: {
      accent: "border-red-500/50 shadow-[0_10px_30px_rgba(255,0,60,0.15)]",
      title: "text-red-500",
      bgIcon: "bg-red-500/20 text-red-500 shadow-[0_0_10px_rgba(255,0,60,0.4)]",
      label: "SYSTEM ERROR // CRITICAL",
      icon: <AlertCircle className="w-4.5 h-4.5 stroke-[3]" />
    },
    warning: {
      accent: "border-zinc-700/60 shadow-[0_10px_30px_rgba(0,0,0,0.5)]",
      title: "text-zinc-400",
      bgIcon: "bg-zinc-800 text-zinc-300",
      label: "ADVISORY ALERT // ACTIVE",
      icon: <Dumbbell className="w-4.5 h-4.5" />
    }
  }[type];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: "-50%", scale: 0.95 }}
          animate={{ opacity: 1, y: 0, x: "-50%", scale: 1.0 }}
          exit={{ opacity: 0, y: 20, x: "-50%", scale: 0.95 }}
          className={`fixed bottom-8 left-1/2 z-[9999] w-full max-w-[380px] glassmorphism rounded-xl p-4 flex items-center gap-4 ${configs.accent}`}
        >
          {/* Neon side badge */}
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${configs.bgIcon}`}>
            {configs.icon}
          </div>
          
          {/* Label Details */}
          <div className="flex-grow select-none pr-2">
            <span className={`text-[8px] tracking-[0.25em] font-bold block uppercase mb-1 ${configs.title}`}>
              {configs.label}
            </span>
            <span className="text-[11px] font-medium text-zinc-100 tracking-wide uppercase leading-tight block">
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
