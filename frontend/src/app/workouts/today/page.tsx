"use client";

import React, { useState, useEffect } from "react";
import { Activity, PlayCircle, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function TodaysWorkoutPage() {
  const [activeTimer, setActiveTimer] = useState<number | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const [timerActive, setTimerActive] = useState(false);

  // Mock Data
  const [exercises, setExercises] = useState([
    { id: 1, name: "Barbell Bench Press", sets: 3, reps: "10", completedSets: 0 },
    { id: 2, name: "Incline Dumbbell Press", sets: 3, reps: "12", completedSets: 0 },
  ]);

  useEffect(() => {
    let interval: any;
    if (timerActive && timerRemaining > 0) {
      interval = setInterval(() => {
        setTimerRemaining(prev => prev - 1);
      }, 1000);
    } else if (timerRemaining === 0 && timerActive) {
      setTimerActive(false);
      // Play sound or alert
    }
    return () => clearInterval(interval);
  }, [timerActive, timerRemaining]);

  const startTimer = (seconds: number) => {
    setTimerRemaining(seconds);
    setActiveTimer(seconds);
    setTimerActive(true);
  };

  const markSetComplete = (exId: number) => {
    setExercises(prev => prev.map(ex => {
      if (ex.id === exId && ex.completedSets < ex.sets) {
        return { ...ex, completedSets: ex.completedSets + 1 };
      }
      return ex;
    }));
    // Start default 60s rest timer on set completion
    startTimer(60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8 pb-32">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wider uppercase">Today's Workout</h1>
                <p className="text-sm text-zinc-500 font-medium">Your daily assigned exercise checklist</p>
              </div>
            </div>
          </div>
        </div>

        {/* Exercises List */}
        <div className="space-y-4">
          {exercises.map((ex) => (
            <div key={ex.id} className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-5 hover:border-red-500/30 transition-all">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{ex.name}</h3>
                  <p className="text-sm text-zinc-400">Target: {ex.sets} Sets × {ex.reps} Reps</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full font-bold uppercase">
                    {ex.completedSets} / {ex.sets} Sets
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {Array.from({ length: ex.sets }).map((_, i) => {
                  const isComplete = i < ex.completedSets;
                  return (
                    <div key={i} className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                      <span className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Set {i + 1}</span>
                      {isComplete ? (
                        <span className="flex items-center gap-2 text-red-500 text-sm font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-5 h-5" /> Done
                        </span>
                      ) : (
                        <button 
                          onClick={() => markSetComplete(ex.id)}
                          className="bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors border border-red-500/20"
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

      </main>

      {/* Floating Rest Timer Widget */}
      <div className="fixed bottom-0 left-0 right-0 bg-zinc-900/90 backdrop-blur-xl border-t border-red-500/20 p-4 transform transition-transform z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${timerActive ? 'bg-red-500 text-white animate-pulse' : 'bg-zinc-800 text-zinc-400'}`}>
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Rest Timer</h4>
              <p className={`text-2xl font-black tabular-nums ${timerActive && timerRemaining <= 10 ? 'text-red-500' : 'text-zinc-300'}`}>
                {formatTime(timerRemaining)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[30, 60, 90, 120].map((t) => (
              <button
                key={t}
                onClick={() => startTimer(t)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTimer === t && timerActive ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'}`}
              >
                {t}s
              </button>
            ))}
            <button 
              onClick={() => { setTimerActive(false); setTimerRemaining(0); }}
              className="px-4 py-2 bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white rounded-lg text-sm font-bold transition-colors border border-red-500/20 ml-2"
            >
              Stop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
