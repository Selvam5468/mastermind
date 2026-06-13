"use client";

import React, { useState, useEffect } from "react";
import { Activity, Search, Plus, Dumbbell, Tag, Edit, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

interface Exercise {
  id: number;
  name: string;
  category_name: string;
  category: number | null;
  target_muscle: string;
  instructions: string;
  media_url: string;
  image_url: string;
  equipment_required: string;
  difficulty_level: string;
  sets: number;
  reps: string;
  rest_time: string;
  weight_used: string;
}

interface Category {
  id: number;
  name: string;
}

export default function ExerciseLibraryPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    target_muscle: "",
    instructions: "",
    media_url: "",
    image_url: "",
    equipment_required: "",
    difficulty_level: "Beginner",
    sets: 3,
    reps: "12",
    rest_time: "60s",
    weight_used: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchExercises();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/workout-categories/");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchExercises = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/exercises/");
      if (res.ok) {
        const data = await res.json();
        setExercises(data);
      }
    } catch (error) {
      console.error("Failed to fetch exercises:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        category: formData.category ? parseInt(formData.category) : null
      };
      
      const res = await fetch("http://127.0.0.1:8000/api/exercises/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ name: "", category: "", target_muscle: "", instructions: "", media_url: "", image_url: "", equipment_required: "", difficulty_level: "Beginner", sets: 3, reps: "12", rest_time: "60s", weight_used: "" });
        fetchExercises();
      } else {
        alert("Failed to save exercise.");
      }
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this exercise?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/exercises/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchExercises();
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const filteredExercises = exercises.filter(ex => 
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ex.target_muscle && ex.target_muscle.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">Exercise Library</h1>
                <p className="text-sm text-zinc-500 font-medium">Manage and view all workout exercises</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-red-500 transition-colors" />
              <input
                type="text"
                placeholder="Search exercises..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all placeholder:text-zinc-600"
              />
            </div>
            
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-[0_0_15px_rgba(220,38,38,0.4)]"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline uppercase tracking-wider">Add Exercise</span>
            </button>
          </div>
        </div>

        {/* Exercises Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Activity className="w-8 h-8 animate-spin text-red-500" />
          </div>
        ) : filteredExercises.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
            <Dumbbell className="w-12 h-12 mx-auto mb-4 text-zinc-700" />
            <h3 className="text-lg font-bold text-white mb-2">No Exercises Found</h3>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">Get started by adding your first exercise to the library. You can include instructions, target muscles, and reference media.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((exercise) => (
              <motion.div 
                key={exercise.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-5 hover:border-red-500/30 hover:bg-zinc-900 transition-all group overflow-hidden"
              >
                {exercise.image_url && (
                  <div className="w-full h-32 bg-zinc-800 rounded-lg mb-3 overflow-hidden">
                    <img src={exercise.image_url} alt={exercise.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-white group-hover:text-red-400 transition-colors">{exercise.name}</h3>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-zinc-400 hover:text-white bg-zinc-800 rounded-md transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(exercise.id)} className="p-1.5 text-zinc-400 hover:text-red-500 bg-zinc-800 rounded-md transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  {exercise.category_name && (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Tag className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{exercise.category_name}</span>
                    </div>
                  )}
                  {exercise.target_muscle && (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Activity className="w-3.5 h-3.5 text-red-500" />
                      <span className="font-medium text-zinc-300">{exercise.target_muscle}</span>
                    </div>
                  )}
                  {exercise.equipment_required && (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Dumbbell className="w-3.5 h-3.5 text-red-500" />
                      <span className="font-medium text-zinc-300">{exercise.equipment_required}</span>
                    </div>
                  )}
                  {exercise.difficulty_level && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 font-bold uppercase tracking-wider">{exercise.difficulty_level}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <div className="bg-zinc-800/50 px-3 py-1.5 rounded-md text-xs border border-zinc-700/50">
                    <span className="text-zinc-500 uppercase tracking-wider font-semibold mr-1">Sets:</span>
                    <span className="text-white font-medium">{exercise.sets || 3}</span>
                  </div>
                  <div className="bg-zinc-800/50 px-3 py-1.5 rounded-md text-xs border border-zinc-700/50">
                    <span className="text-zinc-500 uppercase tracking-wider font-semibold mr-1">Reps:</span>
                    <span className="text-white font-medium">{exercise.reps || "12"}</span>
                  </div>
                  {exercise.rest_time && (
                    <div className="bg-zinc-800/50 px-3 py-1.5 rounded-md text-xs border border-zinc-700/50">
                      <span className="text-zinc-500 uppercase tracking-wider font-semibold mr-1">Rest:</span>
                      <span className="text-white font-medium">{exercise.rest_time}</span>
                    </div>
                  )}
                  {exercise.weight_used && (
                    <div className="bg-zinc-800/50 px-3 py-1.5 rounded-md text-xs border border-zinc-700/50">
                      <span className="text-zinc-500 uppercase tracking-wider font-semibold mr-1">Weight:</span>
                      <span className="text-white font-medium">{exercise.weight_used}</span>
                    </div>
                  )}
                </div>
                
                <div className="text-sm text-zinc-500 line-clamp-2">
                  {exercise.instructions || "No instructions provided."}
                </div>
              </motion.div>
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
                <Dumbbell className="w-4 h-4 text-red-500" /> Add New Exercise
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Exercise Name</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50">
                    <option value="">None</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Target Muscle</label>
                  <input type="text" value={formData.target_muscle} onChange={(e) => setFormData({...formData, target_muscle: e.target.value})} placeholder="e.g. Chest" className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Equipment Required</label>
                  <input type="text" value={formData.equipment_required} onChange={(e) => setFormData({...formData, equipment_required: e.target.value})} placeholder="e.g. Barbell" className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Difficulty Level</label>
                  <select value={formData.difficulty_level} onChange={(e) => setFormData({...formData, difficulty_level: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Sets</label>
                  <input type="number" value={formData.sets} onChange={(e) => setFormData({...formData, sets: parseInt(e.target.value) || 0})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Reps</label>
                  <input type="text" value={formData.reps} onChange={(e) => setFormData({...formData, reps: e.target.value})} placeholder="e.g. 12" className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Rest Time</label>
                  <input type="text" value={formData.rest_time} onChange={(e) => setFormData({...formData, rest_time: e.target.value})} placeholder="e.g. 60s" className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Weight Used</label>
                  <input type="text" value={formData.weight_used} onChange={(e) => setFormData({...formData, weight_used: e.target.value})} placeholder="e.g. 20kg" className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Image Thumbnail URL</label>
                <input type="text" value={formData.image_url} onChange={(e) => setFormData({...formData, image_url: e.target.value})} placeholder="https://..." className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Instructions</label>
                <textarea rows={3} value={formData.instructions} onChange={(e) => setFormData({...formData, instructions: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 text-white text-sm rounded-lg p-2.5 focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 resize-none"></textarea>
              </div>

              <div className="flex gap-3 pt-4 border-t border-zinc-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider disabled:opacity-50">
                  {isSubmitting ? "Saving..." : "Save Exercise"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
