"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Medal, 
  ShieldCheck, Info, ShieldAlert, Award, ToggleLeft 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Permission {
  id?: number;
  module_name: string;
  submenu_name?: string | null;
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

interface Role {
  id: number;
  role_name: string;
  description: string;
  status: string;
  permissions?: Permission[];
}

export default function RolesPage() {
  const router = useRouter();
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
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Form Fields
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Active");

  // Dynamic Permission Matrix grid state
  // We represent the 3 core modules and their View/Create/Edit/Delete states
  const [matrix, setMatrix] = useState<Record<string, Record<string, Record<string, boolean>>>>({
    "Dashboard": {
      "": { "View": false, "Create": false, "Edit": false, "Delete": false }
    },
    "Member Management": {
      "Members": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Memberships": { "View": false, "Create": false, "Edit": false, "Delete": false }
    },
    "User Management": {
      "Users": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Roles": { "View": false, "Create": false, "Edit": false, "Delete": false }
    },
    "Trainer Module": {
      "Trainers": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Trainer Management": { "View": false, "Create": false, "Edit": false, "Delete": false }
    },
    "Diet Management": {
      "Diet Master": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Prepare Diet Chart": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Diet Assignment": { "View": false, "Create": false, "Edit": false, "Delete": false },
      "Diet Reports": { "View": false, "Create": false, "Edit": false, "Delete": false }
    }
  });

  const fetchRoles = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/roles/");
      if (res.ok) {
        const data = await res.json();
        setRoles(data);
      }
    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo roles.", err);
      showToast("Backend offline. Loading local demo roles data.", "warning");
      setRoles([
        {
          id: 1,
          role_name: "Master Director",
          description: "Absolute clearance across all enterprise systems.",
          status: "Active",
          permissions: [
            { module_name: "Dashboard", submenu_name: "", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "Member Management", submenu_name: "Members", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "Member Management", submenu_name: "Memberships", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "User Management", submenu_name: "Users", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "User Management", submenu_name: "Roles", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "Trainer Module", submenu_name: "Trainers", can_view: true, can_create: true, can_edit: true, can_delete: true },
            { module_name: "Trainer Module", submenu_name: "Trainer Management", can_view: true, can_create: true, can_edit: true, can_delete: true }
          ]
        },
        {
          id: 2,
          role_name: "Desk receptionist",
          description: "Manages guest checks and active athlete registries.",
          status: "Active",
          permissions: [
            { module_name: "Dashboard", submenu_name: "", can_view: true, can_create: false, can_edit: false, can_delete: false },
            { module_name: "Member Management", submenu_name: "Members", can_view: true, can_create: true, can_edit: true, can_delete: false },
            { module_name: "Member Management", submenu_name: "Memberships", can_view: true, can_create: true, can_edit: true, can_delete: false },
            { module_name: "User Management", submenu_name: "Users", can_view: false, can_create: false, can_edit: false, can_delete: false },
            { module_name: "User Management", submenu_name: "Roles", can_view: false, can_create: false, can_edit: false, can_delete: false },
            { module_name: "Trainer Module", submenu_name: "Trainers", can_view: true, can_create: false, can_edit: false, can_delete: false },
            { module_name: "Trainer Module", submenu_name: "Trainer Management", can_view: false, can_create: false, can_edit: false, can_delete: false }
          ]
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
        fetchRoles();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        // Roles is protected under User Management sub-system permissions map
        if (perms["User Management/Roles"]?.includes("View") || perms["User Management"]?.includes("View")) {
          setAuthorized(true);
          fetchRoles();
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
    setSelectedRole(null);
    setRoleName("");
    setDescription("");
    setStatus("Active");
    setMatrix({
      "Dashboard": {
        "": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Member Management": {
        "Members": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Memberships": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "User Management": {
        "Users": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Roles": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Trainer Module": {
        "Trainers": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Trainer Management": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Diet Management": {
        "Diet Master": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Prepare Diet Chart": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Diet Assignment": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Diet Reports": { "View": false, "Create": false, "Edit": false, "Delete": false }
      }
    });
    setPanelMode("create");
  };

  const handleOpenEdit = (role: Role) => {
    setSelectedRole(role);
    setRoleName(role.role_name);
    setDescription(role.description);
    setStatus(role.status);

    const newMatrix: Record<string, Record<string, Record<string, boolean>>> = {
      "Dashboard": {
        "": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Member Management": {
        "Members": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Memberships": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "User Management": {
        "Users": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Roles": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Trainer Module": {
        "Trainers": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Trainer Management": { "View": false, "Create": false, "Edit": false, "Delete": false }
      },
      "Diet Management": {
        "Diet Master": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Prepare Diet Chart": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Diet Assignment": { "View": false, "Create": false, "Edit": false, "Delete": false },
        "Diet Reports": { "View": false, "Create": false, "Edit": false, "Delete": false }
      }
    };

    if (role.permissions) {
      role.permissions.forEach(p => {
        const modName = p.module_name;
        const subName = p.submenu_name || "";
        if (newMatrix[modName] && newMatrix[modName][subName]) {
          newMatrix[modName][subName]["View"] = p.can_view;
          newMatrix[modName][subName]["Create"] = p.can_create;
          newMatrix[modName][subName]["Edit"] = p.can_edit;
          newMatrix[modName][subName]["Delete"] = p.can_delete;
        }
      });
    }

    setMatrix(newMatrix);
    setPanelMode("edit");
  };

  const handleOpenView = (role: Role) => {
    setSelectedRole(role);
    setPanelMode("view");
  };

  const handleToggleMatrix = (module: string, submenu: string, action: string) => {
    setMatrix(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        [submenu]: {
          ...prev[module][submenu],
          [action]: !prev[module][submenu][action]
        }
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const permissionsPayload = Object.keys(matrix).flatMap(moduleName => {
      return Object.keys(matrix[moduleName]).map(submenuName => ({
        module_name: moduleName,
        submenu_name: submenuName || null,
        can_view: matrix[moduleName][submenuName]["View"],
        can_create: matrix[moduleName][submenuName]["Create"],
        can_edit: matrix[moduleName][submenuName]["Edit"],
        can_delete: matrix[moduleName][submenuName]["Delete"]
      }));
    });

    const payload = {
      role_name: roleName,
      description,
      status,
      permissions: permissionsPayload
    };

    try {
      let url = "http://127.0.0.1:8000/api/roles/";
      let method = "POST";

      if (panelMode === "edit" && selectedRole) {
        url = `http://127.0.0.1:8000/api/roles/${selectedRole.id}/`;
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
            ? "New role created successfully!" 
            : "Role clearance matrix updated.", 
          "success"
        );
        fetchRoles();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit role.", "error");
      }
    } catch (err) {
      console.error("API error submitting role:", err);
      // Local fallback for offline review
      const dummyPermissions = Object.keys(matrix).flatMap(moduleName => {
        return Object.keys(matrix[moduleName]).map(submenuName => ({
          module_name: moduleName,
          submenu_name: submenuName || null,
          can_view: matrix[moduleName][submenuName]["View"],
          can_create: matrix[moduleName][submenuName]["Create"],
          can_edit: matrix[moduleName][submenuName]["Edit"],
          can_delete: matrix[moduleName][submenuName]["Delete"]
        }));
      });

      if (panelMode === "create") {
        const dummy: Role = {
          id: Date.now(),
          role_name: roleName,
          description,
          status,
          permissions: dummyPermissions
        };
        setRoles([dummy, ...roles]);
        showToast("Offline mode: role created in local memory.", "success");
      } else if (panelMode === "edit" && selectedRole) {
        setRoles(roles.map(r => r.id === selectedRole.id ? { ...r, ...payload, permissions: dummyPermissions } : r));
        showToast("Offline mode: role updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Warning: Purging this role will instantly block access for all assigned users. Do you wish to continue?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/roles/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Role and associated permissions purged.", "success");
        fetchRoles();
      }
    } catch (err) {
      console.error("API error deleting role:", err);
      setRoles(roles.filter(r => r.id !== id));
      showToast("Offline mode: role deleted from local memory.", "success");
    }
  };

  const filteredRoles = roles.filter(r => {
    return r.role_name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) {
    return <GymLoader message="SYNCING SECURITY ROLES" />;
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
              MASTER MIND SYSTEM CLEARANCES
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              ROLE & PERMISSIONS
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>CREATE NEW SYSTEM ROLE</span>
          </button>
        </div>

        {/* Search controls */}
        <div className="w-full max-w-md relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles..."
            className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
          />
        </div>

        {/* Data Grid table */}
        <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <table className="w-full border-collapse text-left min-w-[700px] text-xs">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                <th className="py-4 px-6">ROLE NAME</th>
                <th className="py-4 px-6">DESCRIPTION</th>
                <th className="py-4 px-6">STATUS</th>
                <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
              {filteredRoles.map(r => (
                <tr 
                  key={r.id} 
                  className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200"
                >
                  <td className="py-4.5 px-6 font-bold tracking-wider text-[#38bdf8] uppercase flex items-center gap-2">
                    <Medal className="w-4 h-4 text-[#38bdf8]/80" />
                    <span>{r.role_name}</span>
                  </td>
                  <td className="py-4.5 px-6 text-zinc-400 font-medium max-w-sm truncate">
                    {r.description || "No description provided."}
                  </td>
                  <td className="py-4.5 px-6">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                      r.status === "Active" 
                        ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                        : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${r.status === "Active" ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
                      {r.status}
                    </span>
                  </td>
                  <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                    <button 
                      onClick={() => handleOpenView(r)}
                      className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                      title="VIEW MATRIX DETAILS"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleOpenEdit(r)}
                      className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                      title="MODIFY MATRIX"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(r.id)}
                      className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                      title="PURGE CLEARANCE ROLE"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </main>

      {/* 5. Sliding Drawer configuration */}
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
              className="w-full max-w-[540px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              {/* Header section */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "INGEST ROLE" : panelMode === "edit" ? "COMMIT MATRIX" : "ROLE PROFILE"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "CREATE ROLE" : panelMode === "edit" ? "EDIT ROLE" : `${selectedRole?.role_name}`}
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

                {panelMode === "view" && selectedRole ? (
                  
                  /* A. Detailed visual dossier matrix of clearances */
                  <div className="space-y-6 font-sans">
                    
                    {/* Badge header */}
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-[#38bdf8]/60 shadow-[0_0_15px_rgba(245,158,11,0.2)] flex items-center justify-center text-xl font-bold text-[#38bdf8]">
                        <Medal className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 font-bold block tracking-wider mb-0.5">Assigned status: {selectedRole.status}</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedRole.role_name}</h4>
                      </div>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Description</span>
                      <p className="text-xs text-zinc-300 font-medium leading-relaxed uppercase">{selectedRole.description || "No description provided."}</p>
                    </div>

                    {/* Permission dossier matrix */}
                    <div className="space-y-4">
                      <span className="text-[9px] text-[#38bdf8] tracking-[0.3em] font-black uppercase block pl-1">
                        GRANTED CLEARANCES
                      </span>
                      
                      <div className="space-y-3">
                        {(() => {
                          const grouped: Record<string, Permission[]> = {};
                          selectedRole.permissions?.forEach(p => {
                            const arr = grouped[p.module_name] || [];
                            arr.push(p);
                            grouped[p.module_name] = arr;
                          });

                          return Object.keys(grouped).map((modName) => (
                            <div key={modName} className="bg-zinc-900/10 border border-zinc-900 rounded-xl p-4 space-y-2">
                              <span className="text-xs font-bold text-[#38bdf8] uppercase tracking-widest block border-b border-zinc-900 pb-1">
                                {modName}
                              </span>
                              
                              <div className="space-y-2 pl-1.5">
                                {grouped[modName]?.map((p, idx) => (
                                  <div key={idx} className="flex items-center justify-between py-1 text-xs">
                                    <span className="font-semibold text-zinc-300 uppercase">
                                      {p.submenu_name || "General Access"}
                                    </span>
                                    <div className="flex gap-1.5 flex-wrap">
                                      {p.can_view && <span className="bg-[#38bdf8]/10 border border-[#38bdf8]/20 text-[#38bdf8] text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">View</span>}
                                      {p.can_create && <span className="bg-[#38bdf8]/10 border border-[#38bdf8]/20 text-[#38bdf8] text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Create</span>}
                                      {p.can_edit && <span className="bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Edit</span>}
                                      {p.can_delete && <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Purge</span>}
                                      {!p.can_view && !p.can_create && !p.can_edit && !p.can_delete && (
                                        <span className="bg-zinc-900 text-zinc-400 text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">NONE</span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>

                  </div>

                ) : (
                  
                  /* B. Form fields + Permission Matrix grid editor */
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Basic details */}
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ROLE NAME</label>
                        <input
                          type="text"
                          required
                          value={roleName}
                          onChange={(e) => setRoleName(e.target.value)}
                          placeholder="e.g. Trainer"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">ROLE DESCRIPTION</label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Explain what access level this role possesses..."
                          rows={2}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                        />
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

                    {/* 1. Complete Permission Matrix Grid Mapping */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 pl-0.5 border-b border-zinc-900 pb-2">
                        <ShieldCheck className="w-4.5 h-4.5 text-[#38bdf8]" />
                        <span className="text-[9px] text-zinc-300 tracking-[0.25em] font-black uppercase">
                          SYSTEM CLEARANCE MATRIX
                        </span>
                      </div>

                      <div className="space-y-4">
                        {Object.keys(matrix).map((moduleName) => (
                          <div key={moduleName} className="space-y-3 bg-zinc-950/40 border border-zinc-900 rounded-xl p-4">
                            <div className="text-xs font-black text-[#38bdf8] uppercase tracking-widest border-b border-zinc-900 pb-1.5">
                              {moduleName}
                            </div>
                            
                            <div className="space-y-2 pl-2">
                              {Object.keys(matrix[moduleName]).map((submenuName) => {
                                const displayName = submenuName || "General Access";
                                const hasActions = moduleName !== "Dashboard";
                                
                                return (
                                  <div 
                                    key={submenuName}
                                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1.5 border-b border-zinc-900/20 last:border-b-0"
                                  >
                                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block shrink-0 sm:w-44">
                                      {displayName}
                                    </span>
                                    
                                    <div className="grid grid-cols-4 gap-2 w-full max-w-[280px]">
                                      {/* View */}
                                      <label className="flex flex-col items-center gap-1 cursor-pointer group">
                                        <span className="text-[8px] text-zinc-500 group-hover:text-zinc-400 font-bold uppercase">VIEW</span>
                                        <input
                                          type="checkbox"
                                          checked={matrix[moduleName][submenuName]["View"]}
                                          onChange={() => handleToggleMatrix(moduleName, submenuName, "View")}
                                          className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-[#38bdf8] focus:ring-0 cursor-pointer transition-all"
                                        />
                                      </label>

                                      {/* Create */}
                                      {hasActions ? (
                                        <label className="flex flex-col items-center gap-1 cursor-pointer group">
                                          <span className="text-[8px] text-zinc-500 group-hover:text-zinc-400 font-bold uppercase">ADD</span>
                                          <input
                                            type="checkbox"
                                            checked={matrix[moduleName][submenuName]["Create"]}
                                            onChange={() => handleToggleMatrix(moduleName, submenuName, "Create")}
                                            className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-[#38bdf8] focus:ring-0 cursor-pointer transition-all"
                                          />
                                        </label>
                                      ) : (
                                        <div className="flex flex-col items-center gap-1 opacity-10">
                                          <span className="text-[8px] text-zinc-400 font-bold uppercase">ADD</span>
                                          <div className="w-4 h-4 rounded bg-zinc-900" />
                                        </div>
                                      )}

                                      {/* Edit */}
                                      {hasActions ? (
                                        <label className="flex flex-col items-center gap-1 cursor-pointer group">
                                          <span className="text-[8px] text-zinc-500 group-hover:text-zinc-400 font-bold uppercase">EDIT</span>
                                          <input
                                            type="checkbox"
                                            checked={matrix[moduleName][submenuName]["Edit"]}
                                            onChange={() => handleToggleMatrix(moduleName, submenuName, "Edit")}
                                            className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-[#38bdf8] focus:ring-0 cursor-pointer transition-all"
                                          />
                                        </label>
                                      ) : (
                                        <div className="flex flex-col items-center gap-1 opacity-10">
                                          <span className="text-[8px] text-zinc-400 font-bold uppercase">EDIT</span>
                                          <div className="w-4 h-4 rounded bg-zinc-900" />
                                        </div>
                                      )}

                                      {/* Delete */}
                                      {hasActions ? (
                                        <label className="flex flex-col items-center gap-1 cursor-pointer group">
                                          <span className="text-[8px] text-zinc-500 group-hover:text-zinc-400 font-bold uppercase">PURGE</span>
                                          <input
                                            type="checkbox"
                                            checked={matrix[moduleName][submenuName]["Delete"]}
                                            onChange={() => handleToggleMatrix(moduleName, submenuName, "Delete")}
                                            className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-[#38bdf8] focus:ring-0 cursor-pointer transition-all"
                                          />
                                        </label>
                                      ) : (
                                        <div className="flex flex-col items-center gap-1 opacity-10">
                                          <span className="text-[8px] text-zinc-400 font-bold uppercase">PURGE</span>
                                          <div className="w-4 h-4 rounded bg-zinc-900" />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT MATRIX CLEARANCES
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
