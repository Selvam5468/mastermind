"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home, Dumbbell, MapPin, Phone, Mail } from "lucide-react";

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
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20, delay: 2.5 }}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-in-out px-8 md:px-24 py-4 flex items-center justify-between ${
        scrolled 
          ? "bg-[#1f2229]/80 backdrop-blur-md shadow-lg border-b border-white/10" 
          : "bg-transparent"
      }`}
    >
      <div className="flex items-center gap-4 cursor-pointer">
        {/* True Yellow Logo matching image */}
        <div className="overflow-hidden shrink-0">
          <img src="/Logo.png" alt="Master Mind Logo" className="h-10 w-10 md:h-12 md:w-12 object-contain" />
        </div>
        <div className="hidden sm:flex flex-col justify-center">
          <span className="font-black tracking-[0.15em] text-lg uppercase text-yellow-400 leading-none mb-1">
            MASTER MIND
          </span>
          <span className="text-[9px] font-semibold tracking-[0.3em] uppercase text-zinc-400 leading-none">
            Fitness Studio
          </span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-8">
        {[
          { name: "Home", href: "#" },
          { name: "About", href: "#about" },
          { name: "Programs", href: "#programs" },
          { name: "Contact us", href: "#footer" },
        ].map((item) => (
          <a
            key={item.name}
            href={item.href}
            className="font-bold text-sm tracking-wide text-zinc-300 hover:text-white transition-colors"
          >
            {item.name}
          </a>
        ))}
      </div>

      <div className="hidden md:flex items-center gap-4">
        {/* Outlined Pill Button from Image */}
        <a href="#footer" className="flex items-center gap-2 px-6 py-2.5 border border-white/40 text-white rounded-full hover:bg-white hover:text-black transition-all cursor-pointer">
          <span className="font-medium text-sm tracking-wide">Contact us</span>
        </a>
      </div>

      <div className="md:hidden flex gap-4 items-center text-white">
        <Mail className="w-5 h-5 cursor-pointer hover:text-white/80 transition-colors" />
        <Home className="w-5 h-5 cursor-pointer hover:text-white/80 transition-colors" />
        <Dumbbell className="w-5 h-5 cursor-pointer hover:text-white/80 transition-colors" />
      </div>
    </motion.nav>
  );
}
