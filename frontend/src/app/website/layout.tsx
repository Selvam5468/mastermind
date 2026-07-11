import React from "react";
import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "./website.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-onest",
});

export const metadata: Metadata = {
  title: "Master Mind | Lifestyle & Fitness Studio",
  description:
    "Premium physical conditioning studio. Bold ideas, shipped with quiet precision.",
};

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${onest.variable} font-sans antialiased text-[#111111] bg-[#ffffff] overflow-x-hidden min-h-screen`}>
      {children}
    </div>
  );
}
