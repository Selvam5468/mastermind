"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";

// Importing custom components
import WebsiteNav from "@/components/website/WebsiteNav";
import CustomCursor from "@/components/website/CustomCursor";
import HeroCanvas from "@/components/website/HeroCanvas";
import ManifestMarquee from "@/components/website/ManifestMarquee";
import ProgramsSection from "@/components/website/ProgramsSection";
import HotspotsSection from "@/components/website/HotspotsSection";
import CoachesSection from "@/components/website/CoachesSection";
import TransformationsSection from "@/components/website/TransformationsSection";
import PricingSection from "@/components/website/PricingSection";
import TestimonialsSection from "@/components/website/TestimonialsSection";
import MagneticButton from "@/components/website/MagneticButton";

export default function WebsitePage() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as const, // easeOutQuart
      },
    },
  };

  return (
    <main className="relative z-10 select-none">
      {/* Interactive Custom Cursor */}
      <CustomCursor />

      {/* Floating Website Navigation */}
      <WebsiteNav />

      {/* 1. HERO SECTION (Continuous 3D Scene + Overlaid Kinetic Type) */}
      <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
        {/* React Three Fiber Canvas Background */}
        <HeroCanvas />

        {/* Cinematic Black Vignette Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-transparent to-black/40 pointer-events-none z-0" />
        <div className="absolute inset-0 bg-radial-vignette pointer-events-none z-0" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-24 flex flex-col items-center text-center mt-12 md:mt-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6 md:space-y-8"
          >
            {/* Shimmering Badge */}
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-[0.25em] text-[#ffb3b1]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              <span>EST. 2026 // KINETIC LABORATORY</span>
            </motion.div>

            {/* Huge Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-8xl lg:text-[110px] font-black uppercase leading-[0.9] tracking-tighter text-white font-headline"
            >
              FORGED IN <br />
              <span className="text-[#ffb3b1] block md:inline-block">IRON & SWEAT</span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              variants={itemVariants}
              className="text-xs md:text-sm text-zinc-400 font-light tracking-[0.3em] uppercase max-w-md mx-auto leading-relaxed"
            >
              NO GIMMICKS. NO ACCIDENTAL GAINS. JUST SCIENTIFIC CONDITIONING FOR HIGH-PERFORMANCE ATHLETES.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
            >
              <MagneticButton
                onClick={() => router.push("/")}
                className="bg-[#ffb3b1] text-black hover:bg-white font-bold text-xs uppercase tracking-[0.2em] py-4 px-10 rounded-xl"
              >
                Access Portal
              </MagneticButton>
              <button
                onClick={() => {
                  document.getElementById("programs")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="border border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 font-bold text-xs uppercase tracking-[0.2em] py-4 px-10 rounded-xl transition-colors cursor-pointer"
              >
                Explore Warfare
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-zinc-600 animate-bounce pointer-events-none">
          <span className="text-[9px] uppercase tracking-widest font-bold font-headline">Scroll</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#ffb3b1]" />
        </div>
      </section>

      {/* 2. MANIFESTO STRIP */}
      <ManifestMarquee />

      {/* 3. PROGRAMS (Horizontal scroll-jacked track) */}
      <div id="programs">
        <ProgramsSection />
      </div>

      {/* 4. THE SPACE (Glowing hotspots section) */}
      <div id="space">
        <HotspotsSection />
      </div>

      {/* 5. THE COACHES (3D tilt grid) */}
      <div id="coaches">
        <CoachesSection />
      </div>

      {/* 6. BEFORE/AFTER WIPE ACTION */}
      <TransformationsSection />

      {/* 7. PRICING SCHEMAS */}
      <div id="pricing">
        <PricingSection />
      </div>

      {/* 8. TESTIMONY REVIEWS */}
      <TestimonialsSection />

      {/* 9. THE FINAL CTA ENLISTMENT GRID */}
      <section className="py-24 px-6 md:px-24 bg-[#0A0A0C] border-t border-white/5 relative overflow-hidden flex flex-col items-center text-center">
        {/* Glow behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-rose-500/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-2xl space-y-6 relative z-10">
          <span className="text-xs uppercase tracking-[0.3em] text-[#ffb3b1] block">
            [ Next Step ]
          </span>
          <h2 className="text-4xl md:text-6xl font-black font-headline text-white leading-none">
            ENLIST IN THE <br />
            <span className="text-rose-500">CONQUEST</span>
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed max-w-md mx-auto">
            Ready to rewrite your biology? Access our secure member portal to finalize your onboarding coordinates.
          </p>

          <div className="pt-4">
            <MagneticButton
              onClick={() => router.push("/")}
              className="bg-[#ffb3b1] text-black hover:bg-white font-bold text-xs uppercase tracking-[0.25em] py-4.5 px-12 rounded-2xl shadow-xl shadow-rose-500/10"
            >
              Sign In To Portal
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 10. Sleek Minimal Footer */}
      <footer className="bg-black border-t border-white/5 py-16 px-6 md:px-24 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-12">
          {/* Left panel - info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 rounded-full border border-[#ffb3b1]/40 flex items-center justify-center bg-black overflow-hidden">
                <img src="/Logo.png" alt="MU-FI Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-headline text-xl text-white uppercase tracking-wider">
                Muscle Fitness MU-Fi
              </span>
            </div>
            <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
              Premium physical conditioning studio. Redefining bio-energetic potential through science, iron, and grit.
            </p>
          </div>

          {/* Center Coordinates panel */}
          <div className="space-y-4 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#ffb3b1] shrink-0" />
              <span>123 Iron Core Ave, Fitness District, NY 10001</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#ffb3b1] shrink-0" />
              <span>+1 (555) 888-GYM1</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#ffb3b1] shrink-0" />
              <span>info@musclefitness.studio</span>
            </div>
          </div>

          {/* Right admin redirect panel */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push("/")}
              className="text-xs font-bold uppercase tracking-wider text-[#ffb3b1] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Employee Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-zinc-600 tracking-widest uppercase">
              © 2026 Muscle Fitness Studio. All Rights Reserved.
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
