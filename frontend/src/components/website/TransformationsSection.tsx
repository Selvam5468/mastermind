"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { FadeUpReveal } from "@/components/website/AnimationWrappers";
import MagneticButton from "./MagneticButton";

const defaultTransformations = [
  {
    name: "Alex Rivera",
    duration: "12 Weeks",
    weight_lost: "12kg",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Sarah Chen",
    duration: "16 Weeks",
    weight_lost: "8.5kg",
    image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Marcus Vane",
    duration: "20 Weeks",
    weight_lost: "15kg",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600&auto=format&fit=crop",
  },
];

interface TransformationsSectionProps {
  transformations?: any[];
}

export default function TransformationsSection({ transformations = [] }: TransformationsSectionProps) {
  const displayTransformations = transformations.length > 0 ? transformations : defaultTransformations;
  const router = useRouter();

  return (
    <section className="py-24 px-6 md:px-24 bg-transparent border-y border-white/5">
      <FadeUpReveal>
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
          {/* Text Area */}
          <div className="w-full lg:w-2/5 space-y-6">
            <span className="text-xs uppercase tracking-[0.3em] text-[#FFD400]">
              [ Success Metrics ]
            </span>
            <h2 className="text-4xl md:text-6xl font-black font-headline text-white uppercase tracking-tight">
              PROVEN <span className="text-[#FFD400]">RESULTS</span>
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
              We don't sell memberships; we sell results. See the actual biometric and physical evolutions of our disciplined members.
            </p>

            <div className="pt-4">
              <MagneticButton 
                onClick={() => router.push("/website/gallery")}
                className="px-8 py-3 rounded-full border border-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
              >
                View Full Archive
              </MagneticButton>
            </div>
          </div>

          {/* Transformation Cards (Horizontal scroll on mobile, grid on desktop) */}
          <div className="w-full lg:w-3/5 flex gap-6 overflow-x-auto pb-6 hide-scrollbar snap-x">
            {displayTransformations.slice(0, 3).map((item, idx) => (
              <div 
                key={idx}
                className="min-w-[280px] w-[280px] shrink-0 snap-start glass-card rounded-2xl overflow-hidden border border-white/10 group cursor-pointer"
              >
                {/* Image */}
                <div className="h-48 w-full bg-[#111] relative overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-[#FFD400] uppercase tracking-wider">
                    -{item.weight_lost}
                  </div>
                </div>
                
                {/* Info */}
                <div className="p-5 border-t border-white/5 bg-black/20">
                  <h4 className="text-white font-bold text-lg uppercase tracking-wide">
                    {item.name}
                  </h4>
                  <p className="text-zinc-500 text-xs mt-1 uppercase tracking-wider">
                    {item.duration}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeUpReveal>
    </section>
  );
}
