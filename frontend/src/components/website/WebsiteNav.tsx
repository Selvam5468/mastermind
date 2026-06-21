"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell } from "lucide-react";
import MagneticButton from "./MagneticButton";

export default function WebsiteNav() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 select-none ${
        scrolled
          ? "bg-black/80 backdrop-blur-xl border-b border-white/5 py-4"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        
        {/* Brand/Logo Group */}
        <Link href="/website" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 rounded-full border border-red-500/30 flex items-center justify-center bg-black transition-all duration-500 group-hover:border-red-400/60 overflow-hidden shrink-0">
            <img
              src="/Logo.png"
              alt="Muscle Fitness MU-Fi Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="font-headline text-base text-white uppercase tracking-wider transition-colors duration-300">
              Muscle Fitness
            </span>
            <span className="text-[7.5px] text-red-500 font-bold tracking-[0.22em] uppercase transition-colors duration-300">
              MU-Fi REDEFINED
            </span>
          </div>
        </Link>

        {/* Anchors in Center */}
        <nav className="hidden md:flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
          <button
            onClick={() => scrollToSection("programs")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Programs
          </button>
          <button
            onClick={() => scrollToSection("space")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Studio
          </button>
          <button
            onClick={() => scrollToSection("coaches")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Coaches
          </button>
          <button
            onClick={() => scrollToSection("pricing")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Pricing
          </button>
        </nav>

        {/* Member Portal Button */}
        <div>
          <MagneticButton
            onClick={() => router.push("/")}
            className="bg-white/5 border border-white/10 hover:border-red-500/50 hover:bg-red-950/15 text-white hover:text-red-400 font-bold text-[10px] uppercase tracking-[0.18em] py-2.5 px-6 rounded-lg transition-all"
          >
            Member Portal
          </MagneticButton>
        </div>

      </div>
    </header>
  );
}
