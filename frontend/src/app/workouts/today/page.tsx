"use client";

import React, { useState, useEffect } from "react";
import { Activity, Clock, CheckCircle2, AlertCircle, Dumbbell, Calendar, Info } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function TodaysWorkoutPage() {
  const [activeTimer, setActiveTimer] = useState<number | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const [timerActive, setTimerActive] = useState(false);

  // Dynamic states
  const [exercises, setExercises] = useState<any[]>([]);
  const [assignedPlan, setAssignedPlan] = useState<any>(null);
  const [todaySchedule, setTodaySchedule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("mufi_user");
    if (!storedUser) {
      setLoading(false);
      setErrorMsg("Please log in to view today's workout.");
      return;
    }
    
    let memberId: number | null = null;
    try {
      const user = JSON.parse(storedUser);
      memberId = user.member_id || null;
    } catch (e) {
      console.error("Failed to parse user details:", e);
    }

    if (!memberId) {
      setLoading(false);
      setErrorMsg("Could not retrieve member profile ID.");
      return;
    }

    fetchAssignedPlan(memberId);
  }, []);

  const fetchAssignedPlan = async (memberId: number) => {
    try {
      // 1. Fetch assignments to find active one for this member
      const assignRes = await fetch("http://127.0.0.1:8000/api/workout-assignments/");
      if (!assignRes.ok) {
        throw new Error("Failed to fetch workout plan assignments.");
      }
      const assignments = await assignRes.json();
      const myAssignment = assignments.find((a: any) => a.member === memberId);

      if (!myAssignment) {
        setLoading(false);
        // No assignment found
        return;
      }

      // 2. Fetch the plan details
      const planRes = await fetch(`http://127.0.0.1:8000/api/workout-plans/${myAssignment.plan}/`);
      if (!planRes.ok) {
        throw new Error("Failed to fetch plan details.");
      }
      const planDetails = await planRes.json();
      setAssignedPlan(planDetails);

      // 3. Find today's schedule
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const todayDayName = days[new Date().getDay()];
      
      const schedule = planDetails.schedules?.find(
        (s: any) => s.day_of_week.toLowerCase() === todayDayName.toLowerCase()
      );

      if (schedule) {
        setTodaySchedule(schedule);
        // Map schedule exercises to page state
        const mapped = (schedule.exercises || []).map((se: any) => ({
          id: se.id,
          name: se.exercise_name,
          sets: se.target_sets || 3,
          reps: se.target_reps || "12",
          restTimeSeconds: se.rest_time_seconds || 60,
          completedSets: 0
        }));
        setExercises(mapped);
      } else {
        setTodaySchedule(null);
        setExercises([]);
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Error connecting to the database server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: any;
    if (timerActive && timerRemaining > 0) {
      interval = setInterval(() => {
        setTimerRemaining(prev => prev - 1);
      }, 1000);
    } else if (timerRemaining === 0 && timerActive) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerRemaining]);

  const startTimer = (seconds: number) => {
    setTimerRemaining(seconds);
    setActiveTimer(seconds);
    setTimerActive(true);
  };

  const markSetComplete = (exId: number) => {
    let restSeconds = 60;
    setExercises(prev => prev.map(ex => {
      if (ex.id === exId && ex.completedSets < ex.sets) {
        restSeconds = ex.restTimeSeconds || 60;
        return { ...ex, completedSets: ex.completedSets + 1 };
      }
      return ex;
    }));
    startTimer(restSeconds);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden pb-32 admin-theme-bg text-white">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-[#38bdf8]" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-wider uppercase">Today's Workout</h1>
              <p className="text-sm text-zinc-500 font-medium">Your daily assigned exercise checklist</p>
            </div>
          </div>
          {assignedPlan && (
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl px-4 py-2 text-right">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">Assigned Cycle</span>
              <span className="text-xs font-bold text-[#38bdf8] uppercase tracking-wider">{assignedPlan.name}</span>
            </div>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <Activity className="w-8 h-8 animate-spin text-[#38bdf8]" />
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Loading Assigned Plan...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && errorMsg && (
          <div className="bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-2xl p-6 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-[#38bdf8]" />
            <p className="text-sm text-zinc-300 font-medium">{errorMsg}</p>
          </div>
        )}

        {/* NO ASSIGNED PLAN STATE */}
        {!loading && !errorMsg && !assignedPlan && (
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
            <Dumbbell className="w-12 h-12 mx-auto mb-4 text-zinc-700 animate-pulse" />
            <h3 className="text-lg font-bold text-white mb-2">No Plan Assigned</h3>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">
              Your profile does not have an active workout plan linked yet. Please consult with your trainer to assign one.
            </p>
          </div>
        )}

        {/* REST DAY STATE */}
        {!loading && !errorMsg && assignedPlan && !todaySchedule && (
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-[#38bdf8]/80" />
            <h3 className="text-lg font-bold text-white mb-2">Rest & Recovery Day</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto">
              There are no exercises scheduled in your plan for today. Focus on active mobility stretching and muscle synthesis.
            </p>
          </div>
        )}

        {/* EXERCISES LIST */}
        {!loading && !errorMsg && todaySchedule && exercises.length === 0 && (
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-12 text-center backdrop-blur-xl">
            <Info className="w-12 h-12 mx-auto mb-4 text-zinc-700" />
            <h3 className="text-lg font-bold text-white mb-2">Empty Schedule</h3>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">
              This scheduled day does not contain any exercises yet.
            </p>
          </div>
        )}

        {!loading && !errorMsg && todaySchedule && exercises.length > 0 && (
          <div className="space-y-4">
            <div className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 flex justify-between items-center text-xs">
              <span className="font-bold text-zinc-300 uppercase tracking-widest">Today's Focus: {todaySchedule.title}</span>
              <span className="text-zinc-500 font-mono italic">{todaySchedule.notes || "Follow target set tempos."}</span>
            </div>

            {exercises.map((ex) => (
              <div key={ex.id} className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-5 hover:border-[#38bdf8]/30 transition-all">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{ex.name}</h3>
                    <p className="text-xs text-zinc-400">Target: {ex.sets} Sets × {ex.reps} Reps // Rest: {ex.restTimeSeconds}s</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-[#38bdf8]/10 text-[#38bdf8] px-3 py-1.5 rounded-full font-bold uppercase border border-[#38bdf8]/20">
                      {ex.completedSets} / {ex.sets} Sets
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {Array.from({ length: ex.sets }).map((_, i) => {
                    const isComplete = i < ex.completedSets;
                    return (
                      <div key={i} className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Set {i + 1}</span>
                        {isComplete ? (
                          <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Complete
                          </span>
                        ) : (
                          <button 
                            onClick={() => markSetComplete(ex.id)}
                            className="bg-red-600/10 text-[#38bdf8] hover:bg-red-600 hover:text-white px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors border border-[#38bdf8]/20 cursor-pointer"
                          >
                            Mark Complete
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* WEEKLY ROUTINE OVERVIEW */}
        {!loading && assignedPlan && (
          <div className="border-t border-zinc-900 pt-8 mt-12">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-4">
              Plan Routine Overview ({assignedPlan.name})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignedPlan.schedules?.map((s: any) => (
                <div key={s.id} className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs bg-[#38bdf8]/10 text-[#38bdf8] px-2 py-0.5 rounded font-bold uppercase">{s.day_of_week}</span>
                    <span className="text-xs font-bold text-zinc-300">{s.title}</span>
                  </div>
                  <p className="text-xs text-zinc-500">{s.exercises?.length || 0} Exercises scheduled</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Floating Rest Timer Widget */}
      <div className="fixed bottom-0 left-0 right-0 bg-zinc-900/90 backdrop-blur-xl border-t border-[#38bdf8]/20 p-4 transform transition-transform z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${timerActive ? 'bg-[#38bdf8] text-white animate-pulse' : 'bg-zinc-800 text-zinc-400'}`}>
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Rest Timer</h4>
              <p className={`text-2xl font-black tabular-nums ${timerActive && timerRemaining <= 10 ? 'text-[#38bdf8]' : 'text-zinc-300'}`}>
                {formatTime(timerRemaining)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[30, 45, 60, 90, 120].map((t) => (
              <button
                key={t}
                onClick={() => startTimer(t)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activeTimer === t && timerActive ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'}`}
              >
                {t}s
              </button>
            ))}
            <button 
              onClick={() => { setTimerActive(false); setTimerRemaining(0); }}
              className="px-4 py-2 bg-red-600/10 text-[#38bdf8] hover:bg-red-600 hover:text-white rounded-lg text-sm font-bold transition-colors border border-[#38bdf8]/20 ml-2 cursor-pointer"
            >
              Stop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
