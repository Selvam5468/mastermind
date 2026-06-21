import React from "react";
import type { Metadata } from "next";
import { Anton, Hanken_Grotesk } from "next/font/google";
import "./website.css";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Muscle Fitness Studio | Elite Strength & Conditioning",
  description:
    "Moody, kinetic, and luxury gym experience. Push your physical limits in our premium glassmorphic facility. No shortcuts, just pure results.",
};

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${anton.variable} ${hankenGrotesk.variable} website-body relative min-h-screen selection:bg-rose-500/20 selection:text-rose-300`}
    >
      {/* Noise/Grain overlay for background depth */}
      <div className="grain-overlay" />
      {children}
    </div>
  );
}
