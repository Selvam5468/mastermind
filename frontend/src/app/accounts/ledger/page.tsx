"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, X, Shield, Calendar, DollarSign, 
  TrendingUp, Printer, FileText, CheckCircle, AlertCircle, User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Transaction {
  id: number;
  invoice_number: string;
  date: string;
  recipient_name: string;
  transaction_type: "Credit" | "Debit";
  amount: string;
  opening_balance: string;
  closing_balance: string;
  payment_handler: string;
  remarks?: string;
  created_at?: string;
}

export default function AccountLedgerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Data lists
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Credit" | "Debit">("All");

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer Modal: null | 'create_expense'
  const [panelMode, setPanelMode] = useState<null | "create_expense">(null);

  // Form Fields - Expense creation
  const [recipientName, setRecipientName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/ledger/");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.warn("Backend offline. Loaded visual demonstration data for accounts ledger.", err);
      showToast("Backend offline. Loaded visual demonstration data.", "warning");
      setTransactions([
        {
          id: 1,
          invoice_number: "MUFI-TXN-00001",
          date: "2026-06-01",
          recipient_name: "Bruce Wayne",
          transaction_type: "Credit",
          amount: "1500.00",
          opening_balance: "0.00",
          closing_balance: "1500.00",
          payment_handler: "Clark Kent",
          remarks: "Membership signup (Cash)"
        },
        {
          id: 2,
          invoice_number: "MUFI-TXN-00002",
          date: "2026-06-02",
          recipient_name: "Vengerberg Security Services",
          transaction_type: "Debit",
          amount: "400.00",
          opening_balance: "1500.00",
          closing_balance: "1100.00",
          payment_handler: "Diana Prince",
          remarks: "Monthly lock repairs (Gpay)"
        },
        {
          id: 3,
          invoice_number: "MUFI-TXN-00003",
          date: "2026-06-03",
          recipient_name: "Selina Kyle",
          transaction_type: "Credit",
          amount: "1200.00",
          opening_balance: "1100.00",
          closing_balance: "2300.00",
          payment_handler: "Clark Kent",
          remarks: "Dues payment clearance (Card)"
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
        fetchTransactions();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Accounts Management"]?.includes("View") || perms["Accounts Management/Account Ledger"]?.includes("View")) {
          setAuthorized(true);
          fetchTransactions();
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

  const handleOpenCreateExpense = () => {
    setRecipientName("");
    setExpenseAmount("");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setRemarks("");
    setPanelMode("create_expense");
  };

  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const handlerName = currentUser ? currentUser.name : "Admin";

    const payload = {
      date: expenseDate,
      recipient_name: recipientName,
      transaction_type: "Debit",
      amount: expenseAmount,
      payment_handler: handlerName,
      remarks: remarks || "Manual Expense Entry"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/ledger/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Expenditure transaction logged successfully.", "success");
        fetchTransactions();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to submit expenditure.", "error");
      }
    } catch (err) {
      console.error(err);
      // Fallback
      const lastBal = transactions.length > 0 ? parseFloat(transactions[0].closing_balance) : 0.00;
      const amountFloat = parseFloat(expenseAmount) || 0.0;
      const closingVal = lastBal - amountFloat;

      const dummy: Transaction = {
        id: Date.now(),
        invoice_number: `MUFI-TXN-${transactions.length + 10001}`,
        date: expenseDate,
        recipient_name: recipientName,
        transaction_type: "Debit",
        amount: expenseAmount,
        opening_balance: lastBal.toFixed(2),
        closing_balance: closingVal.toFixed(2),
        payment_handler: handlerName,
        remarks: remarks || "Offline Expense Entry"
      };

      setTransactions([dummy, ...transactions]);
      showToast("Offline: Logged expenditure locally.", "success");
      setPanelMode(null);
    }
  };

  // Printing utilities
  const handlePrintTransaction = (txn: Transaction) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    const isCredit = txn.transaction_type === "Credit";
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${txn.invoice_number}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 40px; color: #374151; position: relative; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111827; padding-bottom: 20px; margin-bottom: 30px; }
            .logo-container { display: flex; align-items: center; gap: 12px; }
            .logo-img { width: 50px; height: 50px; object-fit: contain; }
            .logo-text { font-size: 28px; font-weight: 900; color: #111827; letter-spacing: 0.1em; line-height: 1; }
            .logo-sub { font-size: 11px; font-weight: 800; color: #6b7280; letter-spacing: 0.25em; margin-top: 4px; }
            .invoice-title { text-align: right; font-size: 18px; font-weight: 800; color: #111827; }
            .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.05; width: 400px; height: 400px; background-image: url('${window.location.origin}/Logo.png'); background-repeat: no-repeat; background-position: center; background-size: contain; z-index: -1; pointer-events: none; }
            .details { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .details h3 { font-size: 11px; font-weight: 800; color: #4b5563; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; }
            .details p { font-size: 14px; font-weight: 600; margin: 0; line-height: 1.5; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            .table th { border-bottom: 1px solid #e5e7eb; padding: 12px 8px; text-align: left; font-size: 10px; font-weight: 800; color: #374151; text-transform: uppercase; letter-spacing: 0.1em; }
            .table td { padding: 16px 8px; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
            .totals { width: 50%; margin-left: auto; border-top: 2px solid #e5e7eb; padding-top: 20px; }
            .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; color: #4b5563; font-weight: 600; }
            .total-row.grand-total { border-bottom: none; font-size: 18px; font-weight: 800; color: #ef4444; padding-top: 8px; }
            .footer { margin-top: 60px; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center; font-size: 10px; color: #9ca3af; letter-spacing: 0.1em; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="watermark"></div>
          <div class="header">
            <div class="logo-container">
              <img src="${window.location.origin}/Logo.png" class="logo-img" alt="Logo" />
              <div>
                <div class="logo-text">MASTER MIND</div>
                <div class="logo-sub">FITNESS STUDIO</div>
              </div>
            </div>
            <div class="invoice-title">
              RECEIPT / INVOICE<br/>
              <span style="font-size: 14px; color: #4b5563; font-weight: normal;">#${txn.invoice_number}</span>
            </div>
          </div>
          
          <div class="details">
            <div>
              <h3>Billed To (Recipient / Payee)</h3>
              <p style="font-size: 16px; color: #111827;">${txn.recipient_name}</p>
              <p style="font-weight: normal; color: #6b7280; margin-top: 5px;">Transaction Date: ${txn.date}</p>
            </div>
            <div style="text-align: right;">
              <h3>Payment Metadata</h3>
              <p>Status: <span style="color: ${isCredit ? '#10b981' : '#ef4444'}; font-weight: bold;">${txn.transaction_type.toUpperCase()}</span></p>
              <p style="font-weight: normal; color: #6b7280; margin-top: 5px;">Payment Handler: ${txn.payment_handler}</p>
            </div>
          </div>
          
          <table class="table">
            <thead>
              <tr>
                <th>Item / Description</th>
                <th style="text-align: right;">Total Amount</th>
                <th style="text-align: right;">Paid Amount</th>
                <th style="text-align: right;">Outstanding Dues</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>${txn.remarks || (isCredit ? 'Membership Registration/Dues Payment' : 'Office Expenditure Outflow')}</strong>
                  <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">Opening Balance: ₹${txn.opening_balance} | Closing Balance: ₹${txn.closing_balance}</div>
                </td>
                <td style="text-align: right; font-weight: 600;">₹${txn.amount}</td>
                <td style="text-align: right; font-weight: 600; color: #10b981;">₹${txn.amount}</td>
                <td style="text-align: right; font-weight: 600; color: #9ca3af;">₹0.00</td>
              </tr>
            </tbody>
          </table>
          
          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>₹${txn.amount}</span>
            </div>
            <div class="total-row">
              <span>Paid Amount:</span>
              <span style="color: #10b981; font-weight: bold;">₹${txn.amount}</span>
            </div>
            <div class="total-row grand-total">
              <span>Net Outstanding:</span>
              <span>₹0.00</span>
            </div>
          </div>
          
          <div class="footer">
            Thank you for training with MASTER MIND Fitness Studio // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a>
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintCommonLedger = (txns: Transaction[]) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    let rowsHtml = "";
    let totalCredit = 0;
    let totalDebit = 0;
    // Payment method split for credits
    const pmSplit: Record<string, number> = { Cash: 0, Card: 0, "Credit Card": 0, GPay: 0, Other: 0 };
    
    txns.forEach((t, i) => {
      const isCredit = t.transaction_type === "Credit";
      const amtVal = parseFloat(t.amount) || 0.0;
      if (isCredit) {
        totalCredit += amtVal;
        // Detect payment method from remarks
        const rem = (t.remarks || "").toLowerCase();
        if (rem.includes("gpay") || rem.includes("upi") || rem.includes("phonepe") || rem.includes("paytm")) pmSplit["GPay"] += amtVal;
        else if (rem.includes("credit card") || rem.includes("creditcard")) pmSplit["Credit Card"] += amtVal;
        else if (rem.includes("card") || rem.includes("debit")) pmSplit["Card"] += amtVal;
        else if (rem.includes("cash")) pmSplit["Cash"] += amtVal;
        else pmSplit["Other"] += amtVal;
      } else totalDebit += amtVal;
      
      rowsHtml += `
        <tr style="background: ${i % 2 === 0 ? '#ffffff' : '#f9fafb'}">
          <td>${i + 1}</td>
          <td>${t.date}</td>
          <td>${t.invoice_number}</td>
          <td>${t.recipient_name}</td>
          <td style="color: ${isCredit ? '#10b981' : '#ef4444'}; font-weight: bold;">${isCredit ? 'INCOME' : 'EXPENSE'}</td>
          <td>₹${t.opening_balance}</td>
          <td style="color: #10b981;">${isCredit ? '₹' + t.amount : '-'}</td>
          <td style="color: #ef4444;">${!isCredit ? '₹' + t.amount : '-'}</td>
          <td>₹${t.closing_balance}</td>
          <td>${t.payment_handler}</td>
          <td style="color: #6b7280; font-size: 10px;">${t.remarks || '—'}</td>
        </tr>
      `;
    });

    const currentBalance = txns.length > 0 ? parseFloat(txns[txns.length - 1].closing_balance) || 0.0 : 0.0;
    const dateRangeLabel = (fromDate || toDate)
      ? `Period: ${fromDate ? fromDate : 'Beginning'} to ${toDate ? toDate : 'Today'}`
      : `All Transactions (as of ${new Date().toLocaleDateString('en-IN')})`;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Accounts Ledger Report</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; padding: 30px; margin: 0; }
            .logo-text { font-size: 24px; font-weight: 900; letter-spacing: 0.15em; color: #ef4444; margin: 0; }
            .logo-sub { font-size: 9px; color: #6b7280; letter-spacing: 0.25em; text-transform: uppercase; margin-top: 3px; font-weight: bold; }
            .report-title { font-size: 18px; font-weight: bold; color: #111827; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 11px; }
            .table th { background-color: #1f2937; color: #fff; text-align: left; padding: 10px 8px; font-weight: bold; text-transform: uppercase; }
            .table td { padding: 9px 8px; border-bottom: 1px solid #e5e7eb; color: #4b5563; }
            .footer { margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 15px; text-align: center; font-size: 9px; color: #9ca3af; letter-spacing: 0.1em; text-transform: uppercase; }
            .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
            .summary-box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background: #f9fafb; }
            .summary-box h4 { font-size: 10px; color: #9ca3af; text-transform: uppercase; margin: 0 0 6px 0; letter-spacing: 0.1em; }
            .summary-box p { font-size: 16px; font-weight: 900; margin: 0; font-family: monospace; }
            .split-row { display: flex; justify-content: space-between; font-size: 11px; padding: 4px 0; border-bottom: 1px dashed #e5e7eb; }
            .split-row:last-child { border-bottom: none; }
          </style>
        </head>
        <body>
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px solid #ef4444; padding-bottom: 20px;">
            <img src="${window.location.origin}/Logo.png" alt="Fitness Studio Logo" onerror="this.style.display='none'" style="width: 64px; height: 64px; margin: 0 auto 10px; display: block; object-fit: contain;" />
            <div style="font-size: 32px; font-weight: 900; letter-spacing: 0.2em; color: #ef4444; text-transform: uppercase;">FITNESS STUDIO</div>
            <div style="font-size: 11px; color: #6b7280; letter-spacing: 0.3em; text-transform: uppercase; margin-top: 4px; font-weight: bold;">MASTER MIND STUDIO — ACCOUNTS LEDGER STATEMENT</div>
            <div style="font-size: 11px; color: #9ca3af; margin-top: 8px; font-weight: bold;">${dateRangeLabel}</div>
            <div style="font-size: 10px; color: #d1d5db; margin-top: 3px;">Generated on: ${new Date().toLocaleString('en-IN')}</div>
          </div>
          
          <table class="table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Date</th>
                <th>Txn No</th>
                <th>Recipient / Payee</th>
                <th>Type</th>
                <th>Opening Bal</th>
                <th>Income (+)</th>
                <th>Expense (-)</th>
                <th>Closing Bal</th>
                <th>Handler</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          
          <div class="summary-grid">
            <div class="summary-box">
              <h4>Total Transactions</h4>
              <p style="color: #111827;">${txns.length}</p>
            </div>
            <div class="summary-box">
              <h4>Net Balance</h4>
              <p style="color: #2563eb;">₹${(totalCredit - totalDebit).toFixed(2)}</p>
            </div>
            <div class="summary-box">
              <h4>Total Income (Credit)</h4>
              <p style="color: #10b981;">₹${totalCredit.toFixed(2)}</p>
              <div style="margin-top: 8px;">
                ${Object.entries(pmSplit).filter(([,v]) => v > 0).map(([k,v]) => `<div class="split-row"><span style="color:#6b7280;font-weight:bold;">${k}</span><span style="color:#10b981;font-weight:bold;font-family:monospace;">₹${v.toFixed(2)}</span></div>`).join('')}
              </div>
            </div>
            <div class="summary-box">
              <h4>Total Expense (Debit)</h4>
              <p style="color: #ef4444;">₹${totalDebit.toFixed(2)}</p>
            </div>
          </div>
          
          <div class="footer">
            END OF STATEMENT // FITNESS STUDIO — DEVELOPED BY WAYNETECH INDIA
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Filter and Search algorithms
  const filteredLedger = transactions.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = 
      item.recipient_name.toLowerCase().includes(q) ||
      item.invoice_number.toLowerCase().includes(q) ||
      (item.remarks && item.remarks.toLowerCase().includes(q));

    let matchesType = true;
    if (typeFilter === "Credit") matchesType = item.transaction_type === "Credit";
    if (typeFilter === "Debit") matchesType = item.transaction_type === "Debit";

    let matchesFromDate = true;
    if (fromDate) {
      matchesFromDate = new Date(item.date) >= new Date(fromDate);
    }

    let matchesToDate = true;
    if (toDate) {
      matchesToDate = new Date(item.date) <= new Date(toDate);
    }

    return matchesQuery && matchesType && matchesFromDate && matchesToDate;
  });

  // Dynamic calculations
  let totalCredit = 0;
  let totalDebit = 0;
  const uiPmSplit: Record<string, number> = { Cash: 0, Card: 0, "Credit Card": 0, GPay: 0, Other: 0 };

  filteredLedger.forEach((item) => {
    const amt = parseFloat(item.amount) || 0.0;
    if (item.transaction_type === "Credit") {
      totalCredit += amt;
      const rem = (item.remarks || "").toLowerCase();
      if (rem.includes("gpay") || rem.includes("upi") || rem.includes("phonepe") || rem.includes("paytm")) uiPmSplit["GPay"] += amt;
      else if (rem.includes("credit card") || rem.includes("creditcard")) uiPmSplit["Credit Card"] += amt;
      else if (rem.includes("card") || rem.includes("debit")) uiPmSplit["Card"] += amt;
      else if (rem.includes("cash")) uiPmSplit["Cash"] += amt;
      else uiPmSplit["Other"] += amt;
    } else {
      totalDebit += amt;
    }
  });

  if (loading) {
    return <GymLoader message="SYNCING ACCOUNT LEDGER" />;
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
        
        {/* Upper Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND OFFICE ACCOUNTS DIVISION
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              ACCOUNT LEDGER
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handlePrintCommonLedger(filteredLedger)}
              className="flex items-center justify-center gap-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900 text-zinc-300 font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>COMMON PRINT</span>
            </button>
            <button
              onClick={handleOpenCreateExpense}
              className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>ADD EXPENDITURE</span>
            </button>
          </div>
        </div>

        {/* Filter controls panel */}
        <div className="w-full bg-zinc-900/30 border border-zinc-900/60 rounded-xl p-5 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          
          {/* Text Search */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">SEARCH TRANSACTIONS</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipient, receipt..."
                className="w-full bg-zinc-950/80 border border-zinc-950 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-2.5 pl-9 pr-3 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
              />
            </div>
          </div>

          {/* From Date */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">FROM DATE</label>
            <div className="relative">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full bg-zinc-950/80 border border-zinc-950 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-2.5 px-3 text-xs text-zinc-300 outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* To Date */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">TO DATE</label>
            <div className="relative">
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full bg-zinc-950/80 border border-zinc-950 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-2.5 px-3 text-xs text-zinc-300 outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Dropdown Type filter */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">TRANSACTION TYPE</label>
            <select
              value={typeFilter}
              onChange={(e: any) => setTypeFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-950 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-2.5 px-3 text-xs text-zinc-300 outline-none cursor-pointer font-bold"
            >
              <option value="All">ALL FLOW TYPES</option>
              <option value="Credit">CREDIT ONLY (+)</option>
              <option value="Debit">DEBIT ONLY (-)</option>
            </select>
          </div>

        </div>

        {/* Ledger Table */}
        <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <table className="w-full border-collapse text-left min-w-[1100px] text-xs">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                <th className="py-4 px-6">S.NO</th>
                <th className="py-4 px-6">DATE</th>
                <th className="py-4 px-6">RECIPIENT NAME</th>
                <th className="py-4 px-6">INCOME / EXPENSE</th>
                <th className="py-4 px-6 text-right">OPENING BAL</th>
                <th className="py-4 px-6 text-right">INCOME (+)</th>
                <th className="py-4 px-6 text-right">EXPENSE (-)</th>
                <th className="py-4 px-6 text-right">CLOSING BAL</th>
                <th className="py-4 px-6">HANDLER</th>
                <th className="py-4 px-6">REMARKS</th>
                <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-zinc-400 uppercase tracking-widest font-medium text-[10px]">
                    No recorded transactions found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredLedger.map((item, idx) => {
                  const isCredit = item.transaction_type === "Credit";
                  return (
                    <tr key={item.id} className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200">
                      <td className="py-4.5 px-6 font-mono text-zinc-500">{idx + 1}</td>
                      <td className="py-4.5 px-6 font-mono text-zinc-400">{item.date}</td>
                      <td className="py-4.5 px-6 font-bold text-zinc-200 uppercase">
                        <span>{item.recipient_name}</span>
                        <span className="block font-mono text-[8px] text-zinc-400 mt-0.5">#{item.invoice_number}</span>
                      </td>
                      <td className="py-4.5 px-6">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold tracking-widest uppercase ${
                          isCredit
                            ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400"
                            : "bg-red-950/40 border border-red-800/40 text-red-400"
                        }`}>
                          {isCredit ? 'INCOME' : 'EXPENSE'}
                        </span>
                      </td>
                      <td className="py-4.5 px-6 font-mono text-right text-zinc-400">₹{parseFloat(item.opening_balance).toFixed(2)}</td>
                      <td className="py-4.5 px-6 font-mono text-right text-emerald-400 font-bold">
                        {isCredit ? `₹${parseFloat(item.amount).toFixed(2)}` : "-"}
                      </td>
                      <td className="py-4.5 px-6 font-mono text-right text-red-400 font-bold">
                        {!isCredit ? `₹${parseFloat(item.amount).toFixed(2)}` : "-"}
                      </td>
                      <td className="py-4.5 px-6 font-mono text-right text-zinc-200 font-black">₹{parseFloat(item.closing_balance).toFixed(2)}</td>
                      <td className="py-4.5 px-6 font-semibold uppercase text-zinc-400">{item.payment_handler}</td>
                      <td className="py-4.5 px-6 max-w-[200px] truncate text-zinc-400 uppercase font-medium">{item.remarks || "—"}</td>
                      <td className="py-4.5 px-6 text-right pr-6">
                        <button
                          onClick={() => handlePrintTransaction(item)}
                          className="px-2.5 py-1.5 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                          title="PRINT RECEIPT / INVOICE"
                        >
                          <Printer className="w-3 h-3" />
                          <span>PRINT</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {filteredLedger.length > 0 && (
              <tfoot>
                <tr className="bg-zinc-950/80 border-t border-zinc-900/80 font-bold text-zinc-200 uppercase tracking-widest text-[9px]">
                  <td colSpan={5} className="py-5 px-6 text-right pr-8">Filtered Totals:</td>
                  <td className="py-5 px-6 text-right text-emerald-400 text-xs font-black">
                    ₹{totalCredit.toFixed(2)}
                    {Object.entries(uiPmSplit).filter(([,v]) => v > 0).map(([k,v]) => (
                      <div key={k} className="text-[9px] text-emerald-400/80 font-semibold mt-1 flex justify-between">
                        <span className="text-zinc-500">{k}</span>
                        <span>₹{v.toFixed(2)}</span>
                      </div>
                    ))}
                  </td>
                  <td className="py-5 px-6 text-right text-red-400 text-xs font-black align-top">₹{totalDebit.toFixed(2)}</td>
                  <td colSpan={4}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

      </main>

      {/* Dynamic Slide Drawer for Expenditure Creation */}
      <AnimatePresence>
        {panelMode === "create_expense" && (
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
                  <span className="text-[8px] text-[#38bdf8] tracking-[0.25em] font-bold block uppercase mb-1">
                    EXPENDITURE LOGGING
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase font-sans">
                    ADD EXPENSE ENTRY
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
                <form onSubmit={handleSubmitExpense} className="space-y-4">
                  
                  {/* Recipient Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">RECIPIENT NAME</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Electric Board, Supplier Name"
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none uppercase font-semibold"
                    />
                  </div>

                  {/* Expense Amount */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EXPENSE AMOUNT (₹)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0.01"
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-mono font-bold"
                    />
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">EXPENSE DATE</label>
                    <input
                      type="date"
                      required
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none font-semibold cursor-pointer"
                    />
                  </div>

                  {/* Remarks */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5">REMARKS / EXPLANATION</label>
                    <textarea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Purchase items details, bill number..."
                      rows={4}
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none resize-none font-semibold uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                  >
                    LOG DEBIT TRANSACTION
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

      <footer className="border-t border-zinc-900 bg-zinc-950 text-center py-6 text-[9px] text-zinc-400 tracking-[0.2em] uppercase mt-12 select-none">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
