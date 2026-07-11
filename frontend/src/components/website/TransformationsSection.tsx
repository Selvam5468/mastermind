"use client";

import React, { useState, useRef } from "react";

const MoveLeftRightIcon = ({ className = "w-4 h-4" }) => (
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
    <path d="m9 18-6-6 6-6" />
    <path d="m15 6 6 6-6 6" />
  </svg>
);

export default function TransformationsSection() {
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100 percentage
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const { left, width } = containerRef.current.getBoundingClientRect();
    const position = ((clientX - left) / width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // If dragging or simply hovering/moving
    if (e.buttons === 1) {
      handleMove(e.clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <section className="py-24 px-6 md:px-24 bg-[#0A0A0C] border-y border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
        {/* Text Area */}
        <div className="w-full lg:w-2/5 space-y-6">
          <span className="text-xs uppercase tracking-[0.3em] text-[#ffb3b1]">
            [ Empirical Progress ]
          </span>
          <h2 className="text-4xl md:text-6xl font-black font-headline text-white leading-none">
            THE <span className="text-rose-500">CONQUEST</span>
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Muscles are built through continuous micro-failure. We verify progress using precise biometric mapping and structural photography.
          </p>
          <div className="flex gap-8 border-t border-white/10 pt-6">
            <div>
              <span className="text-3xl font-black text-[#ffb3b1] font-headline block">
                -12%
              </span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                AVG BODY FAT REDUCTION
              </span>
            </div>
            <div>
              <span className="text-3xl font-black text-[#ffb3b1] font-headline block">
                +8.5KG
              </span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                AVG LEAN MASS INCREMENT
              </span>
            </div>
          </div>
        </div>

        {/* Before / After Slider Box */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          className="w-full lg:w-3/5 relative h-[300px] md:h-[450px] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-white/10"
        >
          {/* Before Image */}
          <div className="absolute inset-0 bg-[#121414] flex items-center justify-center">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop')",
              }}
            />
            {/* Tag Before */}
            <div className="absolute bottom-4 left-4 z-10 px-3 py-1 bg-black/80 border border-white/10 rounded text-[10px] font-bold text-zinc-400 tracking-wider">
              01 // CONDITIONING LAUNCH
            </div>
          </div>

          {/* After Image (Clipped Overlay) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
            }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1517963879433-6ad2b056d712?q=80&w=1200&auto=format&fit=crop')",
                // ensure background doesn't shift when sliding
                width: containerRef.current?.getBoundingClientRect().width || "100%",
                height: "100%",
              }}
            />
            {/* Tag After */}
            <div className="absolute bottom-4 right-4 z-10 px-3 py-1 bg-rose-500 text-black border border-rose-400 rounded text-[10px] font-bold tracking-wider">
              02 // PEAK DENSITY ACHIEVED
            </div>
          </div>

          {/* Drag Handle Bar */}
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-[#ffb3b1] z-20 pointer-events-none"
            style={{ left: `${sliderPosition}%` }}
          >
            {/* Handle Circle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black border border-[#ffb3b1] flex items-center justify-center shadow-2xl text-[#ffb3b1]">
              <MoveLeftRightIcon className="w-4 h-4 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
