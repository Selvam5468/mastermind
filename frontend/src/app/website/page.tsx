"use client";

import React, { useRef } from "react";
import { motion, Variants, useScroll, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { CheckCircle2, Dumbbell } from "lucide-react";
import TopNavbar from "@/components/website/TopNavbar";
import AdvancedCursor from "@/components/website/AdvancedCursor";
import InitialLoader from "@/components/website/InitialLoader";
import EnquiryModal from "@/components/website/EnquiryModal";

export default function WebsitePage() {
  const router = useRouter();
  
  // Track scroll for the whole page
  const { scrollYProgress } = useScroll();

  // 3D Parallax logic for Hero Section (Layers.ai effect)
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.85]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroRotateX = useTransform(scrollYProgress, [0, 0.3], [0, 15]);
  const heroY = useTransform(scrollYProgress, [0, 0.3], ["0%", "10%"]);

  // Reveal animation variants
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 60, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 2.5, // wait for loader
        staggerChildren: 0.15,
      },
    },
  };

  const staggerScrollContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  return (
    <div className="bg-[#1f2229] text-white min-h-screen selection:bg-[#38bdf8] selection:text-white font-sans overflow-x-hidden">
      <InitialLoader />
      <AdvancedCursor />
      <TopNavbar />
      <EnquiryModal />

      {/* 3D Sticky Hero Section Wrapper */}
      <div className="h-screen w-full relative perspective-[1200px]">
        <motion.section 
          className="fixed inset-0 h-screen w-full flex flex-col justify-center px-8 md:px-24 bg-gradient-to-br from-[#2d323c] to-[#1a1d23] z-0 transform-origin-bottom overflow-hidden"
          style={{ 
            scale: heroScale, 
            opacity: heroOpacity, 
            rotateX: heroRotateX,
            y: heroY
          }}
        >
          {/* Topographical Background Pattern */}
          <div 
            className="absolute inset-0 z-0 opacity-[0.15] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
              backgroundSize: '150px 150px'
            }}
          />
          {/* A large topographical abstract image to simulate the reference design */}
          <div className="absolute inset-0 z-0 opacity-[0.25] mix-blend-screen pointer-events-none">
            <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2500&auto=format&fit=crop" className="w-full h-full object-cover grayscale" alt="topography" />
          </div>
          
          {/* Hero Content */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="relative z-10 max-w-5xl mt-20 mx-auto text-center flex flex-col items-center"
          >
            <motion.h1 variants={fadeInUp} className="text-6xl md:text-[7rem] font-black uppercase leading-[0.9] tracking-tighter mb-8 text-white drop-shadow-lg">
              ELITE TRAINING PROTOCOLS
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-sm md:text-base text-zinc-300 font-medium max-w-2xl leading-relaxed mb-8">
              Ignite your physical potential with our world-class trainers, state-of-the-art equipment, and an iron-clad community built on raw discipline. We don't just build muscle; we forge champions.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex gap-4 justify-center">
              {/* Cyan Discover More Button */}
              <a
                href="#programs"
                className="px-6 py-3 bg-[#38bdf8] text-white font-medium tracking-wide text-sm hover:bg-[#0ea5e9] hover:shadow-[0_0_20px_rgba(56,189,248,0.5)] transition-all duration-300 rounded-full flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                Explore Programs
              </a>
            </motion.div>
          </motion.div>
        </motion.section>
      </div>

      {/* Main Content (Slides up over the Hero) */}
      <div className="relative z-10 bg-[#1f2229] shadow-[0_-20px_50px_rgba(0,0,0,0.5)] rounded-t-[3rem] overflow-hidden">
        
        {/* Info Bar - Dark Theme */}
        <section className="bg-[#262932] border-b border-white/5 py-8 px-8 md:px-24">
          <div className="flex flex-col md:flex-row justify-between text-sm tracking-widest uppercase text-zinc-400 gap-4 font-semibold">
            <motion.span initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              Training since 2018
            </motion.span>
            <motion.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              Open 24/7, All Year Round
            </motion.span>
            <motion.span initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              1000+ Members Transformed
            </motion.span>
          </div>
        </section>

        {/* Inside Our Gym / About Us */}
        <section id="about" className="py-32 px-8 md:px-24 bg-[#1f2229]">
          <div className="max-w-7xl mx-auto perspective-[1000px]">
            <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
              <span className="text-[#38bdf8] font-bold tracking-[0.2em] uppercase text-sm">Inside Our Gym</span>
              <h2 className="text-4xl font-black text-white mt-4 uppercase tracking-tight">Where Champions Are Forged</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <p className="text-xl text-zinc-300 leading-relaxed mb-6 font-medium">
                  Master Mind Fitness Studio isn't just a gym; it's a sanctuary for the dedicated. We provide state-of-the-art equipment, an iron-clad community, and the expert guidance you need to obliterate your limits.
                </p>
                <p className="text-lg text-zinc-500 leading-relaxed">
                  Whether you're looking to build raw strength, increase athletic conditioning, or completely transform your physique, our facility is engineered to support your highest ambitions.
                </p>
              </motion.div>

              <motion.div 
                variants={staggerScrollContainer} 
                initial="hidden" 
                whileInView="visible" 
                viewport={{ once: true }} 
                className="grid grid-cols-2 gap-6"
              >
                <motion.div variants={fadeInUp} className="rounded-2xl overflow-hidden shadow-2xl transition-transform hover:-translate-y-2 duration-500">
                  <img src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=800&auto=format&fit=crop" alt="Gym Floor" className="object-cover h-64 w-full" />
                </motion.div>
                <motion.div variants={fadeInUp} className="rounded-2xl overflow-hidden shadow-2xl transition-transform hover:-translate-y-2 duration-500 translate-y-8">
                  <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop" alt="Weights" className="object-cover h-64 w-full" />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section className="py-32 px-8 md:px-24 bg-[#262932] border-y border-white/5">
          <div className="max-w-4xl mx-auto text-center perspective-[1000px]">
            <motion.div
              initial={{ opacity: 0, rotateX: 20, y: 50 }}
              whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              viewport={{ once: true, margin: "-100px" }}
            >
              <p className="text-3xl md:text-5xl font-medium leading-tight text-white">
                We partner with dedicated individuals to build resilient bodies, iron mindsets, and the <span className="text-[#38bdf8] font-bold">discipline</span> that holds them together.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Programs Cards (Dark Theme Cards) */}
        <section id="programs" className="py-32 bg-[#1f2229]">
          <div className="px-8 md:px-24 mb-16 text-center">
            <span className="text-[#38bdf8] font-bold tracking-[0.2em] uppercase text-sm">
              Our Programs
            </span>
            <h2 className="text-4xl font-black text-white mt-4 uppercase">Elite Offerings</h2>
          </div>

          <motion.div
            variants={staggerScrollContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="flex flex-col md:flex-row gap-8 px-8 md:px-24 max-w-7xl mx-auto perspective-[1000px]"
          >
            {[
              {
                title: "Strength Training",
                desc: "Built to conquer. Heavy lifting with expert programming.",
                img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop"
              },
              {
                title: "Athletic Conditioning",
                desc: "Endurance to last. High intensity metabolic conditioning.",
                img: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop"
              },
              {
                title: "Fat Loss Protocol",
                desc: "Science-based approach to leaning out and shaping up.",
                img: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop"
              }
            ].map((prog, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                whileHover={{ y: -10, rotateX: 5, rotateY: -5 }}
                className="group relative flex-1 bg-[#2a2d36] border border-white/10 rounded-2xl shadow-xl hover:shadow-[0_0_30px_rgba(56,189,248,0.15)] hover:border-[#38bdf8]/50 transition-all duration-300 overflow-hidden cursor-pointer"
              >
                <div className="h-48 overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a2d36] to-transparent z-10" />
                  <img
                    src={prog.img}
                    alt={prog.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 opacity-60 mix-blend-luminosity"
                  />
                </div>
                <div className="p-6 relative z-20 -mt-8">
                  <span className="inline-block px-2 py-1 bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/30 rounded-md text-[10px] font-bold uppercase tracking-widest mb-4">
                    0{idx + 1}
                  </span>
                  <h3 className="text-xl font-bold uppercase tracking-tight mb-2 text-white">
                    {prog.title}
                  </h3>
                  <p className="text-zinc-400 text-sm font-medium">
                    {prog.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Pricing Area */}
        <section className="py-32 px-8 md:px-24 bg-[#262932] border-t border-white/5">
          <div className="max-w-7xl mx-auto perspective-[1000px]">
            <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
              <span className="text-[#38bdf8] font-bold tracking-[0.2em] uppercase text-sm">Memberships</span>
              <h2 className="text-4xl font-black text-white mt-4 uppercase">Commit to Greatness</h2>
            </motion.div>

            <motion.div variants={staggerScrollContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Basic", price: "₹1,500", period: "/month", desc: "Access to gym equipment during standard hours.", features: ["Standard Equipment", "Locker Room Access", "Basic App Access"] },
                { title: "Pro", price: "₹2,500", period: "/month", desc: "Full 24/7 access with custom diet charts.", features: ["24/7 Gym Access", "Custom Diet Charts", "Weekly Assessments", "Premium App Access"], highlight: true },
                { title: "Elite", price: "₹4,000", period: "/month", desc: "Complete transformation with personal training.", features: ["Personal Trainer (3x/Week)", "Advanced Macro Planning", "Recovery Sessions", "All Pro Benefits"] }
              ].map((plan, i) => (
                <motion.div 
                  key={i} 
                  variants={fadeInUp}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className={`p-8 rounded-2xl flex flex-col transition-all duration-300 ${plan.highlight ? 'bg-[#2a2d36] border-2 border-[#38bdf8] shadow-[0_0_30px_rgba(56,189,248,0.2)] z-10' : 'bg-[#1f2229] border border-white/10 shadow-xl'}`}
                >
                  {plan.highlight && <span className="bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/30 text-xs font-bold uppercase tracking-widest py-1 px-3 rounded-full self-start mb-4">Most Popular</span>}
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white">{plan.title}</h3>
                  <div className="mt-4 mb-6 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-[#38bdf8]">{plan.price}</span>
                    <span className="text-sm font-medium text-zinc-400">{plan.period}</span>
                  </div>
                  <p className="text-sm mb-8 text-zinc-300 font-medium">{plan.desc}</p>

                  <ul className="space-y-4 mb-10 flex-1">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                        <span className="text-sm font-medium text-zinc-300">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button className={`w-full py-4 rounded-lg font-bold uppercase tracking-widest text-xs transition-colors shadow-sm ${plan.highlight ? 'bg-[#38bdf8] text-white hover:bg-[#0ea5e9]' : 'bg-[#2a2d36] border border-white/10 text-white hover:border-[#38bdf8] hover:text-[#38bdf8]'}`}>
                    Join Now
                  </button>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Footer / Contact */}
        <footer id="footer" className="py-24 px-8 md:px-24 bg-[#1f2229] border-t border-white/5">
          <motion.div
            variants={staggerScrollContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-16 max-w-7xl mx-auto"
          >
            {/* Brand & Mission */}
            <motion.div variants={fadeInUp} className="flex flex-col">
              <div className="flex items-center gap-4 mb-8 cursor-pointer">
                <div className="overflow-hidden shrink-0">
                  <img src="/Logo.png" alt="Master Mind Logo" className="h-16 w-16 object-contain" />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="font-black tracking-[0.15em] text-2xl uppercase text-yellow-400 leading-none mb-1">
                    MASTER MIND
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-zinc-400 leading-none">
                    Fitness Studio
                  </span>
                </div>
              </div>
              <h2 className="text-4xl font-medium text-zinc-400 leading-tight mb-8">
                Ready to transform your life? <br />
                <span className="text-[#38bdf8] font-bold">Let's get to work.</span>
              </h2>
              <button
                onClick={() => router.push("/dashboard")}
                className="self-start px-8 py-4 border border-white/20 bg-[#2a2d36] text-white font-bold tracking-widest uppercase text-xs hover:border-[#38bdf8] hover:text-[#38bdf8] transition-colors rounded-lg"
              >
                Admin Portal
              </button>
            </motion.div>

            {/* Details */}
            <motion.div variants={fadeInUp} className="flex flex-col justify-end gap-12 bg-[#262932] p-8 rounded-2xl border border-white/5">
              <div>
                <span className="block text-xs font-black tracking-[0.2em] uppercase text-[#38bdf8] mb-4">
                  Location
                </span>
                <p className="text-lg text-zinc-300 leading-relaxed max-w-sm font-medium">
                  Plot B, Mudichur Road,<br />
                  Raja Rajeshwari Nagar, West Tambaram,<br />
                  Old Perungalathur, Chennai - 600063.
                </p>
              </div>
              <div>
                <span className="block text-xs font-black tracking-[0.2em] uppercase text-[#38bdf8] mb-4">
                  Contact
                </span>
                <p className="text-lg text-zinc-300 font-medium">
                  9047771217 / 8754585841
                </p>
              </div>
            </motion.div>
          </motion.div>

          <div className="mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between text-xs font-bold tracking-widest text-zinc-500 uppercase max-w-7xl mx-auto">
            <span>© 2026 All Rights Reserved by Mastermind.</span>
            <span>Developed By <a href="https://waynetechindia.com/" target="_blank" rel="noopener noreferrer" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
          </div>
        </footer>

      </div>
    </div>
  );
}

