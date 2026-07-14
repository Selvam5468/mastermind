"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { twMerge } from "tailwind-merge";

interface ParallaxSectionProps {
  /**
   * Additional Tailwind classes for the outer section container.
   */
  className?: string;
  /**
   * URL of the background image for the parallax effect.
   */
  bgImage?: string;
  /**
   * Speed of the parallax effect (e.g., 0.5 for half scroll speed).
   */
  parallaxSpeed?: number;
  /**
   * The content to be revealed inside the pinned section.
   */
  children: React.ReactNode;
}

export default function ParallaxSection({
  className,
  bgImage,
  parallaxSpeed = 0.5,
  children,
}: ParallaxSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Register ScrollTrigger inside the effect to ensure it only runs on the client
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;

    if (!section || !content) return;

    // 1. Create a pinning ScrollTrigger timeline for the content reveal
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        // Pin the section for 100% of the viewport height while animating
        end: "+=100%",
        pin: true,
        scrub: 1,
      },
    });

    // Animate the children (assuming standard elements like h2, p) sliding up and fading in
    tl.fromTo(
      content.children,
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.2, duration: 1, ease: "power2.out" }
    );

    // 2. Create a separate ScrollTrigger for the Parallax background effect
    let parallaxTrigger: ScrollTrigger | null = null;
    if (bg) {
      // Scale the background up slightly so it doesn't reveal edges when moving
      gsap.set(bg, { scale: 1.2 });
      
      parallaxTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        animation: gsap.to(bg, {
          yPercent: parallaxSpeed * 50,
          ease: "none",
        }),
      });
    }

    // Cleanup phase
    return () => {
      tl.kill();
      if (parallaxTrigger) {
        parallaxTrigger.kill();
      }
      // Revert any lingering scroll triggers on this element
      ScrollTrigger.getAll().forEach((t: ScrollTrigger) => {
        if (t.vars.trigger === section) {
          t.kill();
        }
      });
    };
  }, [parallaxSpeed]);

  return (
    <section
      ref={sectionRef}
      className={twMerge(
        "relative w-full h-screen overflow-hidden flex items-center justify-center",
        className
      )}
    >
      {/* Parallax Background Layer */}
      {bgImage && (
        <div
          ref={bgRef}
          className="absolute inset-0 z-0 w-full h-full bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${bgImage})` }}
          data-speed={parallaxSpeed}
        />
      )}

      {/* Dark Overlay to ensure text readability */}
      {bgImage && (
        <div className="absolute inset-0 z-0 bg-black/60 pointer-events-none" />
      )}

      {/* Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center text-center max-w-4xl px-6"
      >
        {children}
      </div>
    </section>
  );
}
