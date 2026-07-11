"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Dumbbell, ShieldAlert, HeartHandshake, Eye } from "lucide-react";

const programs = [
  {
    num: "01",
    title: "Strength Warfare",
    desc: "Force progressive overload through heavy compound metal lifts. Build absolute raw skeletal force under professional guiding.",
    icon: <Dumbbell className="w-8 h-8 text-[#ffb3b1]" />,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop",
    tag: "HEAVY METAL",
  },
  {
    num: "02",
    title: "Burn Interval Zone",
    desc: "HIIT routines designed to spike your metabolism. Push your cardiac index to absolute limits with explosive power phases.",
    icon: <ShieldAlert className="w-8 h-8 text-[#ffb3b1]" />,
    image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?q=80&w=600&auto=format&fit=crop",
    tag: "METABOLIC ACCELERATION",
  },
  {
    num: "03",
    title: "Hypertrophy Sculpting",
    desc: "Aesthetic muscle isolate conditioning. Targeted hypertrophy to carve clean contours and redefine structural balance.",
    icon: <Eye className="w-8 h-8 text-[#ffb3b1]" />,
    image: "https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?q=80&w=600&auto=format&fit=crop",
    tag: "AESTHETIC BUILD",
  },
  {
    num: "04",
    title: "Functional Combat",
    desc: "Athletic movement routines matching direct real-world utility. Dynamic range, core power, and absolute velocity conditioning.",
    icon: <HeartHandshake className="w-8 h-8 text-[#ffb3b1]" />,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop",
    tag: "ATHLETIC VELOCITY",
  },
];

export default function ProgramsSection({ gallery = [] }: { gallery?: any[] }) {
  // Replace the default images with uploaded gallery images if they exist
  const updatedPrograms = programs.map((prog, index) => {
    // If we have enough gallery images, assign them in order. 
    // Gallery index 1 to 4 could be used here (since index 0 might be used by Hotspots)
    const galleryItem = gallery[index + 1] || gallery[index];
    return {
      ...prog,
      image: galleryItem ? galleryItem.media_url : prog.image
    };
  });

  return (
    <div className="relative py-24 bg-[#0A0A0C]">
      <div className="flex flex-col justify-center overflow-hidden">
        {/* Title Group */}
        <div className="px-6 md:px-24 mb-12 z-10 flex flex-col md:flex-row justify-between items-end gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-[#ffb3b1]">
              [ World Class Arsenal ]
            </span>
            <h2 className="text-4xl md:text-7xl font-black font-headline text-white mt-2">
              GYM <span className="text-rose-500">EQUIPMENT</span>
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-sm tracking-wide">
            Select your discipline. Every machine is scientifically selected to enforce maximum biomechanical performance.
          </p>
        </div>

        {/* Horizontal Track Wrapper */}
        <div className="w-full overflow-x-auto pb-8 hide-scrollbar">
          <div className="flex gap-6 w-max px-6 md:px-24">
            {updatedPrograms.map((prog, idx) => (
              <div
                key={idx}
                className="w-[320px] md:w-[480px] h-[450px] shrink-0 glass-card rounded-2xl relative overflow-hidden group flex flex-col justify-between p-8 border border-white/5 hover:border-white/20 transition-all"
              >
                {/* Background Image with Dark Overlay */}
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-40 transition-opacity duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${prog.image})` }}
                />
                
                {/* Visual Glass highlights */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-90" />

                {/* Top header block */}
                <div className="relative z-10 flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#ffb3b1]">
                      {prog.tag}
                    </span>
                    <span className="text-sm font-light text-zinc-400">
                      {prog.num} // COURSE
                    </span>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-lg group-hover:border-[#ffb3b1]/40 transition-colors duration-300 backdrop-blur-md">
                    {prog.icon}
                  </div>
                </div>

                {/* Bottom title & content block */}
                <div className="relative z-10">
                  <h3 className="text-2xl md:text-4xl font-black font-headline text-white group-hover:text-[#ffb3b1] transition-colors duration-300">
                    {prog.title}
                  </h3>
                  <p className="text-xs md:text-sm text-zinc-300 mt-3 leading-relaxed">
                    {prog.desc}
                  </p>
                  
                  <div className="flex items-center gap-2 mt-6 text-xs text-[#ffb3b1] uppercase font-bold tracking-widest group-hover:translate-x-2 transition-transform duration-300 cursor-pointer">
                    <span>Enlist Course</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
