"use client";

import React from "react";
import TopNavbar from "@/components/website/TopNavbar";
import AdvancedCursor from "@/components/website/AdvancedCursor";
import InitialLoader from "@/components/website/InitialLoader";
import EnquiryModal from "@/components/website/EnquiryModal";
import WebsiteHero from "@/components/website/WebsiteHero";
import WebsiteMachines from "@/components/website/WebsiteMachines";

import ProgramsSection from "@/components/website/ProgramsSection";
import TestimonialsSection from "@/components/website/TestimonialsSection";
import PricingSection from "@/components/website/PricingSection";
import CoachesSection from "@/components/website/CoachesSection";
import TransformationsSection from "@/components/website/TransformationsSection";
import GymExperience from "@/components/website/GymExperience";
import WebsiteFooter from "@/components/website/WebsiteFooter";

export default function WebsitePage() {
  return (
    <div className="bg-[#0A0A0A] text-[#FFFFFF] min-h-screen selection:bg-[#FFD400] selection:text-[#0A0A0A] font-sans relative">
      <InitialLoader />
      <AdvancedCursor />
      <TopNavbar />
      <EnquiryModal />

      {/* 00 Cinematic Hero Section matching new design */}
      <WebsiteHero />

      {/* 01 Machines Section with Sand Color and Floating Cards */}
      <div className="relative z-10 bg-[#1f2229]">
        <WebsiteMachines />
        <ProgramsSection />
        <CoachesSection />
        <TestimonialsSection />
        <TransformationsSection />
        <PricingSection />
        <GymExperience />
        <WebsiteFooter />
      </div>
    </div>
  );
}
