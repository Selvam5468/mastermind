"use client";

import React, { useState, useEffect } from "react";
import { ClipboardList, Plus, Dumbbell, Edit, Trash2, Activity, AlertCircle, Calendar, Eye, X } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";

interface Plan {
  id: number;
  name: string;
  difficulty: string;
  duration_weeks: number;
  description: string;
}

interface ScheduleFormData {
  day_of_week: string;
  title: string;
  notes: string;
  exercises: {
    exercise: number | "";
    target_sets: number;
    target_reps: number;
    rest_time_seconds: number;
  }[];
}

export default function WorkoutPlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [exercisesLibrary, setExercisesLibrary] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    difficulty: "Beginner",
    duration_weeks: 4,
    description: "",
    schedules: [] as ScheduleFormData[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview state
  const [previewPlan, setPreviewPlan] = useState<any | null>(null);

  // Member states
  const [userRole, setUserRole] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setFormData({
      name: "",
      difficulty: "Beginner",
      duration_weeks: 4,
      description: "",
      schedules: []
    });
  };

  const handleEditClick = (plan: any) => {
    setEditingId(plan.id);
    
    // Convert existing schedules into form format
    const convertedSchedules = (plan.schedules || []).map((s: any) => ({
      day_of_week: s.day_of_week,
      title: s.title,
      notes: s.notes || "",
      exercises: (s.exercises || []).map((ex: any) => ({
        exercise: ex.exercise || ex.exercise_id || "",
        target_sets: ex.target_sets,
        target_reps: ex.target_reps,
        rest_time_seconds: ex.rest_time_seconds
      }))
    }));

    setFormData({
      name: plan.name,
      difficulty: plan.difficulty,
      duration_weeks: plan.duration_weeks,
      description: plan.description || "",
      schedules: convertedSchedules
    });
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingId(null);
    resetForm();
    setIsModalOpen(true);
  };
  
  useEffect(() => {
    const storedUser = localStorage.getItem("mufi_user");
    let isMember = false;
    let mId: number | null = null;
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserRole(user.role);
        if (user.role === "Member") {
          isMember = true;
          mId = user.member_id || null;
          setMemberId(mId);
        }
      } catch (e) {
        console.error("Failed to parse user details:", e);
      }
    }

    fetchExercises();

    if (isMember && mId) {
      fetchMemberAssignedPlan(mId);
    } else {
      fetchPlans();
    }
  }, []);

  const fetchExercises = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/exercises/");
      if (res.ok) {
        const data = await res.json();
        setExercisesLibrary(data);
      }
    } catch (e) {
      console.error("Failed to fetch exercises", e);
    }
  };

  const fetchMemberAssignedPlan = async (mId: number) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const assignRes = await fetch("http://127.0.0.1:8000/api/workout-assignments/");
      if (!assignRes.ok) {
        throw new Error("Failed to fetch workout plan assignments.");
      }
      const assignments = await assignRes.json();
      const myAssignment = assignments.find((a: any) => a.member === mId);

      if (!myAssignment) {
        setPlans([]);
        return;
      }

      const planRes = await fetch(`http://127.0.0.1:8000/api/workout-plans/${myAssignment.plan}/`);
      if (!planRes.ok) {
        throw new Error("Failed to fetch plan details.");
      }
      const planDetails = await planRes.json();
      setPlans([planDetails]);
    } catch (error) {
      console.error(error);
      setErrorMsg("Error connecting to the database server.");
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/workout-plans/");
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      } else {
         setPlans([]);
      }
    } catch (e) {
      console.warn("Backend API not reachable. Loading local workout plans database.", e);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const isEdit = editingId !== null;
    
    const planPayload = {
      name: formData.name,
      difficulty: formData.difficulty,
      duration_weeks: formData.duration_weeks,
      description: formData.description
    };

    try {
      let planId = editingId;
      
      if (isEdit) {
        const res = await fetch(`http://127.0.0.1:8000/api/workout-plans/${planId}/`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(planPayload)
        });
        if (!res.ok) throw new Error("Failed to update plan");
        
        // Fetch and delete existing schedules to recreate them
        const planRes = await fetch(`http://127.0.0.1:8000/api/workout-plans/${planId}/`);
        if (planRes.ok) {
           const planData = await planRes.json();
           for (const s of (planData.schedules || [])) {
             await fetch(`http://127.0.0.1:8000/api/workout-schedules/${s.id}/`, { method: "DELETE" });
           }
        }
      } else {
        const res = await fetch("http://127.0.0.1:8000/api/workout-plans/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(planPayload)
        });
        if (!res.ok) throw new Error("Failed to create plan");
        const createdPlan = await res.json();
        planId = createdPlan.id;
      }

      // Create new schedules and exercises
      for (const schedule of formData.schedules) {
        const schedulePayload = {
          plan: planId,
          day_of_week: schedule.day_of_week,
          title: schedule.title,
          notes: schedule.notes
        };
        const schedRes = await fetch("http://127.0.0.1:8000/api/workout-schedules/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(schedulePayload)
        });
        
        if (schedRes.ok) {
          const createdSched = await schedRes.json();
          for (const ex of schedule.exercises) {
             if (ex.exercise === "") continue; // Skip if no exercise selected
             const exPayload = {
               schedule: createdSched.id,
               exercise: ex.exercise,
               target_sets: ex.target_sets,
               target_reps: ex.target_reps,
               rest_time_seconds: ex.rest_time_seconds
             };
             await fetch("http://127.0.0.1:8000/api/workout-schedule-exercises/", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify(exPayload)
             });
          }
        }
      }

      setIsModalOpen(false);
      setEditingId(null);
      resetForm();
      fetchPlans();
    } catch (e) {
      console.error("Submit error:", e);
      alert("Failed to save plan. Make sure backend is running.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this workout plan?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/workout-plans/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchPlans();
      } else {
        setPlans(plans.filter(p => p.id !== id));
      }
    } catch (error) {
      console.error("Delete error:", error);
      setPlans(plans.filter(p => p.id !== id));
    }
  };

  // Form helpers
  const addSchedule = () => {
    setFormData({
      ...formData,
      schedules: [
        ...formData.schedules,
        { day_of_week: "Monday", title: "", notes: "", exercises: [] }
      ]
    });
  };

  const removeSchedule = (index: number) => {
    const newSchedules = [...formData.schedules];
    newSchedules.splice(index, 1);
    setFormData({ ...formData, schedules: newSchedules });
  };

  const updateSchedule = (index: number, field: string, value: any) => {
    const newSchedules = [...formData.schedules];
    newSchedules[index] = { ...newSchedules[index], [field]: value };
    setFormData({ ...formData, schedules: newSchedules });
  };

  const addExercise = (scheduleIndex: number) => {
    const newSchedules = [...formData.schedules];
    newSchedules[scheduleIndex].exercises.push({
      exercise: "",
      target_sets: 3,
      target_reps: 10,
      rest_time_seconds: 60
    });
    setFormData({ ...formData, schedules: newSchedules });
  };

  const removeExercise = (scheduleIndex: number, exerciseIndex: number) => {
    const newSchedules = [...formData.schedules];
    newSchedules[scheduleIndex].exercises.splice(exerciseIndex, 1);
    setFormData({ ...formData, schedules: newSchedules });
  };

  const updateExercise = (scheduleIndex: number, exerciseIndex: number, field: string, value: any) => {
    const newSchedules = [...formData.schedules];
    newSchedules[scheduleIndex].exercises[exerciseIndex] = {
      ...newSchedules[scheduleIndex].exercises[exerciseIndex],
      [field]: value
    };
    setFormData({ ...formData, schedules: newSchedules });
  };

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden admin-theme-bg text-white">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-[#38bdf8]" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">
                  {userRole === "Member" ? "My Workout Plan" : "Workout Plans"}
                </h1>
                <p className="text-sm text-zinc-500 font-medium">
                  {userRole === "Member" ? "Your custom-tailored weekly training routine" : "Create and manage multi-week workout plans"}
                </p>
              </div>
            </div>
          </div>
          {userRole !== "Member" && (
            <button 
              onClick={handleAddClick}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-[0_0_15px_rgba(220,38,38,0.4)]"
            >
              <Plus className="w-4 h-4" />
              <span className="uppercase tracking-wider">Create Plan</span>
            </button>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <Activity className="w-8 h-8 animate-spin text-[#38bdf8]" />
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Loading Workout Plan...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && errorMsg && (
          <div className="bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-2xl p-6 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-[#38bdf8]" />
            <p className="text-sm text-zinc-300 font-medium">{errorMsg}</p>
          </div>
        )}

        {/* MEMBER DETAILS VIEW */}
        {!loading && !errorMsg && userRole === "Member" && (
          plans.length === 0 ? (
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
              <Dumbbell className="w-12 h-12 mx-auto mb-4 text-zinc-700 animate-pulse" />
              <h3 className="text-lg font-bold text-white mb-2">No Workout Plan Assigned</h3>
              <p className="text-zinc-500 text-sm max-w-md mx-auto">
                You do not have a workout plan assigned to your profile yet. Please consult with your trainer.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {plans.map(plan => (
                <div key={plan.id} className="space-y-8 animate-fade-in">
                  <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden bg-gradient-to-r from-zinc-950/50 to-zinc-900/10">
                    <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div>
                        <h2 className="text-2xl font-black text-white tracking-wider uppercase">{plan.name}</h2>
                        <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest font-mono">Assigned Training Routine</p>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className="px-3 py-1.5 rounded-lg font-bold uppercase border" style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>{plan.difficulty}</span>
                        <span className="px-3 py-1.5 rounded-lg font-bold uppercase" style={{ color: '#ffffff', backgroundColor: '#27272a' }}>{plan.duration_weeks} Weeks</span>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 font-sans max-w-3xl leading-relaxed">
                      {plan.description || "Your custom-tailored workout plan designed to build structural force and target your specific fitness objectives."}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#38bdf8]" /> Weekly Training Routine Focus
                    </h3>
                    <div className="space-y-6">
                      {plan.schedules && plan.schedules.length > 0 ? (
                        plan.schedules.map((schedule: any) => (
                          <div key={schedule.id} className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-5 hover:border-zinc-700 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800 pb-3 mb-4 gap-2">
                              <div className="flex items-center gap-3">
                                <span className="text-xs bg-red-600 text-white px-2.5 py-1 rounded font-black uppercase tracking-wider">
                                  {schedule.day_of_week}
                                </span>
                                <h4 className="text-base font-bold text-zinc-200 uppercase tracking-wide">
                                  {schedule.title}
                                </h4>
                              </div>
                              {schedule.notes && (
                                <span className="text-xs text-zinc-500 font-mono italic">
                                  Notes: {schedule.notes}
                                </span>
                              )}
                            </div>

                            {schedule.exercises && schedule.exercises.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {schedule.exercises.map((se: any) => (
                                  <div key={se.id} className="flex items-center justify-between bg-zinc-950 border border-zinc-900/80 rounded-lg p-3">
                                    <div>
                                      <span className="text-sm font-bold text-white block">{se.exercise_name || se.exercise?.name}</span>
                                      <div className="flex gap-4 mt-1.5">
                                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                                          Sets: <span className="text-[#38bdf8] font-bold">{se.target_sets}</span>
                                        </span>
                                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                                          Reps: <span className="text-[#38bdf8] font-bold">{se.target_reps}</span>
                                        </span>
                                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                                          Rest: <span className="text-[#38bdf8] font-bold">{se.rest_time_seconds}s</span>
                                        </span>
                                      </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                                      <Dumbbell className="w-4 h-4 text-zinc-400" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-zinc-400 uppercase tracking-widest italic pl-1">No specific exercises listed for this day.</p>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500">
                          <p className="text-xs uppercase tracking-wider">No schedules configured for this workout plan.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* TRAINERS/ADMINS STANDARD VIEW */}
        {!loading && !errorMsg && userRole !== "Member" && (
          plans.length === 0 ? (
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
              <ClipboardList className="w-12 h-12 mx-auto mb-4 text-zinc-700" />
              <h3 className="text-lg font-bold text-white mb-2">No Plans Yet</h3>
              <p className="text-zinc-500 text-sm max-w-md mx-auto">Build your first structured workout plan with scheduled days and exercises.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map(plan => (
                <div key={plan.id} className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-5 hover:border-[#38bdf8]/30 hover:bg-zinc-900 transition-all group relative">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-red-400 transition-colors">{plan.name}</h3>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setPreviewPlan(plan)} className="p-1.5 text-zinc-400 hover:text-white bg-zinc-800 rounded-md transition-colors cursor-pointer" title="Preview Plan"><Eye className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleEditClick(plan)} className="p-1.5 text-zinc-400 hover:text-white bg-zinc-800 rounded-md transition-colors cursor-pointer" title="Edit Plan"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(plan.id)} className="p-1.5 text-zinc-400 hover:text-[#38bdf8] bg-zinc-800 rounded-md transition-colors cursor-pointer" title="Delete Plan"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-3 text-xs">
                    <span className="px-2 py-1 rounded font-bold uppercase" style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>{plan.difficulty}</span>
                    <span className="px-2 py-1 rounded font-bold uppercase" style={{ color: '#ffffff', backgroundColor: '#27272a' }}>{plan.duration_weeks} Weeks</span>
                  </div>
                  <p className="text-sm text-zinc-500 line-clamp-2">{plan.description || "No description."}</p>
                </div>
              ))}
            </div>
          )
        )}
      </main>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-100 border border-white/5 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-[#262932]">
              <h2 className="text-white font-bold tracking-wider uppercase flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-red-600" /> {editingId ? "Edit Plan" : "Create New Plan"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-[#38bdf8]">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 scrollbar-thin bg-slate-100">
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Side: Plan Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-red-600 mb-2">Plan Details</h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Plan Name</label>
                    <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-[#1f2229] border border-white/5 text-white text-sm rounded-lg p-2.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Difficulty</label>
                      <select value={formData.difficulty} onChange={(e) => setFormData({...formData, difficulty: e.target.value})} className="w-full bg-[#1f2229] border border-white/5 text-white text-sm rounded-lg p-2.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50">
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Duration (Weeks)</label>
                      <input type="number" min="1" max="52" value={formData.duration_weeks} onChange={(e) => setFormData({...formData, duration_weeks: parseInt(e.target.value)})} className="w-full bg-[#1f2229] border border-white/5 text-white text-sm rounded-lg p-2.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
                    <textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-[#1f2229] border border-white/5 text-white text-sm rounded-lg p-2.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50 resize-none"></textarea>
                  </div>
                </div>

                {/* Right Side: Schedules & Exercises */}
                <div className="space-y-4 border-l border-white/5 pl-8">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-red-600">Weekly Schedule</h3>
                    <button type="button" onClick={addSchedule} className="text-xs bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1 rounded-md flex items-center gap-1 font-semibold shadow-sm">
                      <Plus className="w-3 h-3" /> Add Day
                    </button>
                  </div>

                  {formData.schedules.length === 0 ? (
                    <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs bg-[#1f2229]">
                      No days scheduled yet.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {formData.schedules.map((schedule, sIndex) => (
                        <div key={sIndex} className="bg-[#262932] border border-white/5 shadow-sm rounded-lg p-4 relative">
                          <button type="button" onClick={() => removeSchedule(sIndex)} className="absolute top-2 right-2 text-slate-400 hover:text-[#38bdf8] bg-[#262932] border border-white/5 p-1 rounded shadow-sm">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          
                          <div className="grid grid-cols-2 gap-3 mb-3 pr-8">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Day</label>
                              <select value={schedule.day_of_week} onChange={(e) => updateSchedule(sIndex, "day_of_week", e.target.value)} className="w-full bg-[#1f2229] border border-white/5 text-white text-xs rounded p-1.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50">
                                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                                  <option key={day} value={day}>{day}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Title Focus</label>
                              <input type="text" placeholder="e.g. Upper Body" value={schedule.title} onChange={(e) => updateSchedule(sIndex, "title", e.target.value)} className="w-full bg-[#1f2229] border border-white/5 text-white text-xs rounded p-1.5 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                            </div>
                          </div>

                          {/* Exercises List */}
                          <div className="space-y-2 mt-4">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-bold text-slate-500 uppercase">Exercises ({schedule.exercises.length})</span>
                              <button type="button" onClick={() => addExercise(sIndex)} className="text-[10px] text-red-600 hover:text-[#38bdf8] font-bold uppercase tracking-wider flex items-center gap-1">
                                <Plus className="w-3 h-3" /> Add
                              </button>
                            </div>
                            
                            {schedule.exercises.map((ex, eIndex) => (
                              <div key={eIndex} className="flex gap-2 items-center bg-[#1f2229] p-2 rounded-lg border border-white/5">
                                <div className="flex-1">
                                  <select value={ex.exercise} onChange={(e) => updateExercise(sIndex, eIndex, "exercise", e.target.value)} className="w-full bg-[#262932] border border-white/5 text-white text-xs rounded p-1 mb-1 focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50">
                                    <option value="">Select Exercise...</option>
                                    {exercisesLibrary.map((libEx) => (
                                      <option key={libEx.id} value={libEx.id}>{libEx.name} ({libEx.category_name})</option>
                                    ))}
                                  </select>
                                  <div className="flex gap-2 mt-1">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-slate-500 uppercase font-semibold">Sets</span>
                                      <input type="number" min="1" value={ex.target_sets} onChange={(e) => updateExercise(sIndex, eIndex, "target_sets", parseInt(e.target.value) || 1)} className="w-12 bg-[#262932] border border-white/5 text-white text-[10px] rounded p-0.5 text-center focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-slate-500 uppercase font-semibold">Reps</span>
                                      <input type="number" min="1" value={ex.target_reps} onChange={(e) => updateExercise(sIndex, eIndex, "target_reps", parseInt(e.target.value) || 1)} className="w-12 bg-[#262932] border border-white/5 text-white text-[10px] rounded p-0.5 text-center focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-slate-500 uppercase font-semibold">Rest(s)</span>
                                      <input type="number" min="0" step="10" value={ex.rest_time_seconds} onChange={(e) => updateExercise(sIndex, eIndex, "rest_time_seconds", parseInt(e.target.value) || 0)} className="w-12 bg-[#262932] border border-white/5 text-white text-[10px] rounded p-0.5 text-center focus:border-[#38bdf8]/50 focus:ring-1 focus:ring-[#38bdf8]/50" />
                                    </div>
                                  </div>
                                </div>
                                <button type="button" onClick={() => removeExercise(sIndex, eIndex)} className="text-slate-400 hover:text-[#38bdf8] p-1">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 border-t border-white/5 flex justify-end gap-3 bg-[#262932]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 text-white px-8 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase tracking-wider disabled:opacity-50 shadow-md">
                  {isSubmitting ? "Saving..." : "Save Plan"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      
      {/* Preview Modal */}
      {previewPlan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl scrollbar-thin text-white"
          >
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center sticky top-0 bg-zinc-900 z-10">
              <div>
                <h2 className="text-white text-lg font-bold tracking-wider uppercase flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#38bdf8]" /> Preview Plan: {previewPlan.name}
                </h2>
                <p className="text-xs text-zinc-500 uppercase mt-0.5 tracking-widest font-mono">Routine Structure & Schedules</p>
              </div>
              <button 
                onClick={() => setPreviewPlan(null)} 
                className="text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
            
            <div className="p-5 space-y-6">
              <div className="flex gap-2 text-xs">
                <span className="px-2.5 py-1 rounded font-bold uppercase" style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>{previewPlan.difficulty}</span>
                <span className="px-2.5 py-1 rounded font-bold uppercase" style={{ color: '#ffffff', backgroundColor: '#27272a' }}>{previewPlan.duration_weeks} Weeks</span>
              </div>
              
              {previewPlan.description && (
                <p className="text-sm text-zinc-400 font-sans leading-relaxed">
                  {previewPlan.description}
                </p>
              )}

              <div className="border-t border-zinc-800 pt-5">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#38bdf8]" /> Daily Schedules
                </h3>
                
                {previewPlan.schedules && previewPlan.schedules.length > 0 ? (
                  <div className="space-y-4">
                    {previewPlan.schedules.map((schedule: any) => (
                      <div key={schedule.id} className="bg-zinc-950 border border-zinc-800/80 rounded-xl p-4">
                        <div className="flex justify-between items-center border-b border-zinc-900 pb-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-black uppercase tracking-wider">{schedule.day_of_week}</span>
                            <span className="text-sm font-bold text-zinc-200 uppercase">{schedule.title}</span>
                          </div>
                          {schedule.notes && <span className="text-[10px] text-zinc-500 italic">"{schedule.notes}"</span>}
                        </div>

                        {schedule.exercises && schedule.exercises.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {schedule.exercises.map((se: any) => (
                              <div key={se.id} className="bg-zinc-900/60 border border-zinc-900 rounded-lg p-2.5 flex items-center justify-between text-xs">
                                <div>
                                  <span className="font-bold text-zinc-100 block">{se.exercise_name || se.exercise?.name}</span>
                                  <span className="text-[10px] text-zinc-500">Target: {se.target_sets} Sets × {se.target_reps} Reps (Rest: {se.rest_time_seconds}s)</span>
                                </div>
                                <Dumbbell className="w-3.5 h-3.5 text-zinc-700" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] text-zinc-400 italic">No exercises scheduled for this day.</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400 italic">No schedules configured for this workout plan.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
