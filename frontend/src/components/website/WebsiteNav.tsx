"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dumbbell } from "lucide-react";
import MagneticButton from "./MagneticButton";
import { X } from "lucide-react";

export default function WebsiteNav() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    full_name: "",
    mobile_number: "",
    email: "",
    subject: "",
    message: ""
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/website-enquiries/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiryForm)
      });
      if (res.ok) {
        alert("Enquiry submitted successfully! We will contact you soon.");
        setEnquiryOpen(false);
        setEnquiryForm({ full_name: "", mobile_number: "", email: "", subject: "", message: "" });
      } else {
        alert("Failed to submit enquiry. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting enquiry.");
    }
    setSubmitting(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-700 select-none ${
          scrolled
            ? "bg-[#050510]/80 backdrop-blur-xl border-b border-[#00f0ff]/30 py-3 shadow-[0_4px_30px_rgba(0,240,255,0.15)]"
            : "bg-transparent py-6"
        }`}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,240,255,0.05),transparent)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between relative z-10">
          
          {/* Brand/Logo Group */}
          <Link href="/website" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 rounded-full border-2 border-[#ff003c]/50 flex items-center justify-center bg-[#050510] transition-all duration-700 group-hover:border-[#00f0ff] group-hover:shadow-[0_0_15px_rgba(0,240,255,0.5)] overflow-hidden shrink-0">
              <img
                src="/Logo.png"
                alt="Muscle Fitness MU-Fi Logo"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-headline text-lg text-transparent bg-clip-text bg-gradient-to-r from-[#ff003c] to-[#00f0ff] uppercase tracking-wider transition-colors duration-300 font-black">
                Muscle Fitness
              </span>
              <span className="text-[7.5px] text-[#00f0ff] font-bold tracking-[0.25em] uppercase transition-colors duration-300">
                MU-Fi REDEFINED
              </span>
            </div>
          </Link>

          {/* Anchors in Center */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-400">
            <button onClick={() => scrollToSection("top")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Home
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => scrollToSection("space")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Facilities
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => scrollToSection("programs")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Equipment
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => scrollToSection("coaches")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Coaches
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => scrollToSection("testimonials")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Testimonials
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => scrollToSection("contact")} className="relative hover:text-[#00f0ff] transition-colors cursor-pointer group">
              Location
              <span className="absolute -bottom-1 left-1/2 w-0 h-[2px] bg-[#00f0ff] transition-all duration-300 group-hover:w-full group-hover:left-0 shadow-[0_0_8px_#00f0ff]" />
            </button>
            <button onClick={() => setEnquiryOpen(true)} className="text-[#ff003c] hover:text-[#00f0ff] transition-all cursor-pointer font-black drop-shadow-[0_0_5px_rgba(255,0,60,0.8)] hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]">
              Get Started
            </button>
          </nav>

          {/* Member Portal Button */}
          <div>
            <MagneticButton
              onClick={() => router.push("/")}
              className="relative overflow-hidden bg-transparent border-2 border-[#00f0ff] text-[#00f0ff] font-black text-[10px] uppercase tracking-[0.2em] py-2.5 px-6 rounded-lg transition-all duration-300 hover:bg-[#00f0ff] hover:text-black hover:shadow-[0_0_20px_#00f0ff]"
            >
              Client Portal
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050510]/90 backdrop-blur-md p-4">
          <div className="bg-[#0A0A15] border border-[#00f0ff]/50 rounded-2xl w-full max-w-lg p-8 relative shadow-[0_0_50px_rgba(0,240,255,0.2)] overflow-hidden">
            {/* Glowing Orbs in Background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff003c]/20 blur-[60px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#00f0ff]/20 blur-[60px] rounded-full pointer-events-none" />
            
            <button onClick={() => setEnquiryOpen(false)} className="absolute top-4 right-4 text-[#00f0ff]/50 hover:text-[#00f0ff] cursor-pointer transition-colors z-20">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00f0ff] to-[#ff003c] uppercase tracking-wider mb-2 font-headline relative z-10">Submit Enquiry</h2>
            <p className="text-[#00f0ff]/60 text-xs mb-6 uppercase tracking-widest relative z-10">We will get back to you shortly.</p>
            
            <form onSubmit={submitEnquiry} className="space-y-4 relative z-10">
              <input required type="text" placeholder="Full Name" value={enquiryForm.full_name} onChange={e => setEnquiryForm({...enquiryForm, full_name: e.target.value})} className="w-full bg-[#050510]/80 border border-[#00f0ff]/30 rounded-xl px-4 py-3 text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)] transition-all" />
              <input required type="text" placeholder="Mobile Number" value={enquiryForm.mobile_number} onChange={e => setEnquiryForm({...enquiryForm, mobile_number: e.target.value})} className="w-full bg-[#050510]/80 border border-[#00f0ff]/30 rounded-xl px-4 py-3 text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)] transition-all" />
              <input required type="email" placeholder="Email Address" value={enquiryForm.email} onChange={e => setEnquiryForm({...enquiryForm, email: e.target.value})} className="w-full bg-[#050510]/80 border border-[#00f0ff]/30 rounded-xl px-4 py-3 text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)] transition-all" />
              <input required type="text" placeholder="Subject" value={enquiryForm.subject} onChange={e => setEnquiryForm({...enquiryForm, subject: e.target.value})} className="w-full bg-[#050510]/80 border border-[#00f0ff]/30 rounded-xl px-4 py-3 text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)] transition-all" />
              <textarea required placeholder="Message" value={enquiryForm.message} onChange={e => setEnquiryForm({...enquiryForm, message: e.target.value})} className="w-full bg-[#050510]/80 border border-[#00f0ff]/30 rounded-xl px-4 py-3 text-sm text-[#00f0ff] placeholder-[#00f0ff]/30 focus:outline-none focus:border-[#00f0ff] focus:shadow-[0_0_10px_rgba(0,240,255,0.3)] min-h-[100px] transition-all"></textarea>
              <button disabled={submitting} type="submit" className="w-full bg-gradient-to-r from-[#00f0ff] to-[#ff003c] hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] text-white font-black py-4 rounded-xl uppercase tracking-widest text-xs transition-all duration-300">
                {submitting ? "Submitting..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
