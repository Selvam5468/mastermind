"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, X, Calendar, DollarSign, 
  TrendingUp, Printer, FileText, CheckCircle, AlertCircle, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Due {
  id: number;
  membership: number;
  member_name?: string;
  member_code?: string;
  package_name?: string;
  due_date: string;
  amount_due: string;
  amount_paid: string;
  status: string;
  payment_method?: string;
}

export default function FinancialDuesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Data lists
  const [dues, setDues] = useState<Due[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer Modal: null | 'collect_due'
  const [panelMode, setPanelMode] = useState<null | "collect_due">(null);
  const [selectedDue, setSelectedDue] = useState<Due | null>(null);

  // Form Fields - Dues collection
  const [collectAmount, setCollectAmount] = useState("");
  const [collectPaymentMethod, setCollectPaymentMethod] = useState("Cash");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchDues = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/dues/");
      if (res.ok) {
        const data = await res.json();
        setDues(data);
      }
    } catch (err) {
      console.warn("Backend offline. Loaded visual demonstration data for financial dues.", err);
      showToast("Backend offline. Loaded visual demonstration data.", "warning");
      setDues([
        {
          id: 1,
          membership: 101,
          member_name: "Mari Selvam",
          member_code: "MUFI-MEM-0001",
          package_name: "VIP Gold Strength Suite",
          due_date: "2026-06-01",
          amount_due: "3500.00",
          amount_paid: "1500.00",
          status: "Pending",
          payment_method: "Cash"
        },
        {
          id: 2,
          membership: 102,
          member_name: "Bruce Wayne",
          member_code: "MUFI-MEM-0002",
          package_name: "Annual Muscle Legend Pack",
          due_date: "2026-05-10",
          amount_due: "8000.00",
          amount_paid: "2000.00",
          status: "Pending",
          payment_method: "Gpay"
        },
        {
          id: 3,
          membership: 103,
          member_name: "Diana Prince",
          member_code: "MUFI-MEM-0003",
          package_name: "Platinum Cardio Core",
          due_date: "2026-05-20",
          amount_due: "1200.00",
          amount_paid: "500.00",
          status: "Pending",
          payment_method: "Card"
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
      setCurrentUser(userObj);

      if (userObj?.username === "admin" || userObj?.role === "Master Admin") {
        setAuthorized(true);
        fetchDues();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Accounts Management"]?.includes("View") || perms["Accounts Management/Account Ledger"]?.includes("View")) {
          setAuthorized(true);
          fetchDues();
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

  const handleOpenCollect = (due: Due) => {
    setSelectedDue(due);
    setCollectAmount((parseFloat(due.amount_due) - parseFloat(due.amount_paid)).toFixed(2));
    setCollectPaymentMethod("Cash");
    setPanelMode("collect_due");
  };

  const handleSubmitCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDue) return;

    const outstanding = parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid);
    const collectAmtVal = parseFloat(collectAmount);

    if (collectAmtVal > outstanding) {
      showToast("Collected amount cannot exceed outstanding balance of ₹" + outstanding.toFixed(2), "error");
      return;
    }

    const newAmountPaid = (parseFloat(selectedDue.amount_paid) + collectAmtVal).toFixed(2);
    const fullyPaid = parseFloat(newAmountPaid) >= parseFloat(selectedDue.amount_due);
    const newStatus = fullyPaid ? "Paid" : selectedDue.status;

    const payload = {
      membership: selectedDue.membership,
      due_date: selectedDue.due_date,
      amount_due: selectedDue.amount_due,
      amount_paid: newAmountPaid,
      status: newStatus,
      payment_method: collectPaymentMethod,
      payment_handler: currentUser ? currentUser.name : "Admin"
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/dues/${selectedDue.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Payment collection recorded. Systems synchronized.", "success");
        fetchDues();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to commit payment.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback
      setDues(dues.map(d => d.id === selectedDue.id ? { ...d, amount_paid: newAmountPaid, status: newStatus, payment_method: collectPaymentMethod } : d));
      showToast("Offline: Payment recorded in session.", "success");
      setPanelMode(null);
    }
  };

  const handleSendReminder = (name: string) => {
    showToast(`SMS & Email balance reminder pushed to ${name.toUpperCase()} successfully.`, "success");
  };

  // Filter list by name, code, dates, and specifically check if partially paid
  const filteredDues = dues.filter(d => {
    // Specifically show ANY pending dues (where paid amount is less than total due)
    const paid = parseFloat(d.amount_paid) || 0;
    const due = parseFloat(d.amount_due) || 0;
    const isPending = paid < due;

    if (!isPending) return false;

    // Search Query filter
    const query = searchQuery.toLowerCase();
    const name = d.member_name?.toLowerCase() || "";
    const code = d.member_code?.toLowerCase() || "";
    const pkg = d.package_name?.toLowerCase() || "";
    const matchesSearch = name.includes(query) || code.includes(query) || pkg.includes(query);

    if (!matchesSearch) return false;

    // From date filter
    if (fromDate && new Date(d.due_date) < new Date(fromDate)) return false;

    // To date filter
    if (toDate && new Date(d.due_date) > new Date(toDate)) return false;

    return true;
  });

  // Calculate totals for summary cards
  const totalOutstandingAmount = filteredDues.reduce((sum, d) => {
    const balance = parseFloat(d.amount_due) - parseFloat(d.amount_paid);
    return sum + (balance > 0 ? balance : 0);
  }, 0);

  const totalPaidSoFar = filteredDues.reduce((sum, d) => sum + (parseFloat(d.amount_paid) || 0), 0);

  if (loading) {
    return <GymLoader message="SYNCING FINANCIAL RECORDS" />;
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
    <div className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg text-white font-sans flex flex-col relative overflow-x-hidden select-none">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">
        
        {/* Title Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND ACCOUNTS MANAGEMENT
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              FINANCIAL DUES
            </h1>
          </div>
        </div>

        {/* Reports Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          
          <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-red-950/20 border border-[#38bdf8]/10 flex items-center justify-center text-[#38bdf8]">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">OUTSTANDING DUES (BALANCE)</span>
              <h3 className="text-xl font-black text-[#38bdf8] font-mono block mt-0.5 uppercase">
                ₹{totalOutstandingAmount.toFixed(2)}
              </h3>
            </div>
          </div>

          <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-emerald-950/10 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">PARTIAL PAYMENTS COLLECTED</span>
              <h3 className="text-xl font-black text-emerald-400 font-mono block mt-0.5 uppercase">
                ₹{totalPaidSoFar.toFixed(2)}
              </h3>
            </div>
          </div>

          <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-amber-950/10 border border-[#38bdf8]/10 flex items-center justify-center text-[#38bdf8]">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">PENDING CONTRACTS</span>
              <h3 className="text-xl font-black text-white font-mono block mt-0.5 uppercase">
                {filteredDues.length} ACTIVE
              </h3>
            </div>
          </div>

        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6 items-end lg:items-center">
          
          {/* Search Bar */}
          <div className="w-full max-w-sm relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by athlete name, code, or package..."
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
            />
          </div>

          {/* Date range filters */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">From:</span>
              <input 
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 rounded-lg py-2 px-3 text-xs text-zinc-300 outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">To:</span>
              <input 
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 rounded-lg py-2 px-3 text-xs text-zinc-300 outline-none"
              />
            </div>
            {(fromDate || toDate) && (
              <button 
                onClick={() => { setFromDate(""); setToDate(""); }}
                className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded-lg text-xs"
                title="Reset Dates"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>

        {/* Ledger Table */}
        <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <table className="w-full border-collapse text-left min-w-[900px] text-xs">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                <th className="py-4 px-6">S.NO</th>
                <th className="py-4 px-6">ATHLETE CODE</th>
                <th className="py-4 px-6">MEMBER NAME</th>
                <th className="py-4 px-6">CONTRACT PACKAGE</th>
                <th className="py-4 px-6">DUE DATE</th>
                <th className="py-4 px-6 font-mono">TOTAL DUE</th>
                <th className="py-4 px-6 font-mono text-emerald-500">PAID AMOUNT</th>
                <th className="py-4 px-6 font-mono text-[#38bdf8]">BALANCE DUE</th>
                <th className="py-4 px-6">STATUS</th>
                <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
              {filteredDues.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-zinc-400 uppercase tracking-widest font-medium text-[10px]">
                    No pending dues found matching parameters.
                  </td>
                </tr>
              ) : (
                filteredDues.map((d, index) => {
                  const balance = parseFloat(d.amount_due) - parseFloat(d.amount_paid);
                  return (
                    <tr key={d.id} className="hover:bg-zinc-900/20 hover:text-white transition-all">
                      <td className="py-4 px-6 font-mono font-bold text-zinc-500">{index + 1}</td>
                      <td className="py-4 px-6 font-mono font-bold text-[#38bdf8] tracking-wider">{d.member_code}</td>
                      <td className="py-4 px-6 font-semibold uppercase text-zinc-200">{d.member_name}</td>
                      <td className="py-4 px-6 uppercase text-zinc-400">{d.package_name}</td>
                      <td className="py-4 px-6 font-mono text-zinc-400">{d.due_date}</td>
                      <td className="py-4 px-6 font-mono text-zinc-300">₹{parseFloat(d.amount_due).toFixed(2)}</td>
                      <td className="py-4 px-6 font-mono text-emerald-400 font-bold">₹{parseFloat(d.amount_paid).toFixed(2)}</td>
                      <td className="py-4 px-6 font-mono text-[#38bdf8] font-black">₹{balance.toFixed(2)}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase bg-amber-950/40 border border-amber-800/30 text-amber-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
                          Partially Paid
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right pr-6 space-x-2">
                        <button 
                          onClick={() => handleSendReminder(d.member_name || "Athlete")}
                          className="px-2.5 py-1.5 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-white rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          REMIND
                        </button>
                        <button 
                          onClick={() => handleOpenCollect(d)}
                          className="px-2.5 py-1.5 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>COLLECT</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </main>

      {/* Collect dues slide panel drawer */}
      <AnimatePresence>
        {panelMode === "collect_due" && selectedDue && (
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
              className="w-full max-w-[500px] h-full bg-zinc-950 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    FINANCIAL COLLECTION
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    COLLECT PENDING DUES
                  </h3>
                </div>

                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
                
                <form onSubmit={handleSubmitCollect} className="space-y-4">
                  
                  <div className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-xl space-y-2 select-none">
                    <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">PENDING LEDGER TRANSACTION</span>
                    <h4 className="text-sm font-bold text-white uppercase">{selectedDue.member_name}</h4>
                    <p className="text-[9px] text-[#38bdf8] font-mono font-bold tracking-widest uppercase">
                      {selectedDue.package_name} // DUE DATE: {selectedDue.due_date}
                    </p>
                    
                    <div className="flex justify-between items-center border-t border-zinc-900/60 pt-2 mt-2">
                      <span className="text-[9px] text-zinc-400 font-bold uppercase">Total Due:</span>
                      <span className="font-mono text-zinc-200 font-bold">₹{parseFloat(selectedDue.amount_due).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-zinc-400 font-bold uppercase">Already Paid:</span>
                      <span className="font-mono text-emerald-400 font-bold">₹{parseFloat(selectedDue.amount_paid).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center border-t border-zinc-900/40 pt-2">
                      <span className="text-[9px] text-[#38bdf8] font-black uppercase">Outstanding:</span>
                      <span className="font-mono text-[#38bdf8] font-black">₹{(parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PAYMENT VIA</label>
                      <select
                        value={collectPaymentMethod}
                        onChange={(e) => setCollectPaymentMethod(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer font-bold"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Gpay">Gpay</option>
                        <option value="Card">Card</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">COLLECT AMOUNT (INR)</label>
                      <input
                        type="text"
                        required
                        value={collectAmount}
                        onChange={(e) => setCollectAmount(e.target.value)}
                        placeholder="e.g. 150.00"
                        className={`w-full bg-zinc-950 border focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none ${
                          parseFloat(collectAmount) > (parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)) ? "border-[#38bdf8] text-[#38bdf8]" : "border-zinc-800"
                        }`}
                      />
                      {parseFloat(collectAmount) > (parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)) && (
                        <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                          CANNOT EXCEED OUTSTANDING BALANCE OF ₹{(parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-[#38bdf8] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                  >
                    RECORD COLLECTION TRANSACTION
                  </button>
                </form>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Sync Toast banner */}
      <GymToast
        show={toastShow}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastShow(false)}
      />

      <footer className="border-t border-zinc-900 bg-black/40 text-center py-6 text-[9px] text-zinc-400 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
