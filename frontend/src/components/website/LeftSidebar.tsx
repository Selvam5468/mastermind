"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Dumbbell, MapPin, Phone, Mail, ChevronRight } from "lucide-react";
import Link from "next/link";

const navItems = [
  { name: "Home", href: "#", icon: Home },
  { name: "Programs", href: "#programs", icon: Dumbbell },
  { name: "Location", href: "#location", icon: MapPin },
  { name: "Contact", href: "#footer", icon: Phone },
];

export default function LeftSidebar() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.nav
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      className="fixed left-0 top-0 h-screen bg-[#0a0a0a] border-r border-[#ffffff10] z-50 flex flex-col justify-between py-8 transition-all duration-300 ease-in-out"
      style={{ width: isExpanded ? "240px" : "80px" }}
    >
      <div className="flex flex-col items-center px-4 w-full">
        {/* Logo */}
        <Link href="#" className="mb-12 flex items-center justify-center w-full">
          <img
            src="/Logo.png"
            alt="Master Mind Logo"
            className="h-12 w-12 object-contain rounded-xl shrink-0 border border-zinc-800"
          />
          <AnimatePresence>
            {isExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="ml-3 font-bold text-white whitespace-nowrap tracking-wider text-sm"
              >
                MASTER MIND
              </motion.span>
            )}
          </AnimatePresence>
        </Link>

        {/* Links */}
        <div className="flex flex-col gap-4 w-full mt-4">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                className="group relative flex items-center h-12 px-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer w-full overflow-hidden"
              >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-zinc-400 group-hover:text-[#cf8047] transition-colors" />
                </div>
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ delay: idx * 0.05 }}
                      className="ml-4 font-medium text-zinc-300 group-hover:text-white whitespace-nowrap flex items-center justify-between w-full"
                    >
                      {item.name}
                      <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#cf8047]" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </a>
            );
          })}
        </div>
      </div>

      {/* Footer Info in Sidebar */}
      <div className="px-4 w-full flex flex-col items-center">
        <a href="#footer" className="group flex items-center justify-center w-12 h-12 rounded-full border border-zinc-800 hover:border-[#cf8047] transition-colors bg-zinc-900 cursor-pointer mb-4">
          <Mail className="w-4 h-4 text-zinc-400 group-hover:text-[#cf8047]" />
        </a>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center w-full"
            >
              <div className="text-[10px] text-zinc-500 uppercase tracking-widest mt-2 whitespace-nowrap">
                Est. 2018
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
