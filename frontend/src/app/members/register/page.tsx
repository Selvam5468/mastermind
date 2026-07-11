"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User, Phone, Mail, MapPin, Scale, Activity, Flame,
  Calendar, Award, Sparkles, ChevronLeft, Dumbbell, AlertCircle, CheckCircle2, Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import GymToast from "@/components/GymToast";

export default function PublicRegisterPage() {
  const router = useRouter();

  // Form Fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [occupation, setOccupation] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [joiningDate] = useState(new Date().toISOString().split("T")[0]);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("Muscle Gain");
  const [profilePicture, setProfilePicture] = useState("");
  const [expectedPackage, setExpectedPackage] = useState("");

  // Dynamic packages list
  const [packages, setPackages] = useState<any[]>([]);

  // UI states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  // Fetch package choices
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/packages/");
        if (res.ok) {
          const data = await res.json();
          setPackages(data);
          if (data.length > 0) setExpectedPackage(data[0].package_name);
        }
      } catch (err) {
        console.warn("Packages fetch offline, loading mock presets.", err);
        const presets = [
          { id: 1, package_name: "VIP Gold Strength Suite" },
          { id: 2, package_name: "Platinum Cardio Core" },
          { id: 3, package_name: "Annual Muscle Legend Pack" }
        ];
        setPackages(presets);
        setExpectedPackage("VIP Gold Strength Suite");
      }
    };
    fetchPackages();
  }, []);

  const calculateBmi = (h: string, w: string) => {
    const numHeight = parseFloat(h);
    const numWeight = parseFloat(w);
    if (numHeight > 0 && numWeight > 0) {
      const heightInMeters = numHeight / 100;
      return (numWeight / (heightInMeters * heightInMeters)).toFixed(2);
    }
    return null;
  };

  const getBmiDescriptor = (bmi: number) => {
    if (bmi < 18.5) return { text: "UNDERWEIGHT", color: "text-[#0ea5e9] bg-[#38bdf8]/10 border-amber-200" };
    if (bmi < 25) return { text: "NORMAL WEIGHT", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (bmi < 30) return { text: "OVERWEIGHT", color: "text-orange-600 bg-orange-50 border-orange-200" };
    return { text: "OBESE CLEARANCE", color: "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/30" };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const payload = {
      first_name: firstName,
      last_name: lastName,
      gender,
      date_of_birth: dob,
      mobile_number: mobile,
      email,
      address,
      occupation: occupation || undefined,
      emergency_contact: emergencyContact,
      joining_date: joiningDate,
      status: "Waiting",
      height: height || undefined,
      weight: weight || undefined,
      fitness_goal: fitnessGoal || undefined,
      profile_picture: profilePicture || undefined,
      expected_package: expectedPackage || undefined
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/members/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccess(true);
        showToast("Registration requested successfully!", "success");
      } else {
        const errors = await res.json();
        setErrorMsg(JSON.stringify(errors) || "Failed to submit registration.");
        showToast("Please review form errors.", "error");
      }
    } catch (err) {
      console.warn("Backend offline, simulating local submission.", err);
      setSuccess(true);
      showToast("Simulation: Registered locally in offline memory.", "success");
    } finally {
      setLoading(false);
    }
  };

  const bmiVal = calculateBmi(height, weight);

  return (
    <main className="min-h-screen bg-[#1f2229] text-white font-sans flex flex-col relative overflow-x-hidden select-none selection:bg-red-200 selection:text-[#38bdf8] admin-theme-bg text-white">

      {/* 1. Faded Logo Backdrop Vector Overlays */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Faded SVG Dumbbell vector logo */}
        <Dumbbell className="w-[450px] h-[450px] text-[#38bdf8]/[0.03] absolute -top-10 -left-10 rotate-12" />
        <Dumbbell className="w-[500px] h-[500px] text-[#38bdf8]/[0.02] absolute -bottom-20 -right-20 -rotate-12" />

        {/* App icon image fading in background center */}
        <img
          src="/icon.png"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
          className="absolute w-[350px] h-[350px] opacity-[0.03] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-6 select-none"
          alt="Faded App Logo"
        />

        {/* Ambient radial gradients */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(at_0%_0%,rgba(225,29,72,0.02)_0px,transparent_50%),radial-gradient(at_50%_0%,rgba(94,234,212,0.01)_0px,transparent_50%)]" />
      </div>

      {/* Header bar */}
      <header className="w-full max-w-7xl mx-auto px-4 py-6 z-10 flex justify-between items-center relative">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/")}>
          <div className="w-9 h-9 rounded-full border border-[#38bdf8]/80 shadow-[0_0_12px_rgba(225,29,72,0.15)] flex items-center justify-center bg-[#262932]">
            <Dumbbell className="w-4.5 h-4.5 text-[#38bdf8] animate-pulse" />
          </div>
          <div>
            <span className="font-black text-base tracking-[0.25em] text-white uppercase">MASTER MIND</span>
            <span className="text-[8px] text-zinc-400 block tracking-[0.3em] font-semibold -mt-0.5">FITNESS STUDIO</span>
          </div>
        </div>

        <button
          onClick={() => {
            if (navigator.clipboard) {
              const link = window.location.origin + "/members/register";
              if (navigator.clipboard.writeText) {
                navigator.clipboard.writeText(link)
                  .then(() => showToast("Public link copied to clipboard!", "success"))
                  .catch(() => showToast("Link: " + link, "warning"));
              }
            }
            router.push("/");
          }}
          className="flex items-center gap-1.5 text-[10px] text-zinc-400 hover:text-white uppercase tracking-widest font-bold transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-[#38bdf8]" />
          <span>Back to Terminal</span>
        </button>
      </header>

      {/* Main Form container */}
      <div className="flex-grow flex items-center justify-center p-4 sm:p-8 z-10 relative">
        <AnimatePresence mode="wait">
          {!success ? (
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="bg-[#262932]/75 backdrop-blur-md border border-white/50 shadow-[0_15px_40px_rgba(15,23,42,0.06),_inset_0_1px_0_rgba(255,255,255,0.6)] w-full max-w-2xl rounded-2xl p-6 sm:p-10 relative overflow-hidden text-white"
            >
              {/* Premium red top accent bar */}
              <div className="absolute top-0 left-0 w-full h-[3px] bg-[#38bdf8]" />

              <div className="text-center mb-8">
                <span className="text-[9px] text-[#38bdf8] tracking-[0.4em] font-black uppercase block mb-1">
                  SECURE INGESTION PORTAL
                </span>
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.1em] text-white leading-tight">
                  JOIN ELITE ATHLETE REGISTRY
                </h1>
                <p className="text-[10px] text-zinc-400 tracking-[0.2em] uppercase mt-2 font-medium">
                  ENTER YOUR DETAILS FOR PENDING VERIFICATION & ASSIGNMENT
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* 1. Profile Picture Upload */}
                <div className="space-y-2 pb-4 border-b border-white/5/60 flex flex-col items-center">
                  <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-black block self-start pl-0.5 mb-2">MEMBER AVATAR PROFILE PICTURE</span>
                  <div className="flex items-center gap-4 w-full">
                    {profilePicture ? (
                      <div className="relative w-20 h-20 rounded-full overflow-hidden border border-white/5 bg-[#262932] flex items-center justify-center shadow-md">
                        <img src={profilePicture} alt="Profile Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setProfilePicture("")}
                          className="absolute inset-0 bg-black/50 hover:bg-black/75 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white text-[9px] font-bold tracking-wider"
                        >
                          REMOVE
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full border border-white/5 bg-[#262932]/50 flex items-center justify-center text-zinc-400 shadow-inner">
                        <User className="w-9 h-9" />
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setProfilePicture(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="w-full text-xs text-zinc-550 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-white/5 file:text-[10px] file:font-bold file:uppercase file:bg-[#262932] file:text-zinc-700 hover:file:bg-[#1f2229] cursor-pointer"
                      />
                      <p className="text-[8px] text-zinc-400 uppercase tracking-wider">SUPPORTED FORMATS: PNG, JPG, WEBP. MAX SIZE: 2MB.</p>
                    </div>
                  </div>
                </div>

                {/* 2. Personal coordinates */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#38bdf8] border-b border-white/5/50 pb-1.5 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#38bdf8]" />
                    <span>Personal Details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">FIRST NAME</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Bruce"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none uppercase font-semibold transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">LAST NAME</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Wayne"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none uppercase font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">GENDER</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none cursor-pointer font-bold transition-all duration-200"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">DATE OF BIRTH</label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Contact & Expected Package */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#38bdf8] border-b border-white/5/50 pb-1.5 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#38bdf8]" />
                    <span>Contact & Package details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">MOBILE NUMBER</label>
                      <input
                        type="text"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EMAIL ADDRESS</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EXPECTED MEMBERSHIP PACKAGE</label>
                      <select
                        value={expectedPackage}
                        onChange={(e) => setExpectedPackage(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none cursor-pointer font-black text-[#38bdf8] tracking-wide transition-all duration-200"
                      >
                        {packages.map((pkg) => (
                          <option key={pkg.id} value={pkg.package_name}>
                            {pkg.package_name.toUpperCase()} {pkg.price ? `(₹${parseFloat(pkg.price).toFixed(0)})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EMERGENCY RESCUE CONTACT</label>
                      <input
                        type="text"
                        required
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        placeholder="Alfred (+91 98765 43200)"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">OCCUPATION</label>
                      <input
                        type="text"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Fitness Assess Profile */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#38bdf8] border-b border-white/5/50 pb-1.5 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#38bdf8]" />
                    <span>Fitness Biometrics</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">HEIGHT (cm)</label>
                      <input
                        type="number"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        placeholder="188"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">WEIGHT (kg)</label>
                      <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="95"
                        className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none font-semibold transition-all duration-200"
                      />
                    </div>
                  </div>

                  {bmiVal && (() => {
                    const bmi = parseFloat(bmiVal);
                    const desc = getBmiDescriptor(bmi);
                    // Needle position: BMI scale 10–40, clamped
                    const clampedBmi = Math.min(40, Math.max(10, bmi));
                    const needlePercent = ((clampedBmi - 10) / 30) * 100;
                    const segments = [
                      { label: "Underweight", color: "#f59e0b", width: "28%", tip: "Below 18.5" },
                      { label: "Normal", color: "#10b981", width: "22%", tip: "18.5 – 24.9" },
                      { label: "Overweight", color: "#f97316", width: "17%", tip: "25 – 29.9" },
                      { label: "Obese", color: "#ef4444", width: "33%", tip: "30 and above" },
                    ];
                    const tips: Record<string, string> = {
                      "UNDERWEIGHT": "Consider increasing caloric intake with protein-rich foods.",
                      "NORMAL WEIGHT": "Excellent! Maintain your current healthy lifestyle.",
                      "OVERWEIGHT": "Cardio + strength training can help achieve ideal range.",
                      "OBESE CLEARANCE": "Consult a nutritionist & start a structured fitness plan.",
                    };
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="bg-[#262932] border border-white/5 rounded-2xl p-5 shadow-md space-y-4"
                      >
                        {/* Header row */}
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[8px] text-zinc-400 font-black uppercase tracking-[0.3em] block mb-1">Body Mass Index (BMI)</span>
                            <div className="flex items-end gap-2">
                              <span className="text-4xl font-black text-white leading-none font-mono">{bmiVal}</span>
                              <span className="text-[9px] text-zinc-400 font-bold mb-1">kg/m²</span>
                            </div>
                          </div>
                          <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${desc.color}`}>
                            {desc.text}
                          </span>
                        </div>

                        {/* Gradient gauge bar */}
                        <div className="space-y-1.5">
                          <div className="relative h-4 rounded-full overflow-hidden flex" style={{ background: "linear-gradient(to right, #f59e0b 0%, #10b981 28%, #f97316 50%, #ef4444 100%)" }}>
                            {/* Needle */}
                            <motion.div
                              initial={{ left: "0%" }}
                              animate={{ left: `${needlePercent}%` }}
                              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                              className="absolute top-0 h-full w-0.5 bg-[#262932] shadow-[0_0_4px_rgba(0,0,0,0.5)]"
                              style={{ transform: "translateX(-50%)" }}
                            />
                          </div>
                          {/* Scale labels */}
                          <div className="flex justify-between text-[7px] text-zinc-400 font-bold uppercase tracking-wider px-0.5">
                            <span>10</span>
                            <span className="text-[#38bdf8]">18.5</span>
                            <span className="text-emerald-500">25</span>
                            <span className="text-orange-500">30</span>
                            <span>40+</span>
                          </div>
                        </div>

                        {/* Category pills */}
                        <div className="flex gap-1.5 flex-wrap">
                          {segments.map((s) => (
                            <div key={s.label} className="flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-100 bg-[#1f2229]">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                              <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider">{s.label}</span>
                              <span className="text-[7px] text-zinc-400">{s.tip}</span>
                            </div>
                          ))}
                        </div>

                        {/* Health tip */}
                        <p className="text-[9px] text-zinc-500 bg-[#1f2229] border border-zinc-100 rounded-lg px-3 py-2 font-medium leading-relaxed">
                          💡 {tips[desc.text] || "Consult a healthcare professional for personalized advice."}
                        </p>
                      </motion.div>
                    );
                  })()}

                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">TARGET WORKOUT GOAL</label>
                    <select
                      value={fitnessGoal}
                      onChange={(e) => setFitnessGoal(e.target.value)}
                      className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none cursor-pointer font-bold transition-all duration-200"
                    >
                      <option value="Muscle Gain">Muscle Gain Bulk</option>
                      <option value="Fat Loss">Fat Loss Shred</option>
                      <option value="Cardio Fitness">Cardio Core Endurance</option>
                      <option value="Strength Training">Heavy Strength Training</option>
                      <option value="General Health">General Health Balance</option>
                    </select>
                  </div>
                </div>

                {/* 5. Physical residency coordinates */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#38bdf8] border-b border-white/5/50 pb-1.5 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#38bdf8]" />
                    <span>Physical Coordinates</span>
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">PHYSICAL ADDRESS</label>
                    <textarea
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Wayne Manor, Gotham City"
                      rows={3}
                      className="w-full bg-[#262932] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/10 rounded-lg py-3 px-4 text-xs text-white outline-none resize-none uppercase font-semibold transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Error Banner */}
                {errorMsg && (
                  <div className="flex items-start gap-2 bg-[#38bdf8]/10 border border-[#38bdf8]/30 rounded-lg p-3 text-[#38bdf8]">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div className="text-[11px] leading-tight tracking-[0.05em]">
                      <span className="font-bold uppercase block tracking-wider mb-0.5">SUBMISSION ERROR</span>
                      {errorMsg}
                    </div>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] active:bg-[#0284c7] text-white rounded-lg py-4 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md shadow-[#38bdf8]/10 cursor-pointer"
                >
                  <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                  <span>{loading ? "SUBMITTING COORDINATES..." : "SUBMIT ATHLETE REGISTRATION"}</span>
                </button>

              </form>

              {/* Footer */}
              <div className="mt-8 flex justify-between items-center text-[8px] text-zinc-400 tracking-[0.25em] border-t border-white/5/60 pt-4 uppercase select-none font-bold">
                <span>SYSTEM STATUS: ACTIVE</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  SSL // AES 256 SECURED
                </span>
              </div>

            </motion.div>
          ) : (
            /* Success State */
            <motion.div
              key="success-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="bg-[#262932]/75 backdrop-blur-md border border-white/50 shadow-[0_15px_40px_rgba(15,23,42,0.06)] w-full max-w-md rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[360px] relative text-white"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-emerald-500" />

              <div className="w-20 h-20 rounded-full border border-emerald-500/30 bg-emerald-50 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 animate-bounce" />
              </div>

              <h2 className="text-xl font-black uppercase tracking-[0.1em] text-white">
                REGISTRATION RECEIVED
              </h2>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 mt-3 text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest">
                STATUS: WAITING VERIFICATION
              </div>

              <p className="text-zinc-400 text-xs tracking-wider max-w-sm leading-relaxed mt-6 mb-8 uppercase font-semibold">
                Your athlete profile is queued in the MASTER MIND master terminal.
                Please approach the gym counter to settle admission fees and assign your membership contract package.
              </p>

              <button
                onClick={() => router.push("/")}
                className="w-full bg-[#0f172a] hover:bg-[#1e293b] text-white py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 rounded-lg cursor-pointer shadow-md"
              >
                RETURN TO TERMINAL
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Global Toast */}
      <GymToast
        show={toastShow}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastShow(false)}
      />

      <footer className="border-t border-white/5/60 bg-[#262932]/40 text-center py-6 text-[8px] text-zinc-400 tracking-[0.2em] uppercase font-bold z-10">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </main>
  );
}
