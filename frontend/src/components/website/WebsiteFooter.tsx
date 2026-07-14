"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { FadeUpReveal } from "@/components/website/AnimationWrappers";

const InstagramIcon = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const TwitterIcon = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
  </svg>
);

const FacebookIcon = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

export default function WebsiteFooter() {
  return (
    <footer className="relative bg-[#111111] pt-24 pb-12 px-6 md:px-24 border-t border-white/5 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#FFD400]/5 blur-[120px] pointer-events-none" />

      <FadeUpReveal>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
            
            {/* Brand Column */}
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <img src="/Logo.png" alt="Master Mind Logo" className="h-12 w-12 object-contain grayscale brightness-200" />
                <div className="flex flex-col justify-center">
                  <span className="font-black tracking-[0.1em] text-xl uppercase text-[#FFD400] leading-none mb-1">
                    MASTER MIND
                  </span>
                  <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-zinc-400 leading-none">
                    Fitness Studio
                  </span>
                </div>
              </div>
              <p className="text-zinc-400 text-sm max-w-sm leading-relaxed">
                Elite physical conditioning and premium strength infrastructure. We forge unbreakable mindsets and peak physical performance.
              </p>
              <div className="flex items-center gap-4 pt-2">
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFD400] hover:text-black transition-colors text-zinc-400">
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFD400] hover:text-black transition-colors text-zinc-400">
                  <TwitterIcon className="w-4 h-4" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#FFD400] hover:text-black transition-colors text-zinc-400">
                  <FacebookIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Links Column */}
            <div className="space-y-6">
              <h4 className="text-white font-bold uppercase tracking-wider text-sm">Navigation</h4>
              <ul className="space-y-3">
                {["Machines", "Programs", "Coaches", "Transformations", "Memberships"].map((item, idx) => (
                  <li key={idx}>
                    <a href="#" className="text-zinc-500 text-sm hover:text-[#FFD400] transition-colors flex items-center gap-2 group">
                      <span className="w-0 overflow-hidden group-hover:w-3 transition-all duration-300">
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Column */}
            <div className="space-y-6">
              <h4 className="text-white font-bold uppercase tracking-wider text-sm">Headquarters</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li className="leading-relaxed">
                  128 Iron Core Avenue,<br />
                  Metropolis District, 40219
                </li>
                <li>
                  <a href="mailto:elite@mastermind.com" className="hover:text-[#FFD400] transition-colors">
                    elite@mastermind.com
                  </a>
                </li>
                <li>
                  <a href="tel:+18005550199" className="hover:text-[#FFD400] transition-colors">
                    +1 (800) 555-0199
                  </a>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-zinc-600 text-xs font-medium uppercase tracking-wider">
              &copy; {new Date().getFullYear()} Master Mind Fitness Studio. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-zinc-600 text-xs font-medium uppercase tracking-wider hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="text-zinc-600 text-xs font-medium uppercase tracking-wider hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </FadeUpReveal>
    </footer>
  );
}
