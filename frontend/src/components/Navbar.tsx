"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Dumbbell, LogOut, Medal, Users, UserCheck, Shield,
  Bell, Moon, Sun, Code, Heart, Play, Calendar, Settings,
  Apple, ClipboardList, TrendingUp, DollarSign, Fingerprint, Activity
} from "lucide-react";

// Flexing Muscle custom SVG icon representing premium fitness branding
const MuscleIcon = ({ className = "w-5 h-5" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M6 18c-2 0-3.5-1.5-3.5-3.5 0-1 .5-2 1.5-2.5.5-1 1-2.5 2.5-2.5h.5V8.5C7 6.5 8.5 5 10.5 5c1 0 2 .5 2.5 1.5 1-.5 2.5-1 2.5-1v.5c1.5 0 2.5 1 2.5 2.5 0 .5-.5 1-1 1.5.5.5 1 1.5 1 2.5 0 2-1.5 3.5-3.5 3.5h-1c-.5 1-1.5 1.5-2.5 1.5h-2c-1 0-2-.5-2.5-1.5H6Z" />
    <path d="M12.5 10.5c.5.5 1.5.5 2 0m-8 0v.01" />
  </svg>
);

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<{ username: string; role: string; name?: string } | null>(null);
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("mufi_access_token");
    const storedUser = localStorage.getItem("mufi_user");

    if (token) {
      // Decode JWT token in pure client-side JS safely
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

  // Determine dynamic menu visibility based on database-driven permissions
  const hasAccess = (permissionKey: string) => {
    // Master Admin has absolute access
    if (user?.role === "Master Admin" || user?.username === "admin") {
      return true;
    }
    // Check specific module/submenu permission
    if (permissions[permissionKey]?.includes("View")) {
      return true;
    }
    // Fallback: check parent-level permission
    const parentKey = permissionKey.split('/')[0];
    if (permissions[parentKey]?.includes("View")) {
      return true;
    }
    return false;
  };

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: <Dumbbell className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
    },
    {
      name: "Trainer Dashboard",
      href: "/trainer-dashboard",
      icon: <Dumbbell className="w-[18px] h-[18px]" />,
      visible: user?.role === "Trainer",
    },
    {
      name: "Member Dashboard",
      href: "/member-dashboard",
      icon: <Dumbbell className="w-[18px] h-[18px]" />,
      visible: user?.role === "Member",
    },
    {
      name: "Member Management",
      icon: <MuscleIcon className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && (hasAccess("Member Management/Members") || hasAccess("Member Management/Memberships") || hasAccess("Member Management")),
      subItems: [
        {
          name: "New Registration",
          href: "/members",
          icon: <Users className="w-3.5 h-3.5" />,
          visible: hasAccess("Member Management/Members") || hasAccess("Member Management"),
        },
        {
          name: "Memberships",
          href: "/memberships",
          icon: <Calendar className="w-3.5 h-3.5" />,
          visible: hasAccess("Member Management/Memberships") || hasAccess("Member Management"),
        },
      ]
    },
    {
      name: "Staff Management",
      href: "/staff",
      icon: <Shield className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && (hasAccess("Staff Management") || hasAccess("User Management")),
    },
    {
      name: "Diet Management",
      icon: <Apple className="w-[18px] h-[18px]" />,
      visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Diet Management/Diet Master") || hasAccess("Diet Management/Prepare Diet Chart") || hasAccess("Diet Management/Diet Assignment") || hasAccess("Diet Management/Diet Reports") || hasAccess("Diet Management"))),
      subItems: [
        {
          name: "Diet Master",
          href: "/diet-master",
          icon: <Apple className="w-3.5 h-3.5" />,
          visible: user?.role !== "Trainer" && (hasAccess("Diet Management/Diet Master") || hasAccess("Diet Management")),
        },
        {
          name: "Prepare Diet Chart",
          href: "/diet-charts",
          icon: <ClipboardList className="w-3.5 h-3.5" />,
          visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Diet Management/Prepare Diet Chart") || hasAccess("Diet Management")), true),
        },
        {
          name: "Diet Assignment",
          href: "/diet-assignments",
          icon: <Calendar className="w-3.5 h-3.5" />,
          visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Diet Management/Diet Assignment") || hasAccess("Diet Management")), true),
        },
        {
          name: "Diet Reports",
          href: "/diet-reports",
          icon: <TrendingUp className="w-3.5 h-3.5" />,
          visible: user?.role === "Trainer" || (user?.role !== "Member" && (hasAccess("Diet Management/Diet Reports") || hasAccess("Diet Management")), true),
        },
      ]
    },
    {
      name: "Accounts Management",
      icon: <DollarSign className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && (hasAccess("Accounts Management") || hasAccess("Accounts Management/Account Ledger")),
      subItems: [
        {
          name: "Account Ledger",
          href: "/accounts/ledger",
          icon: <TrendingUp className="w-3.5 h-3.5" />,
          visible: hasAccess("Accounts Management/Account Ledger") || hasAccess("Accounts Management"),
        },
        {
          name: "Financial Dues",
          href: "/accounts/dues",
          icon: <DollarSign className="w-3.5 h-3.5" />,
          visible: hasAccess("Accounts Management/Account Ledger") || hasAccess("Accounts Management"),
        }
      ]
    },
    {
      name: "Attendance",
      icon: <Fingerprint className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
      subItems: [
        {
          name: "Dashboard",
          href: "/attendance",
          icon: <Activity className="w-3.5 h-3.5" />,
          visible: true,
        },
        {
          name: "Member Attendance",
          href: "/attendance/members",
          icon: <Users className="w-3.5 h-3.5" />,
          visible: true,
        },
        {
          name: "Staff & Trainer",
          href: "/attendance/staff-trainers",
          icon: <Users className="w-3.5 h-3.5" />,
          visible: true,
        },
        {
          name: "Attendance Sheet",
          href: "/attendance/sheet",
          icon: <ClipboardList className="w-3.5 h-3.5" />,
          visible: true,
        },
        {
          name: "Corrections Queue",
          href: "/attendance/corrections",
          icon: <ClipboardList className="w-3.5 h-3.5" />,
          visible: true,
        },
        {
          name: "Biometric Logs",
          href: "/attendance/biometric",
          icon: <Activity className="w-3.5 h-3.5" />,
          visible: true,
        },
      ]
    },
    {
      name: "Workout Module",
      icon: <Dumbbell className="w-[18px] h-[18px]" />,
      visible: true, // Visible to everyone, but sub-items depend on role
      subItems: [
        // For Trainers / Admins
        {
          name: "Workout Plans",
          href: "/workouts/plans",
          icon: <ClipboardList className="w-3.5 h-3.5" />,
          visible: user?.role !== "Member" && (hasAccess("Workout Management") || true),
        },
        {
          name: "Exercise Library",
          href: "/workouts/exercises",
          icon: <Activity className="w-3.5 h-3.5" />,
          visible: user?.role !== "Member" && (hasAccess("Workout Management") || true),
        },
        {
          name: "Plan Assignments",
          href: "/workouts/assignments",
          icon: <Users className="w-3.5 h-3.5" />,
          visible: user?.role !== "Member" && (hasAccess("Workout Management") || true),
        },
        // For Members
        {
          name: "Today's Workout",
          href: "/workouts/today",
          icon: <Activity className="w-3.5 h-3.5" />,
          visible: user?.role === "Member",
        },
        {
          name: "My Progress",
          href: "/workouts/progress",
          icon: <TrendingUp className="w-3.5 h-3.5" />,
          visible: user?.role === "Member",
        },
      ]
    },
    {
      name: "Settings",
      href: "/settings",
      icon: <Settings className="w-[18px] h-[18px]" />,
      visible: user?.role !== "Trainer" && user?.role !== "Member" && hasAccess("Dashboard"),
    },
  ];

  return (
    <nav className="w-full bg-zinc-950 auth-theme border-b border-zinc-900 select-none sticky top-0 z-50">

      {/* Upper Row: Brand Logos, Buttons, Moon/Notification Indicators, Profiles */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between border-b border-zinc-950">

        {/* Brand Group */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full border border-red-500/80 shadow-[0_0_15px_rgba(255,0,60,0.3)] flex items-center justify-center bg-black transition-all duration-300 group-hover:border-red-500 group-hover:shadow-[0_0_20px_rgba(255,0,60,0.5)]">
            <Dumbbell className="w-4.5 h-4.5 text-red-500 animate-pulse" />
          </div>
          <div>
            <span className="font-black text-lg tracking-[0.25em] metallic-text uppercase group-hover:opacity-90">MU-FI</span>
            <span className="text-[8px] text-zinc-500 block tracking-[0.3em] font-semibold mt-0.5">MUSCLE FITNESS</span>
          </div>
        </Link>

        {/* System controls & Avatar profile card */}
        <div className="flex items-center gap-4">

          {/* Tabler Code button */}
          <a
            href="#"
            className="hidden md:flex items-center gap-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 rounded px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition-all"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Source code</span>
          </a>

          {/* Tabler Sponsor button */}
          <a
            href="#"
            className="hidden md:flex items-center gap-2 border border-red-950 bg-red-950/20 hover:bg-red-950/40 text-red-500 hover:text-red-400 rounded px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all"
          >
            <Heart className="w-3.5 h-3.5 fill-red-500" />
            <span>Sponsor</span>
          </a>

          {/* Theme Switcher Toggle (Simulated Tabler action) */}
          <button className="text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 p-2 rounded transition-colors cursor-pointer">
            <Moon className="w-[18px] h-[18px]" />
          </button>

          {/* Notification Indicator Bell with Red alert dot */}
          <button className="text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 p-2 rounded transition-colors relative cursor-pointer">
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ff003c] animate-pulse" />
          </button>

          {/* Vertical divider */}
          <div className="h-6 w-[1px] bg-zinc-800" />

          {/* Director User profile details */}
          <div className="flex items-center gap-3 pl-1">
            <div className="hidden sm:block text-right select-none">
              <span className="text-xs text-zinc-300 font-bold tracking-wider block uppercase leading-tight">
                {user?.name || "MU-FI DIRECTOR"}
              </span>
              <span className="text-[8px] text-red-500 font-medium tracking-[0.25em] uppercase block mt-0.5">
                {user?.role || "MASTER ADMIN"}
              </span>
            </div>

            {/* Elegant avatar border */}
            <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-red-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
              {(user?.name || "MU-FI")[0].toUpperCase()}
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="text-zinc-500 hover:text-red-500 hover:bg-red-950/10 p-2 rounded transition-all cursor-pointer"
              title="TERMINATE MASTER SESSION"
            >
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          </div>

        </div>

      </div>

      {/* Lower Row: Tabler-inspired sub-navigation links */}
      <div className="w-full bg-zinc-950 border-t border-zinc-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 h-12 items-end">

            {navItems.map((item, idx) => {
              if (!item.visible) return null;

              if (item.subItems) {
                const isParentActive = item.subItems.some(sub => pathname.startsWith(sub.href));
                const visibleSubItems = item.subItems.filter(sub => sub.visible);
                if (visibleSubItems.length === 0) return null;

                return (
                  <div
                    key={idx}
                    className="relative group h-full flex items-center select-none"
                  >
                    {/* Parent Trigger */}
                    <div
                      className={`flex items-center gap-2 px-4 h-full border-b-[2px] text-xs font-medium tracking-widest uppercase transition-all duration-300 cursor-pointer pb-0.5 ${isParentActive
                        ? "border-amber-500 text-amber-500 bg-amber-500/5 font-semibold"
                        : "border-transparent text-zinc-400 hover:text-zinc-200 hover:border-zinc-800"
                        }`}
                    >
                      <span className={isParentActive ? "text-amber-500" : "text-zinc-500"}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                      <span className="text-[8px] opacity-60 ml-1.5 group-hover:rotate-180 transition-transform duration-200">▼</span>
                    </div>

                    {/* Submenu Dropdown Panel */}
                    <div className="absolute left-0 top-full mt-0 w-48 origin-top-left bg-zinc-950/95 backdrop-blur-md border border-zinc-900 rounded-b-lg shadow-2xl transition-all duration-200 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 z-50 py-1.5">
                      {visibleSubItems.map((sub, subIdx) => {
                        const isSubActive = pathname.startsWith(sub.href);
                        return (
                          <Link
                            key={subIdx}
                            href={sub.href}
                            className={`flex items-center gap-3 px-4 py-2.5 text-xs transition-all duration-200 uppercase tracking-widest ${isSubActive
                              ? "text-amber-500 bg-amber-500/10 font-bold"
                              : "text-zinc-400 hover:text-amber-500 hover:bg-zinc-900/50"
                              }`}
                          >
                            <span className={isSubActive ? "text-amber-500" : "text-zinc-500"}>
                              {sub.icon}
                            </span>
                            <span>{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const isActive = item.href ? pathname.startsWith(item.href) : false;

              return (
                <Link
                  key={idx}
                  href={item.href || "#"}
                  className={`flex items-center gap-2 px-4 h-full border-b-[2px] text-xs font-medium tracking-widest uppercase transition-all duration-300 select-none pb-0.5 ${isActive
                    ? "border-amber-500 text-amber-500 bg-amber-500/5 font-semibold"
                    : "border-transparent text-zinc-400 hover:text-zinc-200 hover:border-zinc-800"
                    }`}
                >
                  <span className={isActive ? "text-amber-500" : "text-zinc-500"}>
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                </Link>
              );
            })}

          </div>
        </div>
      </div>

    </nav>
  );
}
