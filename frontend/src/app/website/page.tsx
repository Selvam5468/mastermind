"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  
  // State for dynamic content
  const [settings, setSettings] = useState<any>(null);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  
  useEffect(() => {
    const fetchWebsiteData = async () => {
      try {
        const [settingsRes, trainersRes, packagesRes, testimonialsRes, bannersRes, galleryRes] = await Promise.all([
          fetch("http://127.0.0.1:8000/api/website-settings/"),
          fetch("http://127.0.0.1:8000/api/trainers/"),
          fetch("http://127.0.0.1:8000/api/packages/"),
          fetch("http://127.0.0.1:8000/api/website-testimonials/"),
          fetch("http://127.0.0.1:8000/api/website-banners/"),
          fetch("http://127.0.0.1:8000/api/website-gallery/")
        ]);
        
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          if (data.length > 0) setSettings(data[0]);
        }
        
        if (bannersRes.ok) {
          const data = await bannersRes.json();
          setBanners(data.filter((b: any) => b.is_active));
        }
        
        if (trainersRes.ok) {
          const data = await trainersRes.json();
          setTrainers(data);
        }

        if (packagesRes.ok) {
          const data = await packagesRes.json();
          setPackages(data);
        }

        if (testimonialsRes.ok) {
          const data = await testimonialsRes.json();
          setTestimonials(data.filter((t: any) => t.is_active));
        }

        if (galleryRes.ok) {
          const data = await galleryRes.json();
          setGallery(data.filter((g: any) => g.is_active));
        }
      } catch (err) {
        console.error("Failed to load website data", err);
      }
    };
    
    fetchWebsiteData();
  }, []);

  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [banners]);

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
        {/* Dynamic Banner Background OR Fallback Canvas */}
        {banners.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentBannerIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 z-0"
            >
              <img src={banners[currentBannerIndex].media_url} alt="Hero Banner" className="w-full h-full object-cover" />
            </motion.div>
          </AnimatePresence>
        ) : (
          <HeroCanvas />
        )}

        {/* Cinematic Black Vignette Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-black/50 to-black/40 pointer-events-none z-0" />
        <div className="absolute inset-0 bg-radial-vignette pointer-events-none z-0" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-24 flex flex-col items-center text-center mt-12 md:mt-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6 md:space-y-8"
          >
            {/* Action Buttons Only (Wording Removed) */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-[60vh]"
            >
              <MagneticButton
                onClick={() => router.push("/dashboard")}
                className="bg-[#ffb3b1] text-black hover:bg-white font-bold text-xs uppercase tracking-[0.2em] py-4 px-10 rounded-xl"
              >
                Access Portal
              </MagneticButton>
              <button
                onClick={() => {
                  document.getElementById("programs")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="border border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 font-bold text-xs uppercase tracking-[0.2em] py-4 px-10 rounded-xl transition-colors cursor-pointer backdrop-blur-sm"
              >
                Explore Warfare
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-zinc-400 animate-bounce pointer-events-none z-10">
          <span className="text-[9px] uppercase tracking-widest font-bold font-headline">Scroll</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#ffb3b1]" />
        </div>
      </section>

      {/* 2. MANIFESTO STRIP */}
      <ManifestMarquee 
        announcementText={settings?.announcement_text} 
        isActive={settings ? settings.is_announcement_active : true} 
      />

      {/* 3. PROGRAMS (Horizontal scroll-jacked track) */}
      <div id="programs">
        <ProgramsSection gallery={gallery} />
      </div>

      {/* 4. THE SPACE (Glowing hotspots section) */}
      <div id="space">
        <HotspotsSection gallery={gallery} />
      </div>

      {/* 5. THE COACHES (3D tilt grid) */}
      <div id="coaches">
        <CoachesSection coaches={trainers} />
      </div>

      {/* 6. BEFORE/AFTER WIPE ACTION */}
      <TransformationsSection />

      {/* 7. PRICING SCHEMAS */}
      <div id="pricing">
        <PricingSection packages={packages} />
      </div>

      {/* 8. TESTIMONY REVIEWS */}
      <TestimonialsSection testimonials={testimonials} />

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
      <footer id="contact" className="bg-black border-t border-white/5 py-16 px-6 md:px-24 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-12">
          {/* Left panel - info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 rounded-full border border-[#ffb3b1]/40 flex items-center justify-center bg-black overflow-hidden">
                <img src="/Logo.png" alt="MU-FI Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-headline text-xl text-white uppercase tracking-wider">
                {settings?.gym_name || "Muscle Fitness MU-Fi"}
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
              <span>{settings?.address || "123 Iron Core Ave, Fitness District, NY 10001"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#ffb3b1] shrink-0" />
              <span>{settings?.phone || "+1 (555) 888-GYM1"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#ffb3b1] shrink-0" />
              <span>{settings?.email || "info@musclefitness.studio"}</span>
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
