"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Dumbbell, LogOut, Medal, Users, UserCheck, Shield,
  Bell, Code, Heart, Play, Calendar, Settings,
  Apple, ClipboardList, TrendingUp, DollarSign, Fingerprint, Activity,
  ChevronDown, ChevronRight, Menu
} from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<{ username: string; role: string; name?: string } | null>(null);
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  // AntD style collapse state
  const [isCollapsed, setIsCollapsed] = useState(false);

  // State for accordion menus
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (name: string) => {
    if (isCollapsed) setIsCollapsed(false); // Auto expand if collapsed
    setOpenMenus(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  useEffect(() => {
    const token = localStorage.getItem("mufi_access_token");
    const storedUser = localStorage.getItem("mufi_user");

    if (token) {
      try {
        const base64Url = token.split('.')[1];
        if (base64Url) {
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split('')
              .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
          const decoded = JSON.parse(jsonPayload);
          setPermissions(decoded.permissions || {});
        }
      } catch (err) {
        console.error("Error decoding permission signatures:", err);
      }
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser({ username: "admin", role: "Master Admin" });
      }
    }

    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("mufi_access_token");
    localStorage.removeItem("mufi_refresh_token");
    localStorage.removeItem("mufi_user");
    router.push("/");
  };

  const hasAccess = (permissionKey: string) => {
    if (user?.role === "Master Admin" || user?.username === "admin") return true;
    if (permissions[permissionKey]?.includes("View")) return true;
    const parentKey = permissionKey.split('/')[0];
    if (permissions[parentKey]?.includes("View")) return true;
    return false;
  };

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: <Activity className="w-4 h-4" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
    },
    {
      name: "Trainer Dashboard",
      href: "/trainer-dashboard",
      icon: <Activity className="w-4 h-4" />,
      visible: user?.role === "Trainer",
    },
    {
      name: "Member Dashboard",
      href: "/member-dashboard",
      icon: <Activity className="w-4 h-4" />,
      visible: user?.role === "Member",
    },
    {
      name: "Member Management",
      icon: <Users className="w-4 h-4" />,
      visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Member Management/Members") || hasAccess("Member Management/Memberships") || hasAccess("Member Management"))),
      subItems: [
        { name: "New Registration", href: "/members", icon: <UserCheck className="w-4 h-4" />, visible: true },
        { name: "Memberships", href: "/memberships", icon: <Calendar className="w-4 h-4" />, visible: true },
      ]
    },
    {
      name: "Staff Management",
      href: "/staff",
      icon: <Shield className="w-4 h-4" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && (hasAccess("Staff Management") || hasAccess("User Management")),
    },
    {
      name: "Diet Management",
      icon: <Apple className="w-4 h-4" />,
      visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Diet Management") || hasAccess("Diet Management/Diet Master"))),
      subItems: [
        { name: "Diet Master", href: "/diet-master", icon: <Apple className="w-4 h-4" />, visible: true },
        { name: "Prepare Diet Chart", href: "/diet-charts", icon: <ClipboardList className="w-4 h-4" />, visible: true },
        { name: "Diet Assignment", href: "/diet-assignments", icon: <Calendar className="w-4 h-4" />, visible: true },
      ]
    },
    {
      name: "Accounts Management",
      icon: <DollarSign className="w-4 h-4" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Accounts Management"),
      subItems: [
        { name: "Account Ledger", href: "/accounts/ledger", icon: <TrendingUp className="w-4 h-4" />, visible: true },
        { name: "Financial Dues", href: "/accounts/dues", icon: <DollarSign className="w-4 h-4" />, visible: true }
      ]
    },
    {
      name: "Attendance",
      icon: <Fingerprint className="w-4 h-4" />,
      visible: user?.role === "Trainer" || (user?.role !== "Member" && hasAccess("Dashboard")),
      subItems: [
        { name: "Dashboard", href: "/attendance", icon: <Activity className="w-4 h-4" />, visible: true },
        { name: "Member Attendance", href: "/attendance/members", icon: <Users className="w-4 h-4" />, visible: true },
        { name: "Staff & Trainer", href: "/attendance/staff-trainers", icon: <Users className="w-4 h-4" />, visible: true },
        { name: "Attendance Sheet", href: "/attendance/sheet", icon: <ClipboardList className="w-4 h-4" />, visible: true },
        { name: "Corrections Queue", href: "/attendance/corrections", icon: <ClipboardList className="w-4 h-4" />, visible: true },
        { name: "Biometric Logs", href: "/attendance/biometric", icon: <Activity className="w-4 h-4" />, visible: true },
      ]
    },
    {
      name: "Workout Module",
      icon: <Dumbbell className="w-4 h-4" />,
      visible: true,
      subItems: [
        { name: user?.role === "Member" ? "My Workout Plan" : "Workout Plans", href: "/workouts/plans", icon: <ClipboardList className="w-4 h-4" />, visible: true },
        { name: "Exercise Library", href: "/workouts/exercises", icon: <Activity className="w-4 h-4" />, visible: user?.role !== "Member" },
        { name: "Plan Assignments", href: "/workouts/assignments", icon: <Users className="w-4 h-4" />, visible: user?.role !== "Member" },
        { name: "Today's Workout", href: "/workouts/today", icon: <Activity className="w-4 h-4" />, visible: user?.role === "Member" },
        { name: "My Progress", href: "/workouts/progress", icon: <TrendingUp className="w-4 h-4" />, visible: user?.role === "Member" },
      ]
    },
    {
      name: "Settings",
      href: "/settings",
      icon: <Settings className="w-4 h-4" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
    },
    {
      name: "Website Management",
      href: "/website-management",
      icon: <Code className="w-4 h-4" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
    },
    {
      name: "Studio Site",
      href: "/website",
      icon: <Code className="w-4 h-4" />,
      visible: user?.role !== "Member",
    },
  ];

  const sidebarWidth = isCollapsed ? '80px' : '256px'; // 256px = 16rem

  return (
    <>
      {/* GLOBAL LAYOUT INJECTION */}
      <style>{`
        main {
          margin-left: ${sidebarWidth} !important;
          width: calc(100% - ${sidebarWidth}) !important;
          max-width: 100% !important;
          padding-top: 4.5rem !important; /* Make room for Top Header */
          min-height: 100vh;
          background-color: #1f2229 !important; /* MASTER MIND Dark Grey */
          color: #ffffff !important;
          transition: all 0.2s cubic-bezier(0.2, 0, 0, 1) 0s;
        }

        /* Adjust padding for ultra-wide displays */
        @media (min-width: 1280px) {
          main {
            padding-left: 24px !important;
            padding-right: 24px !important;
          }
        }
      `}</style>

      {/* 1. DARK THEME TOP HEADER */}
      <header
        className="fixed top-0 right-0 h-[4.5rem] bg-[#1f2229] border-b border-white/5 z-40 flex items-center justify-between px-6 select-none transition-all duration-200"
        style={{ left: sidebarWidth }}
      >
        {/* Left Side: Hamburger Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Right Side: Profile & Logout */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 py-1 px-2 rounded-lg transition-colors">
            <div className="w-8 h-8 rounded-full bg-[#38bdf8] flex items-center justify-center text-xs font-bold text-[#1f2229] shadow-sm">
              {(user?.name || "MD")[0].toUpperCase()}
            </div>
            <div className="text-right hidden sm:block">
              <span className="text-sm font-semibold text-white block leading-tight">
                {user?.name || "Master Director"}
              </span>
              <span className="text-[11px] text-zinc-400">
                {user?.role || "Admin"}
              </span>
            </div>
          </div>

          <div className="h-5 w-[1px] bg-white/10" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-[#ff4d4f] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>


      {/* 2. DARK THEME LEFT SIDEBAR */}
      <nav
        className="fixed left-0 top-0 h-screen bg-[#131417] border-r border-white/5 flex flex-col z-50 select-none transition-all duration-200 overflow-hidden"
        style={{ width: sidebarWidth }}
      >

        {/* TOP BRANDING */}
        <div className="h-[4.5rem] flex items-center px-4 shrink-0 border-b border-white/5">
          <Link href="/dashboard" className="flex items-center gap-4 w-full overflow-hidden">
            <div className="w-10 h-10 min-w-[40px] rounded border border-white/10 bg-[#262932] flex items-center justify-center p-1 shadow-sm">
              {/* Fixing the logo with invert and mix-blend-screen for dark mode */}
              <img src="/Logo.png" alt="Gym Logo" className="w-full h-full object-contain" />
            </div>
            {!isCollapsed && (
              <span className="font-black text-base text-white whitespace-nowrap tracking-tight transition-opacity duration-200 uppercase">
                Master Mind
              </span>
            )}
          </Link>
        </div>

        {/* SCROLLABLE NAVIGATION AREA */}
        <div className="flex-1 py-4 custom-scrollbar overflow-y-auto overflow-x-hidden">
          <div className="flex flex-col gap-1 px-3">
            {navItems.map((item, idx) => {
              if (!item.visible) return null;

              if (item.subItems) {
                const visibleSubItems = item.subItems.filter(sub => sub.visible);
                if (visibleSubItems.length === 0) return null;
                const isParentActive = visibleSubItems.some(sub => pathname.startsWith(sub.href));
                const isOpen = openMenus[item.name] || isParentActive;

                return (
                  <div key={idx} className="flex flex-col">
                    <button
                      onClick={() => toggleMenu(item.name)}
                      className={`flex items-center w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${isParentActive && isCollapsed
                          ? "bg-[#38bdf8]/10 text-[#38bdf8] font-semibold"
                          : isParentActive
                            ? "text-[#38bdf8] font-semibold"
                            : "text-zinc-400 hover:text-white hover:bg-white/5"
                        } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
                      title={isCollapsed ? item.name : undefined}
                    >
                      <div className="flex items-center gap-3">
                        <span className={isParentActive ? "text-[#38bdf8]" : "text-zinc-500"}>
                          {item.icon}
                        </span>
                        {!isCollapsed && <span className="truncate">{item.name}</span>}
                      </div>
                      {!isCollapsed && (
                        isOpen ? <ChevronDown className="w-4 h-4 opacity-50" /> : <ChevronRight className="w-4 h-4 opacity-50" />
                      )}
                    </button>

                    {/* Submenu Items (Hidden when collapsed) */}
                    {!isCollapsed && (
                      <div className={`overflow-hidden transition-all duration-200 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="flex flex-col gap-0.5 pl-8 pr-1 py-1">
                          {visibleSubItems.map((sub, subIdx) => {
                            const isSubActive = pathname.startsWith(sub.href);
                            return (
                              <Link
                                key={subIdx}
                                href={sub.href}
                                className={`flex items-center gap-2 py-2 pl-3 rounded-lg text-[13px] transition-all ${isSubActive
                                    ? "bg-[#38bdf8]/10 text-[#38bdf8] font-semibold"
                                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                                  }`}
                              >
                                <span className="truncate">{sub.name}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              const isActive = item.href ? pathname.startsWith(item.href) : false;

              return (
                <Link
                  key={idx}
                  href={item.href || "#"}
                  title={isCollapsed ? item.name : undefined}
                  className={`flex items-center px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${isActive
                      ? "bg-[#38bdf8]/10 text-[#38bdf8] font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                    } ${isCollapsed ? 'justify-center' : 'justify-start gap-3'}`}
                >
                  <span className={isActive ? "text-[#38bdf8]" : "text-zinc-500"}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d9d9d9;
          border-radius: 4px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background: #bfbfbf;
        }
      `}</style>
    </>
  );
}
