"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Trash2, X, Shield, Users, Calendar, 
  Phone, Mail, MapPin, User, Award, CheckCircle, AlertCircle, 
  Briefcase, GraduationCap, Clock, HelpCircle, Eye, EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Staff {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  role?: number;
  role_name?: string;
  status: string;
  address?: string;
  profile_picture?: string;
  qualification?: string;
  previous_experience?: string;
  certifications?: string;
  specializations?: string;
  employment_type?: string;
  aadhar_number?: string;
  date_of_birth?: string;
  created_at?: string;
}

export default function StaffPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Data lists
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer: null | 'create' | 'edit'
  const [panelMode, setPanelMode] = useState<null | "create" | "edit">(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  // Form Fields - Basic
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [roleName, setRoleName] = useState("Trainer");
  const [address, setAddress] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [status, setStatus] = useState("Active");
  const [aadharNumber, setAadharNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  // Form Fields - Trainer Specific
  const [qualification, setQualification] = useState("");
  const [previousExperience, setPreviousExperience] = useState("");
  const [certifications, setCertifications] = useState("");
  const [specializations, setSpecializations] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-Time");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchStaff = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/users/");
      if (res.ok) {
        const data = await res.json();
        setStaffList(data);
      }
    } catch (err) {
      console.warn("Backend offline. Loaded visual demonstration data for staff roster.", err);
      showToast("Backend offline. Loaded visual demonstration data.", "warning");
      setStaffList([
        {
          id: 1,
          username: "9876543210",
          first_name: "Bruce",
          last_name: "Wayne",
          email: "bruce@wayne.corp",
          mobile_number: "9876543210",
          role_name: "Admin",
          status: "Active",
          address: "Wayne Manor, Gotham"
        },
        {
          id: 2,
          username: "9876543211",
          first_name: "Clark",
          last_name: "Kent",
          email: "clark@dailyplanet.com",
          mobile_number: "9876543211",
          role_name: "Trainer",
          status: "Active",
          address: "Smallville Farm, Kansas",
          qualification: "Certified Strength Specialist",
          previous_experience: "5 years heavy lifting coaching",
          certifications: "NSCA, CSCS",
          specializations: "Powerlifting, Hypertrophy",
          employment_type: "Full-Time"
        },
        {
          id: 3,
          username: "9876543212",
          first_name: "Diana",
          last_name: "Prince",
          email: "diana@themyscira.gov",
          mobile_number: "9876543212",
          role_name: "Receptionist",
          status: "Active",
          address: "Louvre Museum, Paris"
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
        fetchStaff();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Staff Management"]?.includes("View") || perms["User Management"]?.includes("View")) {
          setAuthorized(true);
          fetchStaff();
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

  const handleOpenCreate = () => {
    setSelectedStaff(null);
    setFullName("");
    setEmail("");
    setMobileNumber("");
    setRoleName("Trainer");
    setAddress("");
    setProfilePicture("");
    setStatus("Active");
    setAadharNumber("");
    setDateOfBirth("");
    setQualification("");
    setPreviousExperience("");
    setCertifications("");
    setSpecializations("");
    setEmploymentType("Full-Time");
    setPanelMode("create");
  };

  const handleOpenEdit = (staff: Staff) => {
    setSelectedStaff(staff);
    setFullName(`${staff.first_name || ""} ${staff.last_name || ""}`.trim());
    setEmail(staff.email);
    setMobileNumber(staff.mobile_number);
    setRoleName(staff.role_name || "Trainer");
    setAddress(staff.address || "");
    setProfilePicture(staff.profile_picture || "");
    setStatus(staff.status);
    setAadharNumber(staff.aadhar_number || "");
    setDateOfBirth(staff.date_of_birth || "");
    setQualification(staff.qualification || "");
    setPreviousExperience(staff.previous_experience || "");
    setCertifications(staff.certifications || "");
    setSpecializations(staff.specializations || "");
    setEmploymentType(staff.employment_type || "Full-Time");
    setPanelMode("edit");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const nameParts = fullName.trim().split(/\s+/);
    const fName = nameParts[0] || "";
    const lName = nameParts.slice(1).join(" ") || "";
    
    // Construct payload matching fields requested
    const payload: Record<string, any> = {
      first_name: fName,
      last_name: lName,
      email,
      mobile_number: mobileNumber,
      role_name: roleName,
      address,
      profile_picture: profilePicture || undefined,
      status,
      aadhar_number: aadharNumber,
      date_of_birth: dateOfBirth || null,
    };

    if (roleName === "Trainer") {
      payload.qualification = qualification;
      payload.previous_experience = previousExperience;
      payload.certifications = certifications;
      payload.specializations = specializations;
      payload.employment_type = employmentType;
    }

    try {
      let url = "http://127.0.0.1:8000/api/users/";
      let method = "POST";

      if (panelMode === "edit" && selectedStaff) {
        url = `http://127.0.0.1:8000/api/users/${selectedStaff.id}/`;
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
            ? "New staff member registered successfully! Credential username is phone number."
            : "Staff details updated.",
          "success"
        );
        fetchStaff();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to commit staff profile.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback simulator
      if (panelMode === "create") {
        const dummy: Staff = {
          id: Date.now(),
          username: mobileNumber,
          ...payload
        } as Staff;
        setStaffList([dummy, ...staffList]);
        showToast("Offline: Staff profile saved in local memory.", "success");
      } else if (panelMode === "edit" && selectedStaff) {
        setStaffList(staffList.map(s => s.id === selectedStaff.id ? { ...s, ...payload } : s));
        showToast("Offline: Staff profile updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to terminate this staff member? All security clearance keys will be deactivated.")) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/users/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Staff profile terminated and login credentials disabled.", "success");
        fetchStaff();
      } else {
        showToast("Failed to delete staff profile.", "error");
      }
    } catch (err) {
      console.error(err);
      setStaffList(staffList.filter(s => s.id !== id));
      showToast("Offline: Purged from local session storage.", "success");
    }
  };

  const filteredStaff = staffList.filter(s => {
    const query = searchQuery.toLowerCase();
    const fullName = `${s.first_name} ${s.last_name}`.toLowerCase();
    return (
      fullName.includes(query) ||
      s.mobile_number.includes(query) ||
      s.email.toLowerCase().includes(query) ||
      (s.role_name && s.role_name.toLowerCase().includes(query))
    );
  });

  if (loading) {
    return <GymLoader message="SYNCING STAFF PROFILES" />;
  }

  if (forbidden) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
        <Navbar />
        <Forbidden />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden select-none">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Upper Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-1">
              MU-FI OFFICE WORKFORCE OPERATIONS
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              STAFF MANAGEMENT
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>ADD STAFF MEMBER</span>
          </button>
        </div>

        {/* Search Control */}
        <div className="w-full max-w-md relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, email, or role..."
            className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
          />
        </div>

        {/* Staff Table Grid */}
        <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <table className="w-full border-collapse text-left min-w-[950px] text-xs">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                <th className="py-4 px-6">AVATAR</th>
                <th className="py-4 px-6">FULL NAME</th>
                <th className="py-4 px-6">ROLE TYPE</th>
                <th className="py-4 px-6">MOBILE</th>
                <th className="py-4 px-6">EMAIL</th>
                <th className="py-4 px-6">TRAINER DETAILS</th>
                <th className="py-4 px-6">STATUS</th>
                <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-zinc-600 uppercase tracking-widest font-medium text-[10px]">
                    No registered staff members found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200">
                    <td className="py-4.5 px-6">
                      {s.profile_picture ? (
                        <img src={s.profile_picture} alt="Profile" className="w-9 h-9 rounded-full object-cover border border-zinc-800 shadow" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                          {s.first_name[0].toUpperCase()}{s.last_name[0].toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className="font-bold block text-zinc-200 uppercase">{s.first_name} {s.last_name}</span>
                      <span className="font-mono text-[9px] text-zinc-500 block mt-0.5">@Username: {s.mobile_number}</span>
                      <div className="flex flex-col gap-0.5 mt-1 text-[9px] text-zinc-400">
                        {s.date_of_birth && (
                          <span className="flex items-center gap-1 text-zinc-400">
                            <Calendar className="w-3 h-3 text-amber-500" />
                            DOB: {s.date_of_birth}
                          </span>
                        )}
                        {s.aadhar_number && (
                          <span className="flex items-center gap-1 font-mono text-zinc-400">
                            <Shield className="w-3 h-3 text-amber-500" />
                            AADHAR: {s.aadhar_number}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4.5 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[9px] font-bold tracking-widest uppercase bg-zinc-900 border border-zinc-800 text-amber-500">
                        {s.role_name || "Staff"}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 font-mono text-zinc-400">{s.mobile_number}</td>
                    <td className="py-4.5 px-6 text-zinc-400 font-medium">{s.email}</td>
                    <td className="py-4.5 px-6 text-zinc-450">
                      {s.role_name === "Trainer" ? (
                        <div className="max-w-[200px] truncate space-y-0.5 text-[10px]">
                          <span className="block font-bold text-zinc-300">Spec: {s.specializations || "N/A"}</span>
                          <span className="block">Type: {s.employment_type || "Full-Time"}</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-zinc-600 italic">NON-TRAINER STAFF</span>
                      )}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        s.status === "Active"
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400"
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.status === "Active" ? "bg-emerald-400 animate-ping" : "bg-zinc-650"}`} />
                        {s.status}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="px-2.5 py-1.5 border border-zinc-900 hover:border-amber-500/50 bg-zinc-950 text-zinc-400 hover:text-amber-500 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                        title="EDIT PROFILE"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>EDIT</span>
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="px-2.5 py-1.5 border border-zinc-900 hover:border-red-500/50 bg-zinc-950 text-zinc-400 hover:text-red-500 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                        title="TERMINATE STAFF ACCESS"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>DELETE</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </main>

      {/* Dynamic Slide Drawer for Create/Edit Operations */}
      <AnimatePresence>
        {panelMode && (
          <div className="fixed inset-0 z-50 flex justify-end">
            
            {/* Overlay backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Sliding Panel sheet */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[500px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-2xl"
            >
              
              {/* Header strip */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-amber-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "INGESTION PORTAL" : "COMMIT DETAILS"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase font-sans">
                    {panelMode === "create" ? "ADD STAFF PROFILE" : "EDIT STAFF PROFILE"}
                  </h3>
                </div>

                <button
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Form inputs container */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar text-zinc-200">
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  {/* Photo Profile Picture Upload */}
                  <div className="space-y-2 pb-4 border-b border-zinc-900 flex flex-col items-center select-none">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block self-start pl-0.5 mb-2">STAFF AVATAR PROFILE PICTURE</span>
                    <div className="flex items-center gap-4 w-full">
                      {profilePicture ? (
                        <div className="relative w-16 h-16 rounded-full overflow-hidden border border-zinc-800 bg-zinc-950 flex items-center justify-center shadow-md">
                          <img src={profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setProfilePicture("")}
                            className="absolute inset-0 bg-black/60 hover:bg-black/80 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white text-[8px] font-bold uppercase"
                          >
                            REMOVE
                          </button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full border border-dashed border-zinc-800 bg-zinc-950 flex items-center justify-center text-zinc-600 shadow-inner">
                          <User className="w-7 h-7" />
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
                          className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-zinc-800 file:text-[9px] file:font-bold file:uppercase file:bg-zinc-900 file:text-zinc-300 hover:file:bg-zinc-850 cursor-pointer"
                        />
                        <p className="text-[8px] text-zinc-500 uppercase tracking-wider font-mono">JPG, PNG, WEBP. MAX 2MB.</p>
                      </div>
                    </div>
                  </div>

                  {/* Role Type Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">WORKFORCE ROLE</label>
                    <select
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer font-bold"
                    >
                      <option value="Trainer">TRAINER COACH</option>
                      <option value="Receptionist">RECEPTIONIST CLERK</option>
                      <option value="Admin">ADMINISTRATOR</option>
                    </select>
                  </div>

                  {/* Full Name Field */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">FULL NAME</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none uppercase font-semibold"
                    />
                  </div>

                  {/* Aadhar & Date of Birth Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">AADHAR CARD NUMBER</label>
                      <input
                        type="text"
                        value={aadharNumber}
                        onChange={(e) => setAadharNumber(e.target.value)}
                        placeholder="e.g. 1234 5678 9012"
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">DATE OF BIRTH</label>
                      <input
                        type="date"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none font-semibold"
                      />
                    </div>
                  </div>

                  {/* Mobile & Email coordinates */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">MOBILE (USERNAME)</label>
                      <input
                        type="text"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EMAIL LINE</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@fitness.com"
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                      />
                    </div>
                  </div>

                  {/* Address coordinates */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">RESIDENTIAL ADDRESS</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter address coordinates..."
                      rows={2}
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none resize-none font-semibold uppercase"
                    />
                  </div>

                  {/* CONDITIONAL TRAINER-SPECIFIC FIELDS */}
                  {roleName === "Trainer" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-zinc-900/30 border border-zinc-900 p-4.5 rounded-xl space-y-4"
                    >
                      <div className="flex items-center gap-1.5 text-amber-500 font-black text-[9px] uppercase tracking-widest pb-1 border-b border-zinc-900">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Trainer Coach Biometrics & Qualifications</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">EMPLOYMENT TYPE</label>
                          <select
                            value={employmentType}
                            onChange={(e) => setEmploymentType(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2 px-3 text-[11px] text-zinc-300 outline-none cursor-pointer font-bold"
                          >
                            <option value="Full-Time">FULL-TIME STAFF</option>
                            <option value="Part-Time">PART-TIME STAFF</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">ACADEMIC DEGREE / QUALIFICATION</label>
                          <input
                            type="text"
                            value={qualification}
                            onChange={(e) => setQualification(e.target.value)}
                            placeholder="e.g. BPES, Fitness Degree"
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2 px-3 text-[11px] text-zinc-200 outline-none uppercase font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">SPECIALIZED SECTORS</label>
                        <input
                          type="text"
                          value={specializations}
                          onChange={(e) => setSpecializations(e.target.value)}
                          placeholder="e.g. Kettlebells, Strength, Aerobics"
                          className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2.5 px-3 text-[11px] text-zinc-200 outline-none uppercase font-semibold"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">PROFESSIONAL CERTIFICATIONS</label>
                          <textarea
                            value={certifications}
                            onChange={(e) => setCertifications(e.target.value)}
                            placeholder="ACE, NSCA, CPR/AED..."
                            rows={2}
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2 px-3 text-[11px] text-zinc-200 outline-none resize-none uppercase font-semibold"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">PREVIOUS WORK EXPERIENCE</label>
                          <textarea
                            value={previousExperience}
                            onChange={(e) => setPreviousExperience(e.target.value)}
                            placeholder="Detail gyms, years, athletes trained..."
                            rows={2}
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2 px-3 text-[11px] text-zinc-200 outline-none resize-none uppercase font-semibold"
                          />
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* Status selection */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">OPERATING STATUS</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer font-bold"
                    >
                      <option value="Active">Active / Access Enabled</option>
                      <option value="Inactive">Inactive / Access Blocked</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                  >
                    COMMIT STAFF MEMBER
                  </button>

                </form>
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

      <footer className="border-t border-zinc-900 bg-zinc-950 text-center py-6 text-[9px] text-zinc-600 tracking-[0.2em] uppercase mt-12 select-none">
        <span>© 2026 MU-FI MUSCLE FITNESS STUDIO // ALL RIGHTS SECURED ELITE INC.</span>
      </footer>
    </div>
  );
}
