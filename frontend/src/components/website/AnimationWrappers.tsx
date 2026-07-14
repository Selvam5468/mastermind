"use client";

import React, { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useReducedMotion = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// 1. FadeUpReveal: For sections and single elements
export function FadeUpReveal({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 80 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: delay,
          ease: "power4.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            end: "bottom 60%",
            once: true,
          }
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [prefersReducedMotion, delay]);

  return (
    <div ref={containerRef} className={`opacity-0 ${className}`}>
      {children}
    </div>
  );
}

// 2. StaggerGroup: For grouped elements like cards
export function StaggerGroup({ children, className = "", staggerDelay = 0.15 }: { children: React.ReactNode, className?: string, staggerDelay?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      const elements = containerRef.current!.children;
      // We explicitly animate children
      gsap.fromTo(
        elements,
        { opacity: 0, y: 80 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: staggerDelay,
          ease: "power4.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            end: "bottom 60%",
            once: true,
          }
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [prefersReducedMotion, staggerDelay]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

// 3. ImageReveal: Scales from 1.15 down to 1.0, removes clip path
export function ImageReveal({ src, alt, className = "" }: { src: string, alt: string, className?: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (prefersReducedMotion || !imgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { opacity: 0, scale: 1.15, clipPath: "inset(20% 20% 20% 20%)" },
        {
          opacity: 1,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "power4.out",
          scrollTrigger: {
            trigger: imgRef.current,
            start: "top 80%",
            once: true,
          }
        }
      );
    }, imgRef);
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <img 
      ref={imgRef}
      src={src} 
      alt={alt} 
      className={`opacity-0 ${className}`} 
      style={{ clipPath: "inset(20% 20% 20% 20%)", transform: "scale(1.15)" }}
    />
  );
}
