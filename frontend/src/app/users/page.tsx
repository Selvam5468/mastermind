"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Shield, 
  Mail, Phone, ShieldCheck, Eye as EyeIcon, EyeOff, ShieldAlert 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Role {
  id: number;
  role_name: string;
}

interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  role: number | null;
  role_name?: string;
  password?: string;
  status: string;
  created_at: string;
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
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
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Form Fields
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [assignedRole, setAssignedRole] = useState<string>("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Active");
  
  const [showPassword, setShowPassword] = useState(false);

  const fetchData = async () => {
    try {
      // 1. Fetch Users
      const usersRes = await fetch("http://127.0.0.1:8000/api/users/");
      let usersData: User[] = [];
      if (usersRes.ok) {
        usersData = await usersRes.json();
      }

      // 2. Fetch Roles dynamically
      const rolesRes = await fetch("http://127.0.0.1:8000/api/roles/");
      let rolesData: Role[] = [];
      if (rolesRes.ok) {
        rolesData = await rolesRes.json();
        setRoles(rolesData);
      }

      setUsers(usersData);

    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo users.", err);
      showToast("Backend offline. Loading local demo users data.", "warning");
      
      setRoles([
        { id: 1, role_name: "Master Director" },
        { id: 2, role_name: "Desk receptionist" }
      ]);

      setUsers([
        {
          id: 1,
          username: "mufi_director",
          first_name: "Bruce",
          last_name: "Wayne",
          email: "bruce@waynecorp.com",
          mobile_number: "+1 555 0199",
          role: 1,
          role_name: "Master Director",
          password: "Admin@123",
          status: "Active",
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
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["User Management/Users"]?.includes("View") || perms["User Management"]?.includes("View")) {
          setAuthorized(true);
          fetchData();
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
    setSelectedUser(null);
    setUsername("");
    setFirstName("");
    setLastName("");
    setEmail("");
    setMobile("");
    setAssignedRole(roles.length > 0 ? roles[0].id.toString() : "");
    setPassword("");
    setStatus("Active");
    setShowPassword(false);
    setPanelMode("create");
  };

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setUsername(user.username);
    setFirstName(user.first_name);
    setLastName(user.last_name);
    setEmail(user.email);
    setMobile(user.mobile_number);
    setAssignedRole(user.role ? user.role.toString() : "");
    setPassword(user.password || "");
    setStatus(user.status);
    setShowPassword(false);
    setPanelMode("edit");
  };

  const handleOpenView = (user: User) => {
    setSelectedUser(user);
    setPanelMode("view");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      username,
      first_name: firstName,
      last_name: lastName,
      email,
      mobile_number: mobile,
      role: assignedRole ? parseInt(assignedRole) : null,
      password, // plaintext exactly as entered! No security hashing!
      status
    };

    try {
      let url = "http://127.0.0.1:8000/api/users/";
      let method = "POST";

      if (panelMode === "edit" && selectedUser) {
        url = `http://127.0.0.1:8000/api/users/${selectedUser.id}/`;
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
            ? "New user account created successfully!" 
            : "User account credentials updated.", 
          "success"
        );
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit user.", "error");
      }
    } catch (err) {
      console.error("API error submitting user:", err);
      // Local fallback for offline review
      const assignedRoleObj = roles.find(r => r.id.toString() === assignedRole);
      
      if (panelMode === "create") {
        const dummy: User = {
          id: Date.now(),
          username,
          first_name: firstName,
          last_name: lastName,
          email,
          mobile_number: mobile,
          role: assignedRole ? parseInt(assignedRole) : null,
          role_name: assignedRoleObj ? assignedRoleObj.role_name : "No Role",
          password,
          status,
          created_at: new Date().toISOString().split('T')[0]
        };
        setUsers([dummy, ...users]);
        showToast("Offline mode: user created in local memory.", "success");
      } else if (panelMode === "edit" && selectedUser) {
        setUsers(users.map(u => u.id === selectedUser.id ? { 
          ...u, ...payload, 
          role_name: assignedRoleObj ? assignedRoleObj.role_name : "No Role" 
        } : u));
        showToast("Offline mode: user updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this user's console login coordinates?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/users/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("User session credentials purged.", "success");
        fetchData();
      }
    } catch (err) {
      console.error("API error deleting user:", err);
      setUsers(users.filter(u => u.id !== id));
      showToast("Offline: user purged from local memory.", "success");
    }
  };

  const filteredUsers = users.filter(u => {
    const query = searchQuery.toLowerCase();
    const fullName = `${u.first_name} ${u.last_name}`.toLowerCase();
    return u.username.toLowerCase().includes(query) || fullName.includes(query) || u.email.toLowerCase().includes(query);
  });

  if (loading) {
    return <GymLoader message="SYNCING TERMINAL USERS" />;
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
        
        {/* Module Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND SECURITY DIRECTIVES
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              USER MANAGEMENT
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>CREATE NEW SECURE USER</span>
          </button>
        </div>

        {/* Search controls */}
        <div className="w-full max-w-md relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users..."
            className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
          />
        </div>

        {/* User list content */}
        {filteredUsers.length === 0 ? (
          
          /* 4. Beautiful Custom Fitness Empty State */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            {/* Animated CSS muscle arms outline inside empty studio */}
            <div className="w-36 h-28 relative mb-6 flex items-center justify-center">
              
              {/* Shield lock outlining */}
              <div className="w-20 h-24 border border-zinc-800 bg-zinc-950/40 rounded-b-3xl relative flex items-center justify-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
                
                {/* Flexing arm inline custom animated SVG outline */}
                <motion.div 
                  animate={{ scale: [0.95, 1.05, 0.95] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="w-12 h-12 text-[#38bdf8]/40 shrink-0"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
                    <path d="M6 18c-2 0-3.5-1.5-3.5-3.5 0-1 .5-2 1.5-2.5.5-1 1-2.5 2.5-2.5M12.5 10.5c.5.5 1.5.5 2 0m-8 0v.01" />
                    <path d="M6.5 13.5v-5c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5v3.5" />
                  </svg>
                </motion.div>
                
              </div>

              {/* Floating micro sparks */}
              <motion.div 
                animate={{ y: [-10, 10, -10], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="w-1 h-1 rounded-full bg-[#38bdf8] absolute top-4 left-6"
              />
              <motion.div 
                animate={{ y: [10, -10, 10], opacity: [0.2, 0.6, 0.2] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] absolute bottom-4 right-8"
              />
            </div>

            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO SECURE USERS FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              There are no console logins mapped to any dynamic clearances. Seed a role and create your first active administrative profile to secure this terminal.
            </p>
          </motion.div>

        ) : (
          
          /* Data grid table */
          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <table className="w-full border-collapse text-left min-w-[800px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-4 px-6">USERNAME</th>
                  <th className="py-4 px-6">FULL NAME</th>
                  <th className="py-4 px-6">EMAIL</th>
                  <th className="py-4 px-6">MOBILE</th>
                  <th className="py-4 px-6">ASSIGNED ROLE</th>
                  <th className="py-4 px-6">PLAINTEXT PASS</th>
                  <th className="py-4 px-6">STATUS</th>
                  <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                {filteredUsers.map(u => (
                  <tr 
                    key={u.id} 
                    className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200"
                  >
                    <td className="py-4.5 px-6 font-mono font-bold text-[#38bdf8] tracking-wider flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#38bdf8]/80" />
                      <span>{u.username}</span>
                    </td>
                    <td className="py-4.5 px-6 font-semibold tracking-wide">
                      {u.first_name} {u.last_name}
                    </td>
                    <td className="py-4.5 px-6 text-zinc-400">{u.email}</td>
                    <td className="py-4.5 px-6 font-mono text-zinc-400">{u.mobile_number}</td>
                    <td className="py-4.5 px-6 text-[#38bdf8] font-bold uppercase tracking-wider">
                      {u.role_name || "Unassigned"}
                    </td>
                    <td className="py-4.5 px-6 font-mono text-zinc-400 bg-zinc-950/20 select-all">
                      {u.password}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        u.status === "Active" 
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === "Active" ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                      <button 
                        onClick={() => handleOpenView(u)}
                        className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW USER FILE"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(u)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="EDIT CREDENTIALS"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(u.id)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="PURGE CREDENTIALS"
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

      {/* 5. Sliding Drawer panel */}
      <AnimatePresence>
        {panelMode && (
          <div className="fixed inset-0 z-50 flex justify-end">
            
            {/* Modal background shadow */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="absolute inset-0 bg-black"
            />

            {/* Sliding panel sheet */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[500px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              {/* Header section */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "SYSTEM REGISTER" : panelMode === "edit" ? "COMMIT PROFILE" : "USER DOSSIER"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "CREATE SECURE USER" : panelMode === "edit" ? "EDIT SECURE USER" : `${selectedUser?.username}`}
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

                {panelMode === "view" && selectedUser ? (
                  
                  /* A. Detailed dossier sheet of user clearance coordinates */
                  <div className="space-y-6 select-none font-sans">
                    
                    {/* Badge header */}
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-[#38bdf8]/60 shadow-[0_0_15px_rgba(255,0,60,0.2)] flex items-center justify-center text-lg font-bold text-[#38bdf8]">
                        <Shield className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="font-mono text-xs text-[#38bdf8] font-bold block tracking-wider mb-0.5">{selectedUser.username}</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedUser.first_name} {selectedUser.last_name}</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      
                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Clearance Role</span>
                        <span className="text-xs text-[#38bdf8] font-bold uppercase tracking-wider block mt-0.5">{selectedUser.role_name || "Unassigned"}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Terminal Status</span>
                        <span className="text-xs text-zinc-300 font-medium block mt-0.5">{selectedUser.status}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">EmailCoordinates</span>
                        <span className="text-xs text-zinc-300 font-medium truncate block mt-0.5">{selectedUser.email}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Mobile Line</span>
                        <span className="text-xs text-zinc-300 font-mono block mt-0.5">{selectedUser.mobile_number}</span>
                      </div>

                    </div>

                    {/* Plaintext password coordinates */}
                    <div className="bg-zinc-900/30 border border-[#38bdf8]/10 p-4 rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
                      <span className="text-[8px] text-[#38bdf8] tracking-wider uppercase block mb-1 font-bold">PLAINTEXT ACCESS KEY</span>
                      <span className="text-sm font-mono text-zinc-200 select-all tracking-wider block font-bold mt-1">
                        {selectedUser.password}
                      </span>
                    </div>

                  </div>

                ) : (
                  
                  /* B. Form fields editing mapping plaintext passwords */
                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Username */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">USERNAME (IDENTITY)</label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. trainer_john"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      />
                    </div>

                    {/* First and Last Names */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">FIRST NAME</label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="e.g. John"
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
                          placeholder="e.g. Doe"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                    </div>

                    {/* Email and Mobile */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MOBILE NUMBER</label>
                        <input
                          type="text"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="+1 555 0199"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">EMAIL COORDINATES</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@mufi.com"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                    </div>

                    {/* 1. Dynamic Roles dropdown (loaded directly from SQLite roles table!) */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ASSIGNED SYSTEM ROLE</label>
                      <select
                        value={assignedRole}
                        onChange={(e) => setAssignedRole(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        {roles.length === 0 ? (
                          <option value="">No roles available. Create one first!</option>
                        ) : (
                          roles.map(r => (
                            <option key={r.id} value={r.id}>{r.role_name}</option>
                          ))
                        )}
                      </select>
                    </div>

                    {/* 2. Writable Plaintext Password Input field */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PLAINTEXT ACCESS PASSWORD</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="SecurePlaintextPassword123"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 pl-4 pr-12 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors p-1"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                        </button>
                      </div>
                      <span className="text-[8px] text-zinc-500 pl-0.5 block tracking-wide uppercase mt-1">
                        NOTE: Credentials are committed in raw plaintext varchar mapping standard security guidelines.
                      </span>
                    </div>

                    {/* Status */}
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

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT SECURE USER ACCOUNT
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
