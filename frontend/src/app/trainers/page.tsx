"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, UserCheck, 
  Mail, Phone, ShieldCheck, ShieldAlert 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Trainer {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  address: string;
  qualification: string;
  previous_experience: string;
  certifications: string;
  specializations: string;
  employment_type: string;
  status: string;
  leave_balance: number;
  created_at: string;
}

const SPECIALIZATION_OPTIONS = [
  "Weight Loss Training",
  "Strength Training",
  "Functional Training",
  "CrossFit Training",
  "Cardio Training",
  "Rehabilitation Support",
  "Yoga Training",
  "Personal Training"
];

export default function TrainersPage() {
  const router = useRouter();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer states: null | 'create' | 'edit' | 'view'
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view">(null);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);

  // Form Fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [address, setAddress] = useState("");
  const [qualification, setQualification] = useState("");
  const [previousExperience, setPreviousExperience] = useState("");
  const [certifications, setCertifications] = useState("");
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [status, setStatus] = useState("Active");
  const [leaveBalance, setLeaveBalance] = useState(12);

  const fetchTrainers = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/trainers/");
      if (res.ok) {
        const data = await res.json();
        setTrainers(data);
      }
    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo trainers.", err);
      showToast("Backend offline. Loading local demo trainers data.", "warning");
      setTrainers([
        {
          id: 1,
          first_name: "Chris",
          last_name: "Bumstead",
          email: "cbum@mufi.com",
          mobile_number: "+1 555 9876",
          address: "Gym Floor Block A",
          qualification: "B.Sc. Sports Science",
          previous_experience: "5 Years Elite Coaching",
          certifications: "Pro Card IFBB, CPR",
          specializations: "Strength Training, Personal Training",
          employment_type: "Full-Time",
          status: "Active",
          leave_balance: 12,
          created_at: "2026-06-02"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("mufi_access_token");
    const storedUser = localStorage.getItem("mufi_user");

    if (!token) {
      router.push("/");
      return;
    }

    try {
      const userObj = storedUser ? JSON.parse(storedUser) : null;
      if (userObj?.username === "admin" || userObj?.role === "Master Admin") {
        setAuthorized(true);
        fetchTrainers();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Trainer Module/Trainers"]?.includes("View") || perms["Trainer Module"]?.includes("View")) {
          setAuthorized(true);
          fetchTrainers();
        } else {
          setForbidden(true);
          setLoading(false);
        }
      }
    } catch (e) {
      console.error("Route guard verification error:", e);
      setForbidden(true);
      setLoading(false);
    }
  }, [router]);

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const handleOpenCreate = () => {
    setSelectedTrainer(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setMobileNumber("");
    setAddress("");
    setQualification("");
    setPreviousExperience("");
    setCertifications("");
    setSpecializations([]);
    setEmploymentType("Full-Time");
    setStatus("Active");
    setLeaveBalance(12);
    setPanelMode("create");
  };

  const handleOpenEdit = (trainer: Trainer) => {
    setSelectedTrainer(trainer);
    setFirstName(trainer.first_name);
    setLastName(trainer.last_name);
    setEmail(trainer.email);
    setMobileNumber(trainer.mobile_number);
    setAddress(trainer.address);
    setQualification(trainer.qualification);
    setPreviousExperience(trainer.previous_experience);
    setCertifications(trainer.certifications);
    setSpecializations(
      trainer.specializations
        ? trainer.specializations.split(", ").filter(Boolean)
        : []
    );
    setEmploymentType(trainer.employment_type);
    setStatus(trainer.status);
    setLeaveBalance(trainer.leave_balance);
    setPanelMode("edit");
  };

  const handleOpenView = (trainer: Trainer) => {
    setSelectedTrainer(trainer);
    setPanelMode("view");
  };

  const handleToggleSpecialization = (spec: string) => {
    setSpecializations(prev =>
      prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      first_name: firstName,
      last_name: lastName,
      email,
      mobile_number: mobileNumber,
      address,
      qualification,
      previous_experience: previousExperience,
      certifications,
      specializations: specializations.join(", "),
      employment_type: employmentType,
      status,
      leave_balance: leaveBalance
    };

    try {
      let url = "http://127.0.0.1:8000/api/trainers/";
      let method = "POST";

      if (panelMode === "edit" && selectedTrainer) {
        url = `http://127.0.0.1:8000/api/trainers/${selectedTrainer.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(
          panelMode === "create" 
            ? "New trainer profile created successfully!" 
            : "Trainer details updated.", 
          "success"
        );
        fetchTrainers();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to save trainer profile.", "error");
      }
    } catch (err) {
      console.error("API error submitting trainer:", err);
      // Local fallback for offline review
      if (panelMode === "create") {
        const dummy: Trainer = {
          id: Date.now(),
          ...payload,
          created_at: new Date().toISOString().split("T")[0]
        };
        setTrainers([dummy, ...trainers]);
        showToast("Offline mode: trainer profile created locally.", "success");
      } else if (panelMode === "edit" && selectedTrainer) {
        setTrainers(
          trainers.map(t =>
            t.id === selectedTrainer.id ? { ...t, ...payload } : t
          )
        );
        showToast("Offline mode: trainer profile updated locally.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this trainer record? This cannot be undone.")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/trainers/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Trainer record purged.", "success");
        fetchTrainers();
      }
    } catch (err) {
      console.error("API error deleting trainer:", err);
      setTrainers(trainers.filter(t => t.id !== id));
      showToast("Offline mode: trainer deleted from local memory.", "success");
    }
  };

  const filteredTrainers = trainers.filter(t => {
    const query = searchQuery.toLowerCase();
    const fullName = `${t.first_name} ${t.last_name}`.toLowerCase();
    const spec = t.specializations?.toLowerCase() || "";
    return fullName.includes(query) || spec.includes(query) || t.qualification.toLowerCase().includes(query);
  });

  if (loading) {
    return <GymLoader message="SYNCING TRAINERS SYSTEM" />;
  }

  if (forbidden) {
    return (
      <div className="min-h-screen bg-[#1f2229] admin-theme-bg text-white flex flex-col admin-theme-bg text-white">
        <Navbar />
        <Forbidden />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-center">
        
        {/* Title bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND STAFF REGISTER
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              TRAINERS ROSTER
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>CREATE NEW TRAINER PROFILE</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="w-full max-w-md relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trainers by name, specialization, or qualifications..."
            className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
          />
        </div>

        {/* Trainer list grid table */}
        {filteredTrainers.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            <div className="w-20 h-20 border border-zinc-800 bg-zinc-950/40 rounded-b-3xl relative flex items-center justify-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)] mb-6">
              <UserCheck className="w-10 h-10 text-[#38bdf8]/40" />
            </div>
            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO TRAINERS FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              There are no trainer records that match your search. Click "CREATE NEW TRAINER PROFILE" to enroll a new coach.
            </p>
          </motion.div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <table className="w-full border-collapse text-left min-w-[900px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-4 px-6">TRAINER NAME</th>
                  <th className="py-4 px-6">CONTACT INFORMATION</th>
                  <th className="py-4 px-6">QUALIFICATION</th>
                  <th className="py-4 px-6">SPECIALIZATIONS</th>
                  <th className="py-4 px-6">EMPLOYMENT TYPE</th>
                  <th className="py-4 px-6">STATUS</th>
                  <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                {filteredTrainers.map(t => (
                  <tr key={t.id} className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200">
                    <td className="py-4.5 px-6 font-bold tracking-wider text-[#38bdf8] uppercase flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#38bdf8]/80" />
                      <span>{t.first_name} {t.last_name}</span>
                    </td>
                    <td className="py-4.5 px-6 font-medium text-zinc-400">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-zinc-500" />{t.email}</span>
                        <span className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-zinc-500" />{t.mobile_number}</span>
                      </div>
                    </td>
                    <td className="py-4.5 px-6 font-semibold uppercase">{t.qualification}</td>
                    <td className="py-4.5 px-6 text-zinc-400 max-w-[200px] truncate">{t.specializations || "None specified"}</td>
                    <td className="py-4.5 px-6 font-bold uppercase tracking-wider">{t.employment_type}</td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        t.status === "Active" 
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${t.status === "Active" ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
                        {t.status}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                      <button 
                        onClick={() => handleOpenView(t)}
                        className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW TRAINER DETAILS"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(t)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="EDIT PROFILE"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(t.id)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="DELETE RECORD"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>

      {/* Drawer */}
      <AnimatePresence>
        {panelMode && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="absolute inset-0 bg-black"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[540px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              {/* Header */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "ENROLL COACH" : panelMode === "edit" ? "COMMIT DOSSIER" : "TRAINER PROFILE"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "CREATE PROFILE" : panelMode === "edit" ? "EDIT PROFILE" : `${selectedTrainer?.first_name} ${selectedTrainer?.last_name}`}
                  </h3>
                </div>
                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable inputs */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {panelMode === "view" && selectedTrainer ? (
                  <div className="space-y-6 font-sans">
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-[#38bdf8]/60 flex items-center justify-center text-xl font-bold text-[#38bdf8]">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 font-bold block tracking-wider mb-0.5">Assigned status: {selectedTrainer.status}</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedTrainer.first_name} {selectedTrainer.last_name}</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Employment Type</span>
                        <span className="text-xs text-[#38bdf8] font-bold uppercase tracking-wider block mt-0.5">{selectedTrainer.employment_type}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Leave Balance</span>
                        <span className="text-xs text-zinc-300 font-bold block mt-0.5">{selectedTrainer.leave_balance} Days Available</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg col-span-2">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Contact Info</span>
                        <span className="text-xs text-zinc-300 block mt-0.5">Email: {selectedTrainer.email}</span>
                        <span className="text-xs text-zinc-300 block mt-0.5">Mobile: {selectedTrainer.mobile_number}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg col-span-2">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Address</span>
                        <p className="text-xs text-zinc-300 leading-relaxed uppercase">{selectedTrainer.address}</p>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg col-span-2">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Qualifications & Certs</span>
                        <span className="text-xs text-zinc-300 block mt-0.5">Qualifications: {selectedTrainer.qualification}</span>
                        <span className="text-xs text-zinc-300 block mt-0.5">Certifications: {selectedTrainer.certifications || "None"}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg col-span-2">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Specializations</span>
                        <p className="text-xs text-[#38bdf8] font-semibold mt-0.5 uppercase">{selectedTrainer.specializations || "None specified"}</p>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg col-span-2">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Previous Experience</span>
                        <p className="text-xs text-zinc-300 leading-relaxed uppercase">{selectedTrainer.previous_experience || "No historical experience registered"}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic details */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">FIRST NAME</label>
                          <input
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="e.g. Chris"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">LAST NAME</label>
                          <input
                            type="text"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="e.g. Bumstead"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">EMAIL</label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="cbum@mufi.com"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MOBILE NUMBER</label>
                          <input
                            type="text"
                            required
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value)}
                            placeholder="+1 555 9876"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ADDRESS</label>
                        <textarea
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Current residential or studio address coordinates..."
                          rows={2}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">QUALIFICATION</label>
                          <input
                            type="text"
                            required
                            value={qualification}
                            onChange={(e) => setQualification(e.target.value)}
                            placeholder="e.g. B.Sc. Sports Science"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">LEAVE BALANCE (DAYS)</label>
                          <input
                            type="number"
                            required
                            value={leaveBalance}
                            onChange={(e) => setLeaveBalance(parseInt(e.target.value) || 0)}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CERTIFICATIONS</label>
                        <input
                          type="text"
                          value={certifications}
                          onChange={(e) => setCertifications(e.target.value)}
                          placeholder="e.g. IFBB Pro, ACSM, CPR Certified"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PREVIOUS WORK EXPERIENCE</label>
                        <textarea
                          value={previousExperience}
                          onChange={(e) => setPreviousExperience(e.target.value)}
                          placeholder="Detail past gym employments or athlete portfolios..."
                          rows={2}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">EMPLOYMENT TYPE</label>
                          <select
                            value={employmentType}
                            onChange={(e) => setEmploymentType(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          >
                            <option value="Full-Time">Full-Time</option>
                            <option value="Part-Time">Part-Time</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">STATUS</label>
                          <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>

                      {/* Specializations list */}
                      <div className="space-y-2">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SPECIALIZATIONS</label>
                        <div className="grid grid-cols-2 gap-2 bg-black/40 border border-zinc-900 rounded-xl p-4 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
                          {SPECIALIZATION_OPTIONS.map(spec => {
                            const isSelected = specializations.includes(spec);
                            return (
                              <label key={spec} className="flex items-center gap-2.5 py-1 cursor-pointer group">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSpecialization(spec)}
                                  className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-[#38bdf8] focus:ring-0 cursor-pointer transition-all"
                                />
                                <span className="text-[10px] text-zinc-400 group-hover:text-zinc-200 uppercase font-semibold transition-all">
                                  {spec}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT TRAINER PROFILE
                    </button>
                  </form>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <GymToast 
        show={toastShow} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastShow(false)} 
      />

      <footer className="border-t border-zinc-900 bg-black/20 text-center py-6 text-[9px] text-zinc-400 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
