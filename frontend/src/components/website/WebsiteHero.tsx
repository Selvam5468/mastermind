"use client";

import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function WebsiteHero() {
  const [heroVideo, setHeroVideo] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/website-settings/")
      .then(async res => {
        if (!res.ok) throw new Error("Server returned " + res.status);
        return res.json();
      })
      .then(data => {
        if (data && data.length > 0 && data[0].hero_video) {
          setHeroVideo(data[0].hero_video);
        }
      })
      .catch(err => console.error("Failed to load settings:", err));
  }, []);

  useLayoutEffect(() => {
    if (!heroRef.current || !bgRef.current || !contentRef.current) return;

    // Check for reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Parallax Background
      gsap.to(bgRef.current, {
        y: "20%",
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        }
      });

      // 2. Entrance Animation for Content (Text Reveal)
      const elements = contentRef.current!.children;
      gsap.fromTo(
        elements,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: "power4.out",
          delay: 0.2
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={heroRef} className="sticky top-0 z-0 w-full h-screen overflow-hidden bg-[#1f2229] flex flex-col justify-center">
      {/* Background Image & Overlay */}
      <div ref={bgRef} className="absolute inset-0 z-0 scale-110">
        {heroVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            src={heroVideo}
            className="w-full h-full object-cover opacity-50 object-center"
          />
        ) : (
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2500&auto=format&fit=crop"
            alt="Gym Background"
            className="w-full h-full object-cover opacity-50 object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1f2229] via-[#1f2229]/20 to-transparent" />
      </div>

      {/* Main Content */}
      <div ref={contentRef} className="relative z-10 px-8 md:px-24 w-full max-w-7xl mx-auto flex flex-col items-start mt-10">

        {/* Top Tag */}
        <div className="flex items-center bg-[#222222] rounded-full p-1 pr-4 mb-6 border border-white/5 opacity-0">
          <span className="bg-[#EBE5D9] text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            NEW
          </span>
          <span className="text-zinc-300 text-xs font-medium ml-3 tracking-wide">
            Master Mind Protocols 2026!
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold leading-[1.05] tracking-tight text-[#EAE8E3] mb-6 max-w-3xl opacity-0">
          <span className="block overflow-hidden"><span className="block">MAKE YOUR GYM</span></span>
          <span className="block overflow-hidden"><span className="block text-[#D3C7B6]">UNPARALLELED</span></span>
        </h1>

        {/* Description */}
        <p className="text-zinc-400 text-sm md:text-base max-w-md font-medium leading-relaxed mb-10 opacity-0">
          We are a complete ecosystem of high-quality fitness solutions. We offer <strong className="text-zinc-200 font-semibold">top-of-the-line equipment</strong> and a variety of services to <strong className="text-zinc-200 font-semibold">set up your gym from scratch.</strong>
        </p>

        {/* CTA Button */}
        <button className="opacity-0 group flex items-center bg-[#2A2A2A] hover:bg-[#333333] transition-all duration-300 rounded-full p-1 pr-1.5 pl-6 hover:scale-105 hover:shadow-[0_8px_30px_rgba(255,255,255,0.1)] overflow-hidden relative">
          <div className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out" />
          <span className="relative z-10 text-white group-hover:text-black text-sm font-semibold tracking-wide mr-4 transition-colors duration-300">View Machines</span>
          <div className="relative z-10 bg-[#D3C7B6] group-hover:bg-black w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300">
            <ArrowRight className="w-5 h-5 text-black group-hover:text-white transition-colors duration-300" />
          </div>
        </button>

      </div>

      {/* Bottom Elements */}
      <div className="absolute bottom-8 left-8 md:left-24 z-20 flex items-center gap-2 cursor-pointer group">
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="text-zinc-400 group-hover:text-white transition-colors"
        >
          ↓
        </motion.span>
        <span className="text-zinc-400 text-sm font-medium tracking-wide group-hover:text-white transition-colors">See more</span>
      </div>

      {/* Bottom Right WhatsApp / Logo */}
      <div className="absolute bottom-8 right-8 md:right-24 z-50 flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end bg-[#111111]/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-red-900/30">
          <span className="text-[8px] text-zinc-500 font-bold tracking-widest uppercase">Official Partners</span>
          <span className="text-red-500 font-bold italic tracking-wider text-xl leading-none">Real<span className="text-white">leader</span></span>
        </div>

        <a href="#" className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(37,211,102,0.4)] hover:scale-110 transition-transform cursor-pointer">
          <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.662-2.06-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
          </svg>
        </a>
      </div>
    </section>
  );
}
