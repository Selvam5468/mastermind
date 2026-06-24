"use client";

import React from "react";

const defaultStatements = [
  "NO SHORTCUTS.",
  "BUILT, NOT BORN.",
  "DISCIPLINE IS ETERNITY.",
  "IGNITE THE SOUL.",
  "HEAVY METAL REIGN.",
  "FORCE THE LIMITS.",
  "PAIN IS POTENCY.",
];

interface ManifestMarqueeProps {
  announcementText?: string;
  isActive?: boolean;
}

export default function ManifestMarquee({ announcementText, isActive = true }: ManifestMarqueeProps) {
  if (!isActive) return null;

  const statements = announcementText 
    ? announcementText.split(",").map(s => s.trim()).filter(s => s.length > 0)
    : defaultStatements;

  return (
    <section className="relative py-12 bg-black border-y border-white/5 overflow-hidden select-none flex flex-col gap-6">
      {/* Dynamic Marquee styles */}
      <style>{`
        @keyframes marquee-ltr {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-rtl {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee-ltr {
          animation: marquee-ltr 25s linear infinite;
        }
        .animate-marquee-rtl {
          animation: marquee-rtl 25s linear infinite;
        }
      `}</style>

      {/* Row 1: Left to Right */}
      <div className="flex w-[200%] overflow-hidden whitespace-nowrap">
        <div className="flex gap-16 pr-16 text-3xl md:text-5xl font-black uppercase text-rose-500/25 tracking-[0.2em] font-headline animate-marquee-ltr">
          {statements.concat(statements).map((text, idx) => (
            <span key={idx} className="inline-block">
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Row 2: Right to Left */}
      <div className="flex w-[200%] overflow-hidden whitespace-nowrap">
        <div className="flex gap-16 pr-16 text-3xl md:text-5xl font-black uppercase text-[#ffb3b1] tracking-[0.25em] font-headline animate-marquee-rtl">
          {statements.concat(statements).map((text, idx) => (
            <span key={idx} className="inline-block">
              {text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
