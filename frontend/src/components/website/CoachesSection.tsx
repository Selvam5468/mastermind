"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Dumbbell, Shield } from "lucide-react";

// Inline Instagram & LinkedIn custom SVGs to support older lucide-react versions
const InstagramIcon = ({ className = "w-4 h-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const LinkedinIcon = ({ className = "w-4 h-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

interface CoachCardProps {
  name: string;
  role: string;
  image: string;
  spec: string;
}

function CoachCard({ name, role, image, spec }: CoachCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    // Calculate rotation coordinates based on pointer position relative to center of the card
    const rotateYVal = ((x - width / 2) / (width / 2)) * 12; // max 12 deg
    const rotateXVal = -(((y - height / 2) / (height / 2)) * 12); // max 12 deg

    setRotateX(rotateXVal);
    setRotateY(rotateYVal);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[400px] rounded-2xl cursor-pointer group select-none transition-all duration-300"
      style={{
        perspective: "1000px",
      }}
    >
      <motion.div
        className="w-full h-full glass-card rounded-2xl p-6 flex flex-col justify-between overflow-hidden relative border border-white/10"
        animate={{
          rotateX,
          rotateY,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        {/* Background Image - grayscale to color */}
        <div
          className="absolute inset-0 bg-cover bg-center grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 opacity-20 group-hover:opacity-30 z-0"
          style={{ backgroundImage: `url(${image})` }}
        />

        {/* Outer glass glow border */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black pointer-events-none" />

        {/* Top bar info */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold tracking-widest text-[#FFD400] uppercase">
            {spec}
          </div>
          <Dumbbell className="w-5 h-5 text-zinc-500 group-hover:text-[#FFD400] transition-colors" />
        </div>

        {/* Bottom content */}
        <div className="relative z-10 space-y-4" style={{ transform: "translateZ(40px)" }}>
          <div>
            <span className="text-[10px] text-[#FFD400] uppercase tracking-widest block font-bold">
              {role}
            </span>
            <h3 className="text-3xl font-black font-headline text-white mt-1 group-hover:text-[#FFD400] transition-colors">
              {name}
            </h3>
          </div>
          <div className="flex gap-4 text-zinc-400">
            <InstagramIcon className="w-4 h-4 hover:text-[#FFD400] cursor-pointer" />
            <LinkedinIcon className="w-4 h-4 hover:text-[#FFD400] cursor-pointer" />
            <Shield className="w-4 h-4 hover:text-[#FFD400] cursor-pointer" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const defaultCoaches = [
  {
    name: "Marcus Vane",
    role: "HEAD OF CONDITIONING",
    spec: "OLYMPIC LIFTS",
    image: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Elena Rostova",
    role: "HYPERTROPHY SPECIALIST",
    spec: "AESTHETIC SCULPTING",
    image: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Darius Cage",
    role: "TACTICAL HIIT COACH",
    spec: "EXPLOSIVE VELOCITY",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop",
  },
];

interface CoachesSectionProps {
  coaches?: any[];
}

import { FadeUpReveal, StaggerGroup } from "@/components/website/AnimationWrappers";

// (Keep interface and default values, just updating the export function)
export default function CoachesSection({ coaches = [] }: CoachesSectionProps) {
  const displayCoaches = coaches.length > 0 ? coaches : defaultCoaches;

  return (
    <section className="py-24 px-6 md:px-24 bg-transparent overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Title */}
        <FadeUpReveal>
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
            <div className="max-w-2xl space-y-4">
              <span className="text-xs uppercase tracking-[0.3em] text-[#FFD400]">
                [ The Command Center ]
              </span>
              <h2 className="text-4xl md:text-6xl font-black font-headline text-white uppercase tracking-tight">
                ELITE <span className="text-[#FFD400]">COMMANDERS</span>
              </h2>
              <p className="text-zinc-400 text-sm max-w-lg mx-auto leading-relaxed mt-4">
                Coached by world-renowned athletes. Our team consists of elite fitness professionals who live, breathe, and teach performance.
              </p>
            </div>
          </div>
        </FadeUpReveal>

        {/* Coaches Grid */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayCoaches.map((coach, idx) => (
            <CoachCard
              key={idx}
              name={coach.name || `${coach.first_name} ${coach.last_name}`}
              role={coach.role || coach.specializations || "TRAINER"}
              spec={coach.spec || coach.employment_type || "ELITE"}
              image={coach.image || coach.profile_picture || "https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=600&auto=format&fit=crop"}
            />
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
