"use client";

import React from "react";
import { Check, ShieldCheck } from "lucide-react";
import MagneticButton from "./MagneticButton";
import { useRouter } from "next/navigation";

const defaultPlans = [
  {
    name: "Tactical Recruit",
    price: "89",
    desc: "Entry level access to physical training infrastructure.",
    features: [
      "Access to Iron Core Arena (10am - 4pm)",
      "Standard Locker Rooms & Showers",
      "1x Fitness Biometrics Scan / Month",
      "Access to Mobile Progress Tracking logs",
    ],
    highlight: false,
  },
  {
    name: "Elite Commando",
    price: "149",
    desc: "Full conditioning access + elite coaching support.",
    features: [
      "24/7 Unlimited Arena Access",
      "Full access to Cryo-Recovery Lounge",
      "Weekly Biometric Mapping audits",
      "Dedicated Coach assigned to routine reviews",
      "Custom Diet assignment charting templates",
    ],
    highlight: true,
  },
  {
    name: "Elite Director",
    price: "299",
    desc: "Complete 1-on-1 performance management suite.",
    features: [
      "All Elite Commando features",
      "4x 1-on-1 Coaching sessions / Month",
      "Daily biometric hormone & diet review panels",
      "Private VIP locker suites",
      "Unlimited post-workout juice bar nutrition menu",
    ],
    highlight: false,
  },
];

interface PricingSectionProps {
  packages?: any[];
}

export default function PricingSection({ packages = [] }: PricingSectionProps) {
  const router = useRouter();

  return (
    <section className="py-24 px-6 md:px-24 bg-[#0A0A0C] relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16 relative z-10">
        {/* Title */}
        <div className="text-center space-y-3">
          <span className="text-xs uppercase tracking-[0.3em] text-[#ffb3b1]">
            [ Investment Plans ]
          </span>
          <h2 className="text-4xl md:text-7xl font-black font-headline text-white">
            THE <span className="text-rose-500">PROGRAMS</span>
          </h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed">
            Choose your enlistment level. No contracts, cancel anytime. Realize your ultimate physical form.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {(packages && packages.length > 0 ? packages : defaultPlans).map((plan, idx) => (
            <div
              key={idx}
              className={`glass-card rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden transition-all duration-500 ${
                (plan.highlight || idx === 1)
                  ? "border-[#ffb3b1]/40 scale-100 lg:scale-105 shadow-[0_15px_40px_rgba(255,179,177,0.08)] bg-white/5"
                  : "border-white/10 scale-100 opacity-90 hover:opacity-100"
              }`}
            >
              {(plan.highlight || idx === 1) && (
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-[#ffb3b1] to-transparent" />
              )}

              {/* Title, desc & Price */}
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-black font-headline text-white">
                      {plan.name || plan.package_name}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1 max-w-[200px]">
                      {plan.desc || plan.description || "Premium Membership Package"}
                    </p>
                  </div>
                  {(plan.highlight || idx === 1) && (
                    <div className="flex items-center gap-1 px-3 py-1 bg-[#ffb3b1]/10 border border-[#ffb3b1]/20 rounded-full text-[9px] font-bold text-[#ffb3b1] uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>RECOMMENDED</span>
                    </div>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl md:text-5xl font-black font-headline text-white">
                    ${plan.price}
                  </span>
                  <span className="text-zinc-500 text-xs uppercase tracking-wider font-semibold">
                    / {plan.duration_months ? `${plan.duration_months} MONTHS` : 'MONTH'}
                  </span>
                </div>

                {/* Divider */}
                <div className="h-[1px] bg-white/10 w-full" />

                {/* Features List */}
                <ul className="space-y-4">
                  {(plan.features || ["Access to Gym", "Locker Room", "Cardio Equipment"]).map((feat: string, fidx: number) => (
                    <li key={fidx} className="flex items-start gap-3">
                      <div className="p-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-[#ffb3b1] shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs text-zinc-300 leading-tight">
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-8">
                <MagneticButton
                  onClick={() => router.push("/")}
                  className={`w-full py-4 rounded-xl text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 ${
                    (plan.highlight || idx === 1)
                      ? "bg-[#ffb3b1] text-black hover:bg-white"
                      : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
                  }`}
                >
                  Enlist Now
                </MagneticButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
