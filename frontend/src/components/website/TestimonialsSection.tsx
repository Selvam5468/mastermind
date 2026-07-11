"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const defaultReviews = [
  {
    quote: "Muscle Fitness completely re-engineered my mindset toward physical limits. The coaches don't allow lazy shortcuts. It is raw, intense, and elite.",
    author: "Alex Mercer",
    role: "Powerlifter",
    stat: "+35kg Deadlift",
  },
  {
    quote: "The facility runs like a fine-tuned laboratory. Biometric mapping guides every session. The cryo plunge and saunas keep recovery at maximum efficiency.",
    author: "Sarah Jenkins",
    role: "Crossfit Competitor",
    stat: "-8% Body Fat",
  },
  {
    quote: "Finding a studio with this level of hardware combined with elite-level biomechanical data tracking is rare. It is the premier gym in this city.",
    author: "Vikram Dev",
    role: "Aesthetic Athlete",
    stat: "+6.5kg Lean Mass",
  },
];

interface TestimonialsSectionProps {
  testimonials?: any[];
}

export default function TestimonialsSection({ testimonials = [] }: TestimonialsSectionProps) {
  const displayReviews = testimonials.length > 0 ? testimonials : defaultReviews;
  const [index, setIndex] = useState(0);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % displayReviews.length);
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + displayReviews.length) % displayReviews.length);
  };

  return (
    <section className="py-24 px-6 md:px-24 bg-[#0A0A0C] relative overflow-hidden border-b border-white/5">
      <div className="max-w-4xl mx-auto space-y-12 relative z-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="text-xs uppercase tracking-[0.3em] text-[#ffb3b1]">
            [ Field Reports ]
          </span>
          <h2 className="text-4xl md:text-6xl font-black font-headline text-white">
            GYM <span className="text-rose-500">FEEDBACKS</span>
          </h2>
        </div>

        {/* Carousel Card */}
        <div className="relative glass-card rounded-3xl p-8 md:p-12 border border-white/10 min-h-[250px] flex flex-col justify-between">
          <Quote className="absolute top-6 right-8 w-16 h-16 text-rose-500/10 pointer-events-none" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <p className="text-lg md:text-2xl font-light text-zinc-200 italic leading-relaxed">
                "{displayReviews[index].quote || displayReviews[index].review}"
              </p>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-t border-white/5 pt-6">
                <div>
                  <h4 className="text-lg font-bold text-[#ffb3b1] uppercase">
                    {displayReviews[index].author || displayReviews[index].member_name}
                  </h4>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">
                    {displayReviews[index].role}
                  </p>
                </div>
                <div className="px-4 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-full text-xs font-bold text-[#ffb3b1]">
                  RESULT // {displayReviews[index].stat || `${displayReviews[index].rating || 5} STARS`}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls Bar */}
          <div className="flex justify-end gap-3 mt-8">
            <button
              onClick={handlePrev}
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-[#ffb3b1] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 hover:border-[#ffb3b1] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
