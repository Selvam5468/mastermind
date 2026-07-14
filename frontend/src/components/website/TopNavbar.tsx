"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Dumbbell } from "lucide-react";

export default function TopNavbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Top Header */}
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex items-center justify-between pointer-events-none"
      >
        {/* Left Logo (User requested to keep original gym logo design) */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="overflow-hidden shrink-0">
            <img src="/Logo.png" alt="Master Mind Logo" className="h-10 w-10 md:h-12 md:w-12 object-contain" />
          </div>
          <div className="hidden sm:flex flex-col justify-center">
            <span className="font-black tracking-[0.1em] text-xl uppercase text-yellow-400 leading-none mb-1">
              MASTER MIND
            </span>
            <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-zinc-300 leading-none">
              Fitness Studio
            </span>
          </div>
        </div>

        {/* Right Button (Your SET 0) */}
        <div className="pointer-events-auto">
          <button className="flex items-center gap-3 px-5 py-2.5 bg-[#1A1A1A]/80 backdrop-blur-md border border-white/10 rounded-md hover:bg-[#2A2A2A] transition-colors">
            <Dumbbell className="w-4 h-4 text-zinc-400" />
            <span className="text-sm font-medium text-white tracking-wide">Your SET</span>
            <span className="flex items-center justify-center bg-[#E54826] text-white text-[10px] font-bold w-4 h-4 rounded-sm leading-none">
              0
            </span>
          </button>
        </div>
      </motion.nav>

      {/* Bottom Floating Navigation */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
      >
        <div className="flex items-center gap-1 px-2 py-2 bg-[#1A1A1A]/90 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl">
          {[
            { name: "Start", active: true },
            { name: "Machines", active: false },
            { name: "Programs", active: false },
            { name: "Coaches", active: false },
            { name: "Transformations", active: false },
            { name: "Memberships", active: false },
          ].map((item, idx) => (
            <button
              key={idx}
              className={`px-5 py-2.5 text-sm tracking-wide font-medium rounded-xl transition-colors flex items-center gap-2 ${
                item.active ? "text-white" : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </motion.div>
    </>
  );
}
