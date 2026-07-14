"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Info } from "lucide-react";

const hotspots = [
  {
    id: 1,
    x: "25%",
    y: "40%",
    title: "Iron Core Arena",
    desc: "Equipped with custom-brushed Olympic platforms, power racks, and dumbbells up to 100kg. Pure heavy iron metal.",
  },
  {
    id: 2,
    x: "65%",
    y: "30%",
    title: "Cardio Hyper-Pulse",
    desc: "Equipped with air runners, high-altitude rowers, and biometric heart rate monitoring fields.",
  },
  {
    id: 3,
    x: "80%",
    y: "75%",
    title: "Cryo-Recovery Room",
    desc: "Luxury post-workout biohacking zone featuring cold plunge tanks, infrared saunas, and custom electrolyte juice bars.",
  },
  {
    id: 4,
    x: "40%",
    y: "65%",
    title: "Biometric Gates",
    desc: "Secure integrated facial recognition biometrics syncing directly to your workout logs in real-time.",
  },
];

export default function HotspotsSection({ gallery = [] }: { gallery?: any[] }) {
  const [activePin, setActivePin] = useState<number | null>(hotspots[0].id);
  
  const bgImage = gallery.length > 0 ? gallery[0].media_url : "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1200&auto=format&fit=crop";

  return (
    <section className="relative py-24 px-6 md:px-24 bg-[#0A0A0C] border-b border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
        {/* Left text panel */}
        <div className="w-full lg:w-1/3 space-y-6">
          <span className="text-xs uppercase tracking-[0.3em] text-[#FFD400]">
            [ Infrastructure Intelligence ]
          </span>
          <h2 className="text-4xl md:text-6xl font-black font-headline text-white mt-3 uppercase tracking-tight">
            FACILITY <span className="text-[#FFD400]">HOTSPOTS</span>
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Our premium facility was engineered to promote extreme biomechanical output. Every sector coordinates focus, physics, and recovery. Hover over the glowing hotspots to audit our layout.
          </p>

          {/* Active Hotspot Info Card */}
          <div className="h-44 relative hidden lg:block">
            <AnimatePresence mode="wait">
              {activePin && (
                <motion.div
                  key={activePin}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card p-6 rounded-xl border border-white/10"
                >
                  <h4 className="text-lg font-bold uppercase tracking-wider text-[#FFD400]">
                    {hotspots.find((h) => h.id === activePin)?.title}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                    {hotspots.find((h) => h.id === activePin)?.desc}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right space diagram panel */}
        <div className="w-full lg:w-2/3 relative h-[350px] md:h-[500px] rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 group">
          {/* Gym layout high-fidelity image */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 group-hover:scale-105 transition-transform duration-1000"
            style={{
              backgroundImage: `url('${bgImage}')`,
            }}
          />

          {/* Overlay grid lines for futuristic blueprint effect */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px]" />

          {/* Interactive hotspot pins */}
          {hotspots.map((pin) => (
            <div
              key={pin.id}
              className="absolute cursor-pointer group/pin"
              style={{ left: pin.x, top: pin.y }}
              onMouseEnter={() => setActivePin(pin.id)}
            >
              {/* Radial pulse animation */}
              <span className="absolute -inset-2.5 rounded-full bg-[#FFD400]/25 animate-ping opacity-75" />
              
              <div
                className={`relative w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  activePin === pin.id
                    ? "bg-[#FFD400] border-[#FFD400] text-black"
                    : "bg-black/80 border-white/20 text-[#FFD400]"
                }`}
              >
                <MapPin className="w-4 h-4" />
              </div>

              {/* Mobile/Tablet Detail Overlay Tooltip */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-10 w-48 p-3 rounded-lg bg-black/90 border border-white/10 text-white opacity-0 pointer-events-none group-hover/pin:opacity-100 lg:group-hover/pin:opacity-0 transition-opacity duration-300 z-20">
                <h5 className="text-xs font-bold uppercase text-[#FFD400]">{pin.title}</h5>
                <p className="text-[10px] text-zinc-400 mt-1 leading-normal">{pin.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
