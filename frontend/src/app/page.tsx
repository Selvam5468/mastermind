"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { User, Lock, Dumbbell, AlertCircle, Eye, EyeOff, ShieldAlert } from "lucide-react";
import ThreeCanvas from "@/components/ThreeCanvas";

export default function LoginPage() {
  const router = useRouter();

  // Animation states: 'loading' | 'intro' | 'form'
  const [stage, setStage] = useState<"loading" | "intro" | "form">("loading");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Password reset states
  const [firstLoginUser, setFirstLoginUser] = useState<any>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  // Trigger state update after hydration
  useEffect(() => {
    setStage("intro");
  }, []);

  const handleIntroComplete = () => {
    if (stage === "intro") {
      setStage("form");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      // Connect to Django backend REST API
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Authenticated successfully! Save JWT tokens
        localStorage.setItem("mufi_access_token", data.access);
        localStorage.setItem("mufi_refresh_token", data.refresh);
        localStorage.setItem("mufi_user", JSON.stringify(data.user));

        if (data.user.is_first_login) {
          setFirstLoginUser(data.user);
          setIsResetModalOpen(true);
        } else {
          setSuccess(true);
          // Brief premium success delay for transition effect
          setTimeout(() => {
            if (data.user.role === "Trainer") {
              router.push("/trainer-dashboard");
            } else if (data.user.role === "Member") {
              router.push("/member-dashboard");
            } else {
              router.push("/dashboard");
            }
          }, 1500);
        }
      } else {
        // Validation failed
        setErrorMessage(data.error || "Access Denied. Check credentials.");
      }
    } catch (err) {
      // API Connection failed, let's also provide static fallback for ease of offline review
      console.warn("Backend API not reachable. Checking statically...", err);

      if (username === "admin" && password === "Admin@123") {
        localStorage.setItem("mufi_access_token", "mock_local_access_token_jwt_style");
        localStorage.setItem("mufi_user", JSON.stringify({ username: "admin", role: "Master Admin" }));
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 1500);
      } else {
        setErrorMessage("Network error or invalid credentials. Ensure backend is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setResetError("Password must be at least 6 characters.");
      return;
    }
    setResetLoading(true);
    setResetError(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/change-password/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: firstLoginUser.username,
          old_password: password,
          new_password: newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Success! Update local storage user record
        const updatedUser = { ...firstLoginUser, is_first_login: false };
        localStorage.setItem("mufi_user", JSON.stringify(updatedUser));
        setIsResetModalOpen(false);
        setSuccess(true);
        setTimeout(() => {
          if (updatedUser.role === "Trainer") {
            router.push("/trainer-dashboard");
          } else if (updatedUser.role === "Member") {
            router.push("/member-dashboard");
          } else {
            router.push("/dashboard");
          }
        }, 1500);
      } else {
        setResetError(data.error || "Failed to change password.");
      }
    } catch (err) {
      console.error(err);
      setResetError("Network error. Ensure backend is running.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <main className="relative w-screen h-screen bg-[#1f2229] overflow-hidden flex items-center justify-center font-sans">
      
      {/* Topographical Background Pattern */}
      <div 
        className="fixed inset-0 z-0 opacity-[0.05] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          backgroundSize: '150px 150px'
        }}
      />
      <div className="absolute top-16 right-1/4 w-[450px] h-[300px] bg-[#38bdf8]/5 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-[#38bdf8]/5 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* 1. Cinematic 3D Canvas Background */}
      <ThreeCanvas
        isIntroFinished={stage === "form"}
        onIntroComplete={handleIntroComplete}
      />

      {/* 2. Interactive HTML Overlay */}
      <div className="absolute inset-0 z-10 w-full h-full flex flex-col items-center justify-center p-4">


        {/* Title Group - Glides up and scales down once Intro concludes */}
        <motion.div
          animate={{
            y: stage === "form" ? -100 : 0,
            scale: stage === "form" ? 0.7 : 1.0,
          }}
          transition={{
            duration: 1.5,
            ease: [0.25, 1, 0.5, 1], // Custom premium bezier
          }}
          className="text-center select-none pointer-events-none"
        >
          {/* Decorative Elite Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1.2 }}
            className="flex items-center justify-center gap-2 mb-2 text-xs uppercase tracking-[0.4em] font-semibold text-[#38bdf8]"
          >
            <Dumbbell className="w-3.5 h-3.5 animate-pulse" />
            <span>EST. 2026 // ESTABLISHED FOR ELITES</span>
          </motion.div>

          {/* Shimmering Metallic Title */}
          <div className="flex flex-col items-center gap-3">
            <img
              src="/Logo.png"
              alt="Master Mind Logo"
              className="w-20 h-20 object-contain select-none animate-pulse"
            />
            <h1 className="text-[#38bdf8] text-5xl md:text-7xl font-black uppercase tracking-[0.25em] leading-tight select-none drop-shadow-xl">
              MASTER MIND
            </h1>
          </div>

          {/* Subtitle emerging from ring */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 1.5 }}
            className="mt-6 text-sm font-bold text-zinc-400 tracking-[0.4em] uppercase"
          >
            REDEFINING FITNESS
          </motion.p>
        </motion.div>

        {/* 3. Glassmorphic Login Card */}
        <AnimatePresence>
          {stage === "form" && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 40, scale: 1.0 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{
                duration: 1.0,
                ease: [0.16, 1, 0.3, 1], // Elegant easeOutQuart
              }}
              className="bg-[#262932]/90 backdrop-blur-xl border border-white/10 w-full max-w-[420px] rounded-2xl p-8 flex flex-col relative z-20 overflow-hidden shadow-2xl shadow-[#38bdf8]/10"
            >
              {/* Futuristic Neon Edge Lighting Decoration */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent shadow-[0_0_15px_#38bdf8]" />

              <div className="text-center mb-6">
                <h2 className="text-xl font-bold uppercase tracking-[0.2em] text-white">
                  MASTER TERMINAL
                </h2>
                <p className="text-[10px] text-[#38bdf8]/70 tracking-[0.3em] uppercase mt-1">
                  SECURE CRYPTOGRAPHIC ENTRY
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4">

                {/* Username Field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-medium block pl-1">
                    IDENTITY CODE (USERNAME)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 transition-colors group-focus-within:text-[#38bdf8]" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username..."
                      className="w-full bg-[#1f2229] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/30 rounded-lg py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-all duration-300 shadow-inner"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center pl-1">
                    <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-medium">
                      ACCESS DECRYPTION (PASSWORD)
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-[#1f2229] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/30 rounded-lg py-3 pl-11 pr-12 text-sm text-white placeholder-zinc-500 outline-none transition-all duration-300 shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Animated error message */}
                <AnimatePresence mode="wait">
                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      className="flex items-start gap-2 bg-red-900/20 border border-[#38bdf8]/30 rounded-lg p-3 text-red-400"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 animate-bounce" />
                      <div className="text-[11px] leading-tight tracking-[0.05em]">
                        <span className="font-bold uppercase block tracking-wider mb-0.5 text-[#38bdf8]">ACCESS REJECTED //</span>
                        {errorMessage}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Futuristic Login Button */}
                <button
                  type="submit"
                  disabled={loading || success}
                  className={`w-full mt-2 relative overflow-hidden rounded-lg font-black tracking-[0.2em] text-xs uppercase py-3.5 transition-all duration-300 ${
                    success
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                      : "bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/50 hover:bg-[#38bdf8]/20 hover:shadow-[0_0_20px_rgba(56,189,248,0.2)] hover:-translate-y-0.5"
                  } disabled:opacity-70 disabled:hover:transform-none disabled:hover:shadow-none`}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/20 border-t-[#38bdf8] rounded-full animate-spin" />
                        DECRYPTING...
                      </span>
                    ) : success ? (
                      "ACCESS GRANTED"
                    ) : (
                      "AUTHENTICATE LOGIN"
                    )}
                  </span>
                </button>

              </form>

              {/* Status Footer */}
              <div className="mt-8 flex justify-between items-center px-1 border-t border-white/5 pt-4">
                <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-widest">
                  SYS STATUS: ACTIVE
                </span>
                <span className="text-[8px] text-[#38bdf8] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
                  SSL // AES-256
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Elegant Success Overlay */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/90 z-50 flex flex-col items-center justify-center select-none"
          >
            {/* Shimmering cyan energy ring */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.8, 1.2, 1.0], opacity: [0, 1, 0.8] }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-32 h-32 rounded-full border border-[#38bdf8]/80 shadow-[0_0_50px_rgba(56,189,248,0.5),_inset_0_0_30px_rgba(56,189,248,0.3)] flex items-center justify-center mb-6"
            >
              <Dumbbell className="w-12 h-12 text-[#38bdf8] animate-pulse" />
            </motion.div>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-black uppercase tracking-[0.3em] text-[#38bdf8]"
            >
              ACCESS AUTHORIZED
            </motion.h2>
            <motion.p
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xs text-zinc-400 tracking-[0.4em] uppercase mt-2"
            >
              LOADING ELITE MASTER PANEL...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Force Password Reset Modal (First Login) */}
      <AnimatePresence>
        {isResetModalOpen && firstLoginUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm z-40 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#262932] border border-white/10 w-full max-w-[420px] rounded-2xl p-8 flex flex-col relative z-50 overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-red-500 via-[#38bdf8] to-transparent shadow-[0_0_15px_#38bdf8]" />

              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-[#38bdf8]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShieldAlert className="w-6 h-6 text-[#38bdf8]" />
                </div>
                <h2 className="text-xl font-black uppercase tracking-[0.2em] text-[#38bdf8]">
                  FORCE PASSWORD RESET
                </h2>
                <p className="text-[10px] text-[#38bdf8]/70 tracking-[0.25em] uppercase mt-1">
                  SECURITY POLICY ENFORCEMENT
                </p>
                <p className="text-xs text-zinc-400 mt-2">
                  First-time access detected for <span className="text-white font-bold">{firstLoginUser.name || firstLoginUser.username}</span>. You must update your default password before accessing the system.
                </p>
              </div>

              <form onSubmit={handlePasswordReset} className="space-y-4">
                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-bold block pl-1">
                    NEW PASSKEY
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password..."
                      className="w-full bg-[#1f2229] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/30 rounded-lg py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-all duration-300 shadow-inner"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-bold block pl-1">
                    CONFIRM PASSKEY
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password..."
                      className="w-full bg-[#1f2229] border border-white/5 focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/30 rounded-lg py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-all duration-300 shadow-inner"
                    />
                  </div>
                </div>

                {resetError && (
                  <div className="flex items-start gap-2 bg-red-900/20 border border-[#38bdf8]/30 rounded-lg p-3 text-red-400">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 animate-bounce" />
                    <div className="text-[11px] leading-tight tracking-[0.05em]">
                      <span className="font-bold uppercase block tracking-wider mb-0.5 text-[#38bdf8]">RESET FAILED //</span>
                      {resetError}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full mt-2 relative overflow-hidden bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/50 hover:bg-[#38bdf8]/20 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)] rounded-lg font-black tracking-[0.2em] text-xs uppercase py-3.5 transition-all duration-300"
                >
                  {resetLoading ? "ROTATING KEYS..." : "INITIALIZE NEW KEY"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
