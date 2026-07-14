"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import Lenis from "@studio-freight/lenis";

// Define the shape of our context
interface SmoothScrollContextType {
  scrollY: number;
  scrollProgress: number;
  getScrollProgress: () => number;
}

// Create the context
const SmoothScrollContext = createContext<SmoothScrollContextType>({
  scrollY: 0,
  scrollProgress: 0,
  getScrollProgress: () => 0,
});

// Hook to use the context
export const useSmoothScroll = () => useContext(SmoothScrollContext);

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reqIdRef = useRef<number>(0);
  
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Method to manually get scroll progress based on page height
  const getScrollProgress = useCallback(() => {
    if (typeof window === "undefined") return 0;
    
    // Calculate total scrollable distance
    const totalScrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    if (totalScrollHeight <= 0) return 0;
    
    return window.scrollY / totalScrollHeight;
  }, []);

  useEffect(() => {
    // Initialize Lenis
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });
    
    lenisRef.current = lenis;

    // Sync Lenis scroll event to React State
    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      setScrollY(scroll);
      setScrollProgress(getScrollProgress());
    });

    // RAF loop to update Lenis
    const raf = (time: number) => {
      lenis.raf(time);
      reqIdRef.current = requestAnimationFrame(raf);
    };

    reqIdRef.current = requestAnimationFrame(raf);

    // Cleanup on unmount
    return () => {
      lenis.destroy();
      cancelAnimationFrame(reqIdRef.current);
    };
  }, [getScrollProgress]);

  return (
    <SmoothScrollContext.Provider value={{ scrollY, scrollProgress, getScrollProgress }}>
      <div data-scroll-container>
        {children}
      </div>
    </SmoothScrollContext.Provider>
  );
}
