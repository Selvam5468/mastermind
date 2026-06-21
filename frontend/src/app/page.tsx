"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    <main className="relative w-screen h-screen bg-black overflow-hidden flex items-center justify-center font-sans">
      {/* 1. Cinematic 3D Canvas Background */}
      <ThreeCanvas
        isIntroFinished={stage === "form"}
        onIntroComplete={handleIntroComplete}
      />

      {/* 2. Interactive HTML Overlay */}
      <div className="absolute inset-0 z-10 w-full h-full flex flex-col items-center justify-center p-4">
        {/* Visit Studio Site (Top Right) */}
        <div className="absolute top-6 right-6 z-20 pointer-events-auto">
          <Link
            href="/website"
            className="px-4 py-2 border border-zinc-800 hover:border-red-500/50 hover:bg-red-950/10 rounded-lg text-xs font-semibold text-zinc-400 hover:text-red-500 uppercase tracking-widest transition-all duration-300 flex items-center gap-1.5 cursor-pointer bg-black/40 backdrop-blur-sm"
          >
            <span>Visit Studio Site</span>
            <Dumbbell className="w-3.5 h-3.5" />
          </Link>
        </div>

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
            className="flex items-center justify-center gap-2 mb-2 text-xs uppercase tracking-[0.4em] font-semibold text-red-500/80"
          >
            <Dumbbell className="w-3.5 h-3.5 animate-pulse" />
            <span>EST. 2026 // ESTABLISHED FOR ELITES</span>
          </motion.div>

          {/* Shimmering Metallic Title */}
          <div className="flex flex-col items-center gap-3">
            <img
              src="/Logo.png"
              alt="Muscle Fitness MU-Fi Logo"
              className="w-16 h-16 object-contain select-none animate-pulse"
            />
            <h1 className="metallic-text text-4xl md:text-6xl font-black uppercase tracking-[0.25em] leading-tight select-none">
              MUSCLE FITNESS
              <br />
              <span className="tracking-[0.38em]">MU-FI</span>
            </h1>
          </div>

          {/* Subtitle emerging from ring */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 1.5 }}
            className="mt-4 text-xs font-bold text-[#ff535b] tracking-[0.3em] uppercase"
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
              className="glassmorphism w-full max-w-[420px] rounded-2xl p-8 flex flex-col relative z-20 overflow-hidden"
            >
              {/* Futuristic Neon Edge Lighting Decoration */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-red-600 to-transparent shadow-[0_0_15px_#ff003c]" />

              <div className="text-center mb-6">
                <h2 className="text-xl font-bold uppercase tracking-[0.2em] text-zinc-200">
                  MASTER TERMINAL
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-[0.3em] uppercase mt-1">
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
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 transition-colors group-focus-within:text-red-500" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username..."
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-red-600/80 focus:ring-1 focus:ring-red-600/30 rounded-lg py-3 pl-11 pr-4 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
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
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-red-600/80 focus:ring-1 focus:ring-red-600/30 rounded-lg py-3 pl-11 pr-12 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors p-1"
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
                      className="flex items-start gap-2 bg-red-950/30 border border-red-800/50 rounded-lg p-3 text-red-500"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 animate-bounce" />
                      <div className="text-[11px] leading-tight tracking-[0.05em]">
                        <span className="font-bold uppercase block tracking-wider mb-0.5">ACCESS REJECTED //</span>
                        {errorMessage}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading || success}
                  className="w-full relative overflow-hidden bg-red-600 hover:bg-red-500 active:bg-red-700 text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-[0.25em] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group neon-glow-btn"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      DECRYPTING ACCESS KEYS...
                    </span>
                  ) : success ? (
                    "ACCESS GRANTED"
                  ) : (
                    "AUTHENTICATE LOGIN"
                  )}
                </button>
              </form>

              {/* Decorative Footer */}
              <div className="mt-6 flex justify-between items-center text-[8px] text-zinc-600 tracking-[0.25em] border-t border-zinc-900 pt-4 uppercase select-none">
                <span>SYS STATUS: ACTIVE</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  SSL // AES 256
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
            {/* Shimmering red energy ring */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.8, 1.2, 1.0], opacity: [0, 1, 0.8] }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-32 h-32 rounded-full border border-red-500/80 shadow-[0_0_50px_rgba(255,0,60,0.5),_inset_0_0_30px_rgba(255,0,60,0.3)] flex items-center justify-center mb-6"
            >
              <Dumbbell className="w-12 h-12 text-red-500 animate-pulse" />
            </motion.div>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-black uppercase tracking-[0.3em] text-white"
            >
              ACCESS AUTHORIZED
            </motion.h2>
            <motion.p
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xs text-zinc-500 tracking-[0.4em] uppercase mt-2"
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
              className="glassmorphism w-full max-w-[420px] rounded-2xl p-8 flex flex-col relative z-50 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent shadow-[0_0_15px_#f59e0b]" />

              <div className="text-center mb-6">
                <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-2 animate-bounce" />
                <h2 className="text-xl font-bold uppercase tracking-[0.2em] text-amber-500">
                  FORCE PASSWORD RESET
                </h2>
                <p className="text-[10px] text-zinc-400 tracking-[0.25em] uppercase mt-1">
                  SECURITY POLICY ENFORCEMENT
                </p>
                <p className="text-xs text-zinc-500 mt-2">
                  First-time access detected for <span className="text-zinc-300 font-bold">{firstLoginUser.name}</span>. You must update your default password before accessing the system.
                </p>
              </div>

              <form onSubmit={handlePasswordReset} className="space-y-4">
                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-medium block pl-1">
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
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/30 rounded-lg py-3 pl-11 pr-4 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase tracking-[0.25em] font-medium block pl-1">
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
                      className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/30 rounded-lg py-3 pl-11 pr-4 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                </div>

                {resetError && (
                  <div className="flex items-start gap-2 bg-red-950/30 border border-red-800/50 rounded-lg p-3 text-red-500">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div className="text-[11px] leading-tight tracking-[0.05em]">
                      <span className="font-bold uppercase block tracking-wider mb-0.5">RESET FAILED //</span>
                      {resetError}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full relative overflow-hidden bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-[0.25em] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {resetLoading ? "UPDATING PASSWORD..." : "UPDATE & AUTHORIZE SESSION"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
