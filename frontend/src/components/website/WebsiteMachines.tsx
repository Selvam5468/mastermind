"use client";

import React, { useRef, useEffect, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MACHINES = [
  {
    id: 1,
    name: "CARDIO",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 2,
    name: "PIN LOADED",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 3,
    name: "PLATE LOADED",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 4,
    name: "CABLE CROSS",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 5,
    name: "BENCHES & RACKS",
    image: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=800&auto=format&fit=crop"
  }
];

export default function WebsiteMachines() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current || !textRef.current || !cardsRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      });

      // 1. Animate the whole section (Box) coming up
      tl.fromTo(
        sectionRef.current,
        { opacity: 0, y: 150, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1, ease: "power4.out" }
      )
      // 2. Animate the text inside
      .fromTo(
        textRef.current,
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1, ease: "power4.out" },
        "-=0.7" // overlap with section animation
      )
      // 3. Animate the cards staggered
      .fromTo(
        cardsRef.current!.children,
        { opacity: 0, y: 80, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          stagger: 0.15,
          ease: "power4.out"
        },
        "-=0.8"
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      id="machines"
      ref={sectionRef}
      className="w-full min-h-screen bg-[#1f2229] rounded-t-[40px] md:rounded-t-[80px] -mt-10 relative z-20 flex flex-col pt-32 pb-40 overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto px-8 md:px-16 flex flex-col h-full justify-center">
        
        {/* Top Text Section */}
        <div className="flex flex-col md:flex-row justify-end mb-24">
          <div ref={textRef} className="md:w-1/2 flex flex-col opacity-0">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-4">
              Exclusive partner of Realleader USA.
            </h3>
            <p className="text-zinc-400 text-base md:text-lg leading-relaxed font-medium">
              Our machines are more than just equipment; they are pieces of design. 
              Ergonomics and quality that transform every workout into a unique experience.
            </p>
          </div>
        </div>

        {/* Cards Row */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-6 mt-auto">
          {MACHINES.map((machine) => (
            <div
              key={machine.id}
              className="flex flex-col group cursor-pointer opacity-0"
            >
              <div className="w-full aspect-[4/5] bg-[#2a2d35] rounded-2xl md:rounded-3xl overflow-hidden relative shadow-lg shadow-black/20 group-hover:shadow-[0_8px_30px_rgba(56,189,248,0.2)] transition-all duration-500 group-hover:-translate-y-2 border border-transparent group-hover:border-[#38bdf8]/30">
                <img 
                  src={machine.image} 
                  alt={machine.name} 
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-110 transition-all duration-700 ease-in-out"
                />
              </div>
              <span className="mt-6 text-sm font-bold text-white tracking-wider uppercase group-hover:text-[#38bdf8] transition-colors">
                {machine.name}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
