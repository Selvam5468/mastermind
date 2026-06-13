"use client";

import React, { useState, useEffect } from "react";
import { ClipboardList, Plus, Dumbbell } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

interface Plan {
  id: number;
  name: string;
  difficulty: string;
  duration_weeks: number;
  description: string;
}

export default function WorkoutPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    difficulty: "Beginner",
    duration_weeks: 4,
    description: ""
  });
  
  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/workout-plans/");
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:8000/api/workout-plans/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ name: "", difficulty: "Beginner", duration_weeks: 4, description: "" });
        fetchPlans();
      } else {
        alert("Failed to save plan");
      }
    } catch (e) {
      console.error(e);
    }
  };
  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">Workout Plans</h1>
                <p className="text-sm text-zinc-500 font-medium">Create and manage multi-week workout plans</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-[0_0_15px_rgba(220,38,38,0.4)]"
          >
            <Plus className="w-4 h-4" />
            <span className="uppercase tracking-wider">Create Plan</span>
          </button>
        </div>

        {plans.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
            <ClipboardList className="w-12 h-12 mx-auto mb-4 text-zinc-700" />
            <h3 className="text-lg font-bold text-white mb-2">No Plans Yet</h3>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">Build your first structured workout plan with scheduled days and exercises.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map(plan => (
              <div key={plan.id} className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-5 hover:border-red-500/30 transition-all">
                <h3 className="text-lg font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex gap-2 mb-3">
                  <span className="text-xs bg-red-500/10 text-red-500 px-2 py-1 rounded font-bold uppercase">{plan.difficulty}</span>
                  <span className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded font-bold uppercase">{plan.duration_weeks} Weeks</span>
                </div>
                <p className="text-sm text-zinc-500 line-clamp-2">{plan.description || "No description."}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-white font-bold tracking-wider uppercase flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-red-500" /> Create New Plan
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Plan Name</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Difficulty</label>
                  <select value={formData.difficulty} onChange={(e) => setFormData({...formData, difficulty: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Duration (Weeks)</label>
                  <input type="number" min="1" max="52" value={formData.duration_weeks} onChange={(e) => setFormData({...formData, duration_weeks: parseInt(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 resize-none"></textarea>
              </div>

              <div className="flex gap-3 pt-4 border-t border-zinc-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider">Cancel</button>
                <button type="submit" className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider">
                  Save Plan
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
