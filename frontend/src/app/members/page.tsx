"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Plus, Search, Edit2, Eye, Trash2, X, Dumbbell,
  Calendar, Phone, Mail, MapPin, User, Activity, Flame,
  Award, TrendingUp, Sparkles, PlusCircle, Percent, Tag,
  ChevronLeft, ChevronRight, Scale, Info, CreditCard
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Member {
  id: number;
  member_code: string;
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  mobile_number: string;
  email: string;
  address: string;
  occupation: string;
  emergency_contact: string;
  joining_date: string;
  status: string;
  height?: string;
  weight?: string;
  fitness_goal?: string;
  expected_package?: string;
  profile_picture?: string;
  created_at: string;
}

const ActionDropdown = ({ 
  m, 
  handleOpenEdit, 
  handleOpenAssign, 
  handleCancelMembership, 
  handleDelete, 
  setSelectedMember, 
  setPanelMode, 
  memberships, 
  ptAssignments,
  isOpen,
  onToggle
}: any) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, upward: false });

  const updatePosition = () => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const spaceBelow = windowHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      const menuHeight = 220; // Estimated height of the menu
      const upward = spaceBelow < menuHeight && spaceAbove > spaceBelow;
      
      setPosition({
        top: upward ? rect.top : rect.bottom,
        left: rect.right,
        upward
      });
    }
  };

  useEffect(() => {
    updatePosition();
    if (isOpen) {
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(e.target as Node) && 
        buttonRef.current && 
        !buttonRef.current.contains(e.target as Node)
      ) {
        if (isOpen) onToggle();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onToggle]);

  return (
    <>
      <button 
        ref={buttonRef} 
        onClick={(e) => { e.stopPropagation(); onToggle(); }} 
        className={`flex items-center justify-center w-8 h-8 rounded transition-all ${isOpen ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-400'}`}
      >
        <ChevronRight className="w-4 h-4 rotate-90" />
      </button>
      
      {isOpen && typeof window !== 'undefined' && createPortal(
        <div 
          ref={menuRef} 
          className="fixed w-52 bg-zinc-950 border border-zinc-800 rounded-lg shadow-2xl z-[9999] flex flex-col overflow-hidden" 
          style={{ 
            top: position.upward ? 'auto' : position.top + 4, 
            bottom: position.upward ? window.innerHeight - position.top + 4 : 'auto',
            left: position.left - 208, 
          }}
        >
          <button onClick={() => { window.print(); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-zinc-300 hover:bg-zinc-900 hover:text-white uppercase font-bold tracking-widest border-b border-zinc-900 flex items-center gap-2">
            <Eye className="w-3.5 h-3.5" /> View / Print
          </button>
          <button onClick={() => { handleOpenEdit(m); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-zinc-300 hover:bg-zinc-900 hover:text-white uppercase font-bold tracking-widest border-b border-zinc-900 flex items-center gap-2">
            <Edit2 className="w-3.5 h-3.5" /> Edit Profile
          </button>
          {!memberships.some((ms: any) => ms.member === m.id && ms.status !== "Cancelled") ? (
            <button onClick={() => { handleOpenAssign(m); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-[#38bdf8] hover:bg-[#38bdf8]/10 uppercase font-bold tracking-widest border-b border-zinc-900 flex items-center gap-2">
              <Award className="w-3.5 h-3.5" /> Assign Package
            </button>
          ) : (
            <button onClick={() => { handleCancelMembership(m.id); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-[#38bdf8] hover:bg-[#38bdf8]/10 uppercase font-bold tracking-widest border-b border-zinc-900 flex items-center gap-2">
              <X className="w-3.5 h-3.5" /> Cancel Package
            </button>
          )}
          {!ptAssignments.some((pta: any) => pta.member === m.id && pta.status !== "Cancelled" && pta.status !== "Expired") ? (
            <button onClick={() => { setSelectedMember(m); setPanelMode("assign_pt"); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-emerald-400 hover:bg-emerald-500/10 uppercase font-bold tracking-widest border-b border-zinc-900 flex items-center gap-2">
              <Dumbbell className="w-3.5 h-3.5" /> Assign PT
            </button>
          ) : (
            <div className="text-left px-4 py-2.5 text-[9px] text-zinc-400 uppercase font-bold tracking-widest border-b border-zinc-900 bg-zinc-950/50 flex items-center gap-2 cursor-not-allowed">
              <Dumbbell className="w-3 h-3" /> PT Assigned
            </div>
          )}
          <button onClick={() => { handleDelete(m.id); onToggle(); }} className="text-left px-4 py-2.5 text-[10px] text-zinc-500 hover:text-[#38bdf8] hover:bg-[#38bdf8]/10 uppercase font-bold tracking-widest flex items-center gap-2">
            <Trash2 className="w-3.5 h-3.5" /> Purge Member
          </button>
        </div>,
        document.body
      )}
    </>
  );
};

export default function MembersPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [memberships, setMemberships] = useState<any[]>([]);
  const [ptAssignments, setPtAssignments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding panel modes: null | 'create' | 'edit' | 'view' | 'assign' | 'assign_pt'
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view" | "assign" | "assign_pt">(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  // Form Fields - Member Creation / Edits
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [occupation, setOccupation] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [status, setStatus] = useState("Active");

  // Form Fields - New Fitness Related Details
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("Muscle Gain");

  // Assignment Drawer Options List States
  const [packages, setPackages] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);

  // Form Fields - Package Custom / Assignment
  const [assignmentType, setAssignmentType] = useState<"preset" | "custom">("preset");
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [customMonths, setCustomMonths] = useState(1);
  const [customPrice, setCustomPrice] = useState("");
  const [admissionFees, setAdmissionFees] = useState("0.00");
  const [selectedPromoId, setSelectedPromoId] = useState("");
  const [assignStartDate, setAssignStartDate] = useState("");
  const [assignAutoRenew, setAssignAutoRenew] = useState(false);

  // New features: dues list, profile upload, and payment inputs
  const [dues, setDues] = useState<any[]>([]);
  const [profilePicture, setProfilePicture] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [collectedAmount, setCollectedAmount] = useState("");
  const [assignTrainerId, setAssignTrainerId] = useState("");
  const [trainers, setTrainers] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // PT Assignment Fields
  const [ptTrainerId, setPtTrainerId] = useState("");
  const [ptStartDate, setPtStartDate] = useState("");
  const [ptEndDate, setPtEndDate] = useState("");
  const [ptAmountTotal, setPtAmountTotal] = useState("");
  const [ptCollectedAmount, setPtCollectedAmount] = useState("");
  const [ptPaymentMethod, setPtPaymentMethod] = useState("Cash");

  // Fetch Members List
  const fetchMembers = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/members/");
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
      const mshipRes = await fetch("http://127.0.0.1:8000/api/memberships/");
      if (mshipRes.ok) {
        const mshipData = await mshipRes.json();
        setMemberships(mshipData);
      }
      const duesRes = await fetch("http://127.0.0.1:8000/api/dues/");
      if (duesRes.ok) {
        const duesData = await duesRes.json();
        setDues(duesData);
      }
      const ptRes = await fetch("http://127.0.0.1:8000/api/personal-training-assignments/");
      if (ptRes.ok) {
        const ptData = await ptRes.json();
        setPtAssignments(ptData);
      }
    } catch (err) {
      console.error("Error fetching members:", err);
      showToast("Backend offline. Loading local demo members data.", "warning");
      // Populate demo metrics if backend is offline for direct offline presentation
      setMembers([
        {
          id: 1,
          member_code: "MUFI-MEM-0001",
          first_name: "Bruce",
          last_name: "Wayne",
          gender: "Male",
          date_of_birth: "1985-04-17",
          mobile_number: "+91 98765 43210",
          email: "bruce@waynecorp.com",
          address: "Wayne Manor, Gotham City",
          occupation: "CEO / Vigilante",
          emergency_contact: "Alfred Pennyworth (+91 98765 43200)",
          joining_date: "2026-01-10",
          status: "Active",
          height: "188",
          weight: "95",
          fitness_goal: "Strength Training",
          created_at: ""
        },
        {
          id: 2,
          member_code: "MUFI-MEM-0002",
          first_name: "Diana",
          last_name: "Prince",
          gender: "Female",
          date_of_birth: "1990-09-22",
          mobile_number: "+91 98765 43211",
          email: "diana@themyscira.gov",
          address: "Louvre Museum, Paris",
          occupation: "Curator",
          emergency_contact: "Steve Trevor (+91 98765 43201)",
          joining_date: "2026-03-15",
          status: "Active",
          height: "178",
          weight: "68",
          fitness_goal: "Muscle Lean Tone",
          created_at: ""
        }
      ]);
      setMemberships([
        { id: 1, member: 1, status: "Active" },
        { id: 2, member: 2, status: "Active" }
      ]);
      setDues([
        { id: 1, membership: 1, amount_due: "350.00", amount_paid: "350.00", status: "Paid" },
        { id: 2, membership: 2, amount_due: "120.00", amount_paid: "0.00", status: "Pending" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Assignment Option Records
  const fetchAssignmentOptions = async () => {
    try {
      const pRes = await fetch("http://127.0.0.1:8000/api/packages/");
      if (pRes.ok) {
        const pData = await pRes.json();
        setPackages(pData);
        if (pData.length > 0) setSelectedPackageId(pData[0].id.toString());
      }

      const oRes = await fetch("http://127.0.0.1:8000/api/offers/");
      if (oRes.ok) setOffers(await oRes.json());

      const prRes = await fetch("http://127.0.0.1:8000/api/promocodes/");
      if (prRes.ok) setPromos(await prRes.json());

      const trRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      if (trRes.ok) setTrainers(await trRes.json());
    } catch (e) {
      console.warn("Assignment options fetch offline. Loading presets.", e);
      setPackages([
        { id: 1, package_name: "VIP Gold Strength Suite", duration_months: 3, price: "350.00", status: "Active" },
        { id: 2, package_name: "Platinum Cardio Core", duration_months: 1, price: "120.00", status: "Active" },
        { id: 3, package_name: "Annual Muscle Legend Pack", duration_months: 12, price: "1200.00", status: "Active" }
      ]);
      setSelectedPackageId("1");
      setOffers([
        { id: 1, offer_name: "Summer Shred Kickoff", discount_percentage: "15.00", status: "Active" }
      ]);
      setPromos([
        { id: 1, code: "WELCOME10", discount_amount: "10.00", status: "Active" },
        { id: 2, code: "MUFIFORTY", discount_amount: "40.00", status: "Active" }
      ]);
      setTrainers([
        { id: 1, first_name: "Chris", last_name: "Bumstead", status: "Active" },
        { id: 2, first_name: "Arnold", last_name: "Schwarzenegger", status: "Active" },
        { id: 3, first_name: "Individual", last_name: "Trainer", status: "Active" },
        { id: 4, first_name: "ALL", last_name: "TRAINER", status: "Active" }
      ]);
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
      // Master Admin absolute override
      if (userObj?.username === "admin" || userObj?.role === "Master Admin") {
        setAuthorized(true);
        fetchMembers();
        fetchAssignmentOptions();
      } else {
        // Decode JWT token permissions dynamically
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};

        if (perms["Member Management/Members"]?.includes("View") || perms["Member Management"]?.includes("View")) {
          setAuthorized(true);
          fetchMembers();
          fetchAssignmentOptions();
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

  const handlePrintMembershipInvoice = (mship: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    // Find the associated due details
    const matchingDue = dues.find(d => d.membership === mship.id);
    const basePrice = parseFloat(mship.price || "0.00");
    const admissionFees = parseFloat(mship.admission_fees || "0.00");
    const discountAmount = parseFloat(mship.discount_amount || "0.00");
    const totalDue = matchingDue ? parseFloat(matchingDue.amount_due) : (basePrice + admissionFees - discountAmount);
    const amountPaid = matchingDue ? parseFloat(matchingDue.amount_paid) : totalDue;
    const outstanding = Math.max(0, totalDue - amountPaid);
    const paymentMethod = matchingDue?.payment_method || "Cash";

    // Find trainer name
    const trainerName = mship.assigned_trainer_name || "None";

    printWindow.document.write(`
      <html>
        <head>
          <title>Membership Invoice - ${mship.member_code || 'MUFI'}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; padding: 40px; margin: 0; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #ef4444; padding-bottom: 20px; margin-bottom: 30px; }
            .logo-text { font-size: 28px; font-weight: 900; letter-spacing: 0.15em; color: #ef4444; margin: 0; }
            .logo-sub { font-size: 10px; color: #6b7280; letter-spacing: 0.3em; text-transform: uppercase; margin-top: 4px; font-weight: bold; }
            .invoice-title { font-size: 20px; font-weight: bold; color: #111827; text-align: right; }
            .details { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .details h3 { font-size: 12px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; }
            .details p { font-size: 14px; font-weight: 600; margin: 0; line-height: 1.5; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            .table th { background-color: #f3f4f6; text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: bold; color: #374151; border-bottom: 1px solid #e5e7eb; }
            .table td { padding: 16px 12px; font-size: 13px; border-bottom: 1px solid #e5e7eb; color: #4b5563; }
            .totals { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
            .total-row { display: flex; justify-content: space-between; width: 300px; font-size: 14px; border-bottom: 1px dashed #e5e7eb; padding-bottom: 8px; }
            .total-row.grand-total { border-bottom: none; font-size: 18px; font-weight: 800; color: #ef4444; padding-top: 8px; }
            .footer { margin-top: 60px; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center; font-size: 10px; color: #9ca3af; letter-spacing: 0.1em; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo-text">MASTER MIND</div>
              <div class="logo-sub">FITNESS STUDIO</div>
            </div>
            <div class="invoice-title">
              MEMBERSHIP INVOICE / RECEIPT<br/>
              <span style="font-size: 14px; color: #4b5563; font-weight: normal;">#MUFI-INV-${mship.id}</span>
            </div>
          </div>
          
          <div class="details">
            <div>
              <h3>Billed To (Member Details)</h3>
              <p style="font-size: 16px; color: #111827; text-transform: uppercase;">${mship.member_name || "Athlete"}</p>
              <p style="font-weight: normal; color: #6b7280; margin-top: 5px;">Member Code: ${mship.member_code || ""}</p>
              <p style="font-weight: normal; color: #6b7280;">Contract Period: ${mship.start_date} to ${mship.end_date}</p>
            </div>
            <div style="text-align: right;">
              <h3>Membership Metadata</h3>
              <p>Status: <span style="color: #10b981; font-weight: bold; text-transform: uppercase;">${mship.status}</span></p>
              <p style="font-weight: normal; color: #6b7280; margin-top: 5px;">Assigned Trainer: ${trainerName}</p>
              <p style="font-weight: normal; color: #6b7280;">Payment Mode: ${paymentMethod}</p>
            </div>
          </div>
          
          <table class="table">
            <thead>
              <tr>
                <th>Membership Description</th>
                <th style="text-align: right;">Duration</th>
                <th style="text-align: right;">Rate Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>${mship.package_name || "Custom Gym Package"}</strong>
                  <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">Assigned on start date: ${mship.start_date}</div>
                </td>
                <td style="text-align: right;">
                  ${mship.custom_duration_months ? mship.custom_duration_months + ' Month(s)' : "Standard"}
                </td>
                <td style="text-align: right; font-weight: 600;">₹${basePrice.toFixed(2)}</td>
              </tr>
              ${admissionFees > 0 ? `
              <tr>
                <td>Admission Entrance Fee</td>
                <td style="text-align: right;">—</td>
                <td style="text-align: right; font-weight: 600;">+₹${admissionFees.toFixed(2)}</td>
              </tr>
              ` : ''}
              ${discountAmount > 0 ? `
              <tr>
                <td>Applied Campaigns / Coupon Discount</td>
                <td style="text-align: right;">—</td>
                <td style="text-align: right; font-weight: 600; color: #ef4444;">-₹${discountAmount.toFixed(2)}</td>
              </tr>
              ` : ''}
            </tbody>
          </table>
          
          <div class="totals">
            <div class="total-row">
              <span>Total Dues:</span>
              <span>₹${totalDue.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Paid Amount:</span>
              <span style="color: #10b981; font-weight: bold;">₹${amountPaid.toFixed(2)}</span>
            </div>
            <div class="total-row grand-total">
              <span>Net Outstanding:</span>
              <span>₹${outstanding.toFixed(2)}</span>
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

  const handleOpenCreate = () => {
    setSelectedMember(null);
    setFirstName("");
    setLastName("");
    setGender("Male");
    setDob("");
    setMobile("");
    setEmail("");
    setAddress("");
    setOccupation("");
    setEmergencyContact("");
    setJoiningDate(new Date().toISOString().split('T')[0]);
    setStatus("Active");
    setHeight("");
    setWeight("");
    setFitnessGoal("Muscle Gain");
    setProfilePicture("");
    setPanelMode("create");
  };

  const handleOpenEdit = (member: Member) => {
    setSelectedMember(member);
    setFirstName(member.first_name);
    setLastName(member.last_name);
    setGender(member.gender);
    setDob(member.date_of_birth);
    setMobile(member.mobile_number);
    setEmail(member.email);
    setAddress(member.address);
    setOccupation(member.occupation || "");
    setEmergencyContact(member.emergency_contact);
    setJoiningDate(member.joining_date);
    setStatus(member.status);
    setHeight(member.height || "");
    setWeight(member.weight || "");
    setFitnessGoal(member.fitness_goal || "Muscle Gain");
    setProfilePicture(member.profile_picture || "");
    setPanelMode("edit");
  };

  const handleOpenView = (member: Member) => {
    setSelectedMember(member);
    setPanelMode("view");
  };

  const handleOpenAssign = (member: Member) => {
    setSelectedMember(member);
    setAssignmentType("preset");

    // Auto-select package matching expected package if exists
    const matchedPkg = packages.find(p => p.package_name.toLowerCase().trim() === member.expected_package?.toLowerCase().trim());
    setSelectedPackageId(matchedPkg ? matchedPkg.id.toString() : (packages.length > 0 ? packages[0].id.toString() : ""));

    setSelectedOfferId("");
    setCustomMonths(1);
    setCustomPrice("");
    setAdmissionFees("0.00");
    setSelectedPromoId("");
    setAssignStartDate(new Date().toISOString().split('T')[0]);
    setAssignAutoRenew(false);
    setPaymentMethod("Cash");
    setCollectedAmount("");
    setPanelMode("assign");
  };

  const calculateBmi = (h: string, w: string) => {
    const numHeight = parseFloat(h);
    const numWeight = parseFloat(w);
    if (numHeight > 0 && numWeight > 0) {
      const heightInMeters = numHeight / 100;
      return (numWeight / (heightInMeters * heightInMeters)).toFixed(2);
    }
    return null;
  };

  const getBmiDescriptor = (bmi: number) => {
    if (bmi < 18.5) return { text: "UNDERWEIGHT", color: "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/15" };
    if (bmi < 25) return { text: "NORMAL WEIGHT", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/15" };
    if (bmi < 30) return { text: "OVERWEIGHT", color: "text-orange-500 bg-orange-500/10 border-orange-500/15" };
    return { text: "OBESE CLEARANCE", color: "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/15" };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      first_name: firstName,
      last_name: lastName,
      gender,
      date_of_birth: dob,
      mobile_number: mobile,
      email,
      address,
      occupation,
      emergency_contact: emergencyContact,
      joining_date: joiningDate,
      status,
      height: height || undefined,
      weight: weight || undefined,
      fitness_goal: fitnessGoal || undefined,
      profile_picture: profilePicture || undefined
    };

    try {
      let url = "http://127.0.0.1:8000/api/members/";
      let method = "POST";

      if (panelMode === "edit" && selectedMember) {
        url = `http://127.0.0.1:8000/api/members/${selectedMember.id}/`;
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
            ? "New athlete registration completed successfully!"
            : "Athlete database record updated.",
          "success"
        );
        fetchMembers();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit record.", "error");
      }
    } catch (err) {
      console.error("API error submitting record:", err);
      // Fallback for offline usage
      if (panelMode === "create") {
        const dummy: Member = {
          id: Date.now(),
          member_code: `MUFI-MEM-000${members.length + 1}`,
          first_name: firstName,
          last_name: lastName,
          gender,
          date_of_birth: dob,
          mobile_number: mobile,
          email,
          address,
          occupation,
          emergency_contact: emergencyContact,
          joining_date: joiningDate,
          status,
          height: height || undefined,
          weight: weight || undefined,
          fitness_goal: fitnessGoal || undefined,
          profile_picture: profilePicture || undefined,
          created_at: ""
        };
        setMembers([dummy, ...members]);
        showToast("Offline mode: committed to local session memory.", "success");
      } else if (panelMode === "edit" && selectedMember) {
        setMembers(members.map(m => m.id === selectedMember.id ? { ...m, ...payload } : m));
        showToast("Offline mode: updated record in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  // Submit Personal Training Assignment
  const handleAssignPTSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    const collectedAmtVal = ptCollectedAmount === "" ? parseFloat(ptAmountTotal || "0") : parseFloat(ptCollectedAmount);
    const amountTotalVal = parseFloat(ptAmountTotal || "0");

    if (collectedAmtVal > amountTotalVal) {
      showToast("Collected amount cannot exceed total PT cost of ₹" + amountTotalVal.toFixed(2), "error");
      return;
    }

    const payload = {
      member: selectedMember.id,
      trainer: parseInt(ptTrainerId),
      start_date: ptStartDate,
      end_date: ptEndDate,
      amount_total: amountTotalVal,
      collected_amount: collectedAmtVal,
      payment_method: ptPaymentMethod,
      payment_handler: currentUser ? currentUser.name : "Admin"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/personal-training-assignments/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Personal Training assigned and ledger updated!", "success");
        fetchMembers();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to commit PT assignment.", "error");
      }
    } catch (e) {
      console.error("PT Assignment Error:", e);
      showToast("Network error. Could not assign PT.", "error");
    }
  };

  // Submit Membership Contract Assignment
  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    // Fetch Base Price
    let basePrice = 0;
    let customMbrDuration = null;
    let customMbrPrice = null;

    if (assignmentType === "preset") {
      const pkg = packages.find(p => p.id.toString() === selectedPackageId);
      basePrice = pkg ? parseFloat(pkg.price) : 0;
    } else {
      basePrice = parseFloat(customPrice || "0");
      customMbrDuration = customMonths;
      customMbrPrice = basePrice.toFixed(2);
    }

    // Dynamic calculations of offsets
    let discAmount = 0;
    if (assignmentType === "preset" && selectedOfferId) {
      const off = offers.find(o => o.id.toString() === selectedOfferId);
      if (off) {
        discAmount += (basePrice * parseFloat(off.discount_percentage)) / 100;
      }
    }

    if (selectedPromoId) {
      const pr = promos.find(p => p.id.toString() === selectedPromoId);
      if (pr) {
        discAmount += parseFloat(pr.discount_amount);
      }
    }

    const collectedAmtVal = collectedAmount === "" ? calcs.netTotal : parseFloat(collectedAmount);
    if (collectedAmtVal > calcs.netTotal) {
      showToast("Collected amount cannot exceed total outstanding due of ₹" + calcs.netTotal.toFixed(2), "error");
      return;
    }

    const payload = {
      member: selectedMember.id,
      package: assignmentType === "preset" ? parseInt(selectedPackageId) : null,
      custom_price: customMbrPrice,
      custom_duration_months: customMbrDuration,
      admission_fees: parseFloat(admissionFees).toFixed(2),
      discount_amount: discAmount.toFixed(2),
      start_date: assignStartDate,
      auto_renew: assignAutoRenew,
      status: "Active",
      collected_amount: collectedAmtVal,
      payment_method: paymentMethod,
      assigned_trainer: assignTrainerId ? parseInt(assignTrainerId) : null,
      payment_handler: currentUser ? currentUser.name : "Admin"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/memberships/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const createdMship = await res.json();
        showToast("Membership package assigned, and outstanding dues transaction logged!", "success");
        fetchMembers();
        setPanelMode(null);
        handlePrintMembershipInvoice(createdMship);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to commit contract.", "error");
      }
    } catch (e) {
      console.error("Assignment Error:", e);
      // Offline fallback: add active membership to local state to hide button in UI
      setMembers(members.map(m => m.id === selectedMember.id ? { ...m, status: "Active" } : m));
      const trainerObj = trainers.find(t => t.id.toString() === assignTrainerId);
      const dummyMship = {
        id: Date.now(),
        member: selectedMember.id,
        member_name: `${selectedMember.first_name} ${selectedMember.last_name}`,
        member_code: selectedMember.member_code,
        price: basePrice.toFixed(2),
        admission_fees: parseFloat(admissionFees).toFixed(2),
        discount_amount: discAmount.toFixed(2),
        start_date: assignStartDate,
        end_date: new Date(new Date(assignStartDate).setMonth(new Date(assignStartDate).getMonth() + (assignmentType === "preset" ? (packages.find(p => p.id.toString() === selectedPackageId)?.duration_months || 1) : customMonths))).toISOString().split('T')[0],
        status: "Active",
        assigned_trainer: assignTrainerId ? parseInt(assignTrainerId) : undefined,
        assigned_trainer_name: trainerObj ? `${trainerObj.first_name} ${trainerObj.last_name}` : "None"
      };
      setMemberships([dummyMship, ...memberships]);

      // Also add dummy Due locally to reflect partial payments
      const dummyDue = {
        id: Date.now() + 1,
        membership: dummyMship.id,
        member_name: dummyMship.member_name,
        member_code: dummyMship.member_code,
        due_date: assignStartDate,
        amount_due: calcs.netTotal.toFixed(2),
        amount_paid: collectedAmtVal.toFixed(2),
        status: collectedAmtVal >= calcs.netTotal ? "Paid" : "Pending",
        payment_method: paymentMethod
      };
      setDues([dummyDue, ...dues]);

      showToast("Offline: Assignment simulated in local session memory successfully.", "success");
      setPanelMode(null);
      handlePrintMembershipInvoice(dummyMship);
    }
  };

  const handleCancelMembership = async (memberId: number) => {
    if (!confirm("Are you sure you want to cancel this athlete's contract? Access gates will be closed immediately.")) return;

    const activeMship = memberships.find(ms => ms.member === memberId && ms.status !== "Cancelled");
    if (!activeMship) return;

    try {
      const payload = {
        member: activeMship.member,
        package: activeMship.package,
        start_date: activeMship.start_date,
        end_date: activeMship.end_date,
        auto_renew: false,
        status: "Cancelled"
      };

      const res = await fetch(`http://127.0.0.1:8000/api/memberships/${activeMship.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Membership contract has been cancelled.", "success");
        fetchMembers();
      } else {
        showToast("Failed to cancel contract.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback
      setMemberships(memberships.map(ms => ms.id === activeMship.id ? { ...ms, status: "Cancelled", auto_renew: false } : ms));
      showToast("Offline: Contract cancelled in local memory.", "success");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this athlete's registration?")) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/members/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Athlete profile purged from systems.", "success");
        fetchMembers();
      }
    } catch (err) {
      console.error("API error deleting:", err);
      setMembers(members.filter(m => m.id !== id));
      showToast("Offline mode: purged from local session memory.", "success");
    }
  };

  // Filter list by name or identifier code
  const filteredMembers = members.filter(m => {
    const query = searchQuery.toLowerCase();
    const fullName = `${m.first_name} ${m.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(query) || m.member_code.toLowerCase().includes(query) || m.email.toLowerCase().includes(query);
    if (!matchesSearch) return false;

    // Filter: show only unassigned members (no active memberships)
    const activeMships = memberships.filter(ms => ms.member === m.id && ms.status === "Active");
    return activeMships.length === 0;
  });

  // Calculate pagination index values
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage) || 1;
  const currentMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page index on search filters changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Live total net price calculation for visual display
  const getLiveCalculationValues = () => {
    let subtotal = 0;
    if (assignmentType === "preset") {
      const pkg = packages.find(p => p.id.toString() === selectedPackageId);
      subtotal = pkg ? parseFloat(pkg.price) : 0;
    } else {
      subtotal = parseFloat(customPrice || "0") || 0;
    }

    const fees = parseFloat(admissionFees || "0") || 0;

    let offerDisc = 0;
    if (assignmentType === "preset" && selectedOfferId) {
      const off = offers.find(o => o.id.toString() === selectedOfferId);
      if (off) {
        offerDisc = (subtotal * parseFloat(off.discount_percentage)) / 100;
      }
    }

    let promoDisc = 0;
    if (selectedPromoId) {
      const pr = promos.find(p => p.id.toString() === selectedPromoId);
      if (pr) {
        promoDisc = parseFloat(pr.discount_amount);
      }
    }

    const totalDiscount = offerDisc + promoDisc;
    const netTotal = Math.max(0, subtotal + fees - totalDiscount);

    return { subtotal, fees, totalDiscount, netTotal };
  };

  const calcs = getLiveCalculationValues();

  if (loading) {
    return <GymLoader message="SYNCING MEMBERS FILES" />;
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

      <main className="flex-grow w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start">

        {/* Module Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND ELITE ATHLETE OPERATIONS
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              preliminary Register
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                const link = window.location.origin + "/members/register";
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(link)
                    .then(() => showToast("Public registration link copied to clipboard!", "success"))
                    .catch(() => fallbackCopy(link));
                } else {
                  fallbackCopy(link);
                }

                function fallbackCopy(text: string) {
                  try {
                    const textArea = document.createElement("textarea");
                    textArea.value = text;
                    textArea.style.position = "fixed";
                    textArea.style.top = "0";
                    textArea.style.left = "0";
                    document.body.appendChild(textArea);
                    textArea.focus();
                    textArea.select();
                    const successful = document.execCommand("copy");
                    document.body.removeChild(textArea);
                    if (successful) {
                      showToast("Public registration link copied to clipboard!", "success");
                    } else {
                      showToast("Could not copy link automatically. Please copy the URL manually.", "error");
                    }
                  } catch (err) {
                    showToast("Could not copy link automatically. Please copy the URL manually.", "error");
                  }
                }
              }}
              className="flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-850 text-zinc-350 hover:bg-zinc-800 active:bg-zinc-950 font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[3]" />
              <span>QR Code LINK</span>
            </button>

            <button
              onClick={handleOpenCreate}
              className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(225,29,72,0.15)] hover:shadow-[0_0_25px_rgba(225,29,72,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>REGISTER NEW MEMBER</span>
            </button>
          </div>
        </div>

        {/* Search controls */}
        <div className="w-full max-w-md relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by code, name, or email..."
            className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-[#38bdf8]/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
          />
        </div>

        {/* Member Grid List Container */}
        {filteredMembers.length === 0 ? (

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            <div className="w-32 h-32 relative mb-6 flex items-center justify-center">
              <div className="w-2 h-24 bg-zinc-800 rounded absolute bottom-2" />
              <div className="w-16 h-2 bg-zinc-800 rounded absolute bottom-2" />

              <motion.div
                animate={{ y: [-15, 15, -15], x: [-10, 10, -10], opacity: [0.2, 0.6, 0.2] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="w-1.5 h-1.5 rounded-full bg-red-600 absolute top-4 left-4 blur-[0.5px]"
              />

              <div className="w-12 h-4 bg-zinc-900 border border-zinc-700/30 rounded absolute bottom-4 shadow-[0_4px_8px_rgba(0,0,0,0.5)]" />
            </div>

            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO Member FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              The member registry is currently empty.</p>
          </motion.div>

        ) : (

          /* Data Grid Table */
          <div className="space-y-6">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-[850px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6">ATHLETE ID</th>
                    <th className="py-4 px-6">FULL NAME</th>
                    <th className="py-4 px-6">GENDER</th>
                    <th className="py-4 px-6 font-mono">STATS (H/W/BMI)</th>
                    <th className="py-4 px-6">MOBILE</th>
                    <th className="py-4 px-6">EMAIL</th>
                    <th className="py-4 px-6">STATUS</th>
                    <th className="py-4 px-6 text-center pr-8">#</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                  {currentMembers.map((m) => {
                    const bmi = calculateBmi(m.height || "", m.weight || "");
                    return (
                      <tr
                        key={m.id}
                        className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200"
                      >
                        <td className="py-4.5 px-6 font-mono font-bold text-[#38bdf8] tracking-wider">
                          {m.member_code}
                        </td>
                        <td className="py-4.5 px-6 font-semibold tracking-wide uppercase">
                          {m.first_name} {m.last_name}
                        </td>
                        <td className="py-4.5 px-6 text-zinc-400 uppercase">{m.gender}</td>
                        <td className="py-4.5 px-6 text-zinc-400">
                          {m.height && m.weight ? (
                            <span className="font-mono bg-zinc-900/40 border border-zinc-900 px-2 py-1 rounded text-[10px] text-zinc-300">
                              {m.height}CM / {m.weight}KG / {bmi || "N/A"}
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-400 italic">STATS UNSET</span>
                          )}
                        </td>
                        <td className="py-4.5 px-6 font-mono text-zinc-400">{m.mobile_number}</td>
                        <td className="py-4.5 px-6 text-zinc-400">{m.email}</td>
                        <td className="py-4.5 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${m.status === "Active"
                            ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400"
                            : m.status === "Waiting" || m.status === "Pending"
                              ? "bg-amber-950/40 border border-amber-800/40 text-[#38bdf8]"
                              : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${m.status === "Active"
                              ? "bg-emerald-400 animate-ping"
                              : m.status === "Waiting" || m.status === "Pending"
                                ? "bg-[#38bdf8] animate-pulse"
                                : "bg-zinc-600"}`} />
                            {m.status}
                          </span>
                        </td>
                        <td className="py-4.5 px-6 text-center pr-6 align-middle">
                          <ActionDropdown 
                            m={m}
                            handleOpenEdit={handleOpenEdit}
                            handleOpenAssign={handleOpenAssign}
                            handleCancelMembership={handleCancelMembership}
                            handleDelete={handleDelete}
                            setSelectedMember={setSelectedMember}
                            setPanelMode={setPanelMode}
                            memberships={memberships}
                            ptAssignments={ptAssignments}
                            isOpen={openDropdownId === m.id}
                            onToggle={() => setOpenDropdownId(openDropdownId === m.id ? null : m.id)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Standard Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 select-none">
              <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                SHOWING {(currentPage - 1) * itemsPerPage + 1} TO {Math.min(currentPage * itemsPerPage, filteredMembers.length)} OF {filteredMembers.length} ATHLETES REGISTERED
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-2 rounded bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 hover:border-zinc-800 text-zinc-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${currentPage === page
                      ? "bg-[#38bdf8] text-white"
                      : "bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 text-zinc-400"
                      }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-2 rounded bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 hover:border-zinc-800 text-zinc-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        )}

      </main>

      {/* Unified Writable Slide Drawer Panel */}
      <AnimatePresence>
        {panelMode && (
          <div className="fixed inset-0 z-50 flex justify-end">

            {/* Modal backdrop shadow */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-all"
            />

            {/* Sliding Panel sheet */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-[500px] h-full bg-[#262932] text-white border-l border-zinc-150 relative z-10 flex flex-col shadow-2xl"
            >

              {/* Upper Header strip */}
              <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-[#1f2229]/50">
                <div>
                  <span className="text-[8px] text-[#38bdf8] tracking-[0.25em] font-black block uppercase mb-1">
                    {panelMode === "create" ? "SYSTEMS INGESTION" : panelMode === "edit" ? "COMMIT EDIT" : panelMode === "view" ? "DOSSIER PROFILE" : "FEES PAYMENT"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create"
                      ? "ADD MEMBER"
                      : panelMode === "edit"
                        ? "EDIT MEMBER"
                        : panelMode === "assign"
                          ? "FEES PAYMENT"
                          : `${selectedMember?.first_name} ${selectedMember?.last_name}`}
                  </h3>
                </div>

                <button
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-400 hover:text-zinc-650 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Scrollable Container */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar text-white">

                {panelMode === "view" && selectedMember && (

                  /* A. Dossier sheet profile details */
                  <div className="space-y-6 select-none font-sans">

                    {/* Badge header */}
                    <div className="flex items-center gap-4 bg-[#1f2229] border border-white/5 rounded-2xl p-4">
                      {selectedMember.profile_picture ? (
                        <div className="w-14 h-14 rounded-full overflow-hidden border border-white/5 bg-[#1f2229] flex items-center justify-center shadow-md">
                          <img src={selectedMember.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#38bdf8] flex items-center justify-center text-xl font-bold text-white shadow-md shadow-[#38bdf8]/20">
                          {selectedMember.first_name[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <span className="font-mono text-xs text-[#38bdf8] font-black block tracking-wider mb-0.5">{selectedMember.member_code}</span>
                        <h4 className="text-base font-black text-white uppercase">{selectedMember.first_name} {selectedMember.last_name}</h4>
                      </div>
                    </div>

                    {/* Dossier sections */}
                    <div className="grid grid-cols-2 gap-4">

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Gender</span>
                        <span className="text-xs text-white font-bold uppercase">{selectedMember.gender}</span>
                      </div>

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Date of Birth</span>
                        <span className="text-xs text-white font-mono font-bold block">{selectedMember.date_of_birth}</span>
                      </div>

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Email Address</span>
                        <span className="text-xs text-white font-bold truncate block">{selectedMember.email}</span>
                      </div>

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Contact Number</span>
                        <span className="text-xs text-white font-mono font-bold block">{selectedMember.mobile_number}</span>
                      </div>

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Occupation</span>
                        <span className="text-xs text-white font-bold uppercase">{selectedMember.occupation || "Unlisted"}</span>
                      </div>

                      <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                        <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Joining Date</span>
                        <span className="text-xs text-white font-mono font-bold block">{selectedMember.joining_date}</span>
                      </div>

                      {selectedMember.expected_package && (
                        <div className="bg-[#38bdf8]/10/60 border border-amber-200/50 p-4 rounded-xl col-span-2">
                          <span className="text-[8px] text-[#0ea5e9] tracking-wider uppercase block mb-1 font-bold">Expected Membership Package Preference</span>
                          <span className="text-xs text-amber-800 font-bold uppercase block">{selectedMember.expected_package}</span>
                        </div>
                      )}

                    </div>

                    {/* New Fitness section inside view profile dossier */}
                    <div className="border border-white/5 rounded-2xl p-5 bg-[#1f2229] space-y-4">
                      <div className="flex items-center gap-2 text-zinc-950 font-black text-xs uppercase tracking-widest pb-2 border-b border-white/5">
                        <Activity className="w-4.5 h-4.5 text-[#38bdf8]" />
                        <span>Fitness Dossier Assessment</span>
                      </div>

                      {selectedMember.height && selectedMember.weight ? (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-[8px] text-zinc-450 tracking-wider block uppercase">Height Metric</span>
                              <span className="text-xs font-mono font-black text-zinc-850">{selectedMember.height} CM</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-zinc-450 tracking-wider block uppercase">Weight Metric</span>
                              <span className="text-xs font-mono font-black text-zinc-850">{selectedMember.weight} KG</span>
                            </div>
                          </div>

                          {/* BMI Live assessment indicator */}
                          <div className="bg-[#262932] border border-white/5 rounded-xl p-3.5 flex items-center justify-between">
                            <div>
                              <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest mb-0.5">Calculated BMI Indicator</span>
                              <span className="text-lg font-mono font-black text-white leading-none">
                                {calculateBmi(selectedMember.height || "", selectedMember.weight || "")}
                              </span>
                            </div>
                            {(() => {
                              const bmiVal = parseFloat(calculateBmi(selectedMember.height || "", selectedMember.weight || "") || "0");
                              const desc = getBmiDescriptor(bmiVal);
                              return (
                                <span className={`px-2.5 py-1 rounded text-[8px] font-black uppercase tracking-widest border ${desc.color}`}>
                                  {desc.text}
                                </span>
                              );
                            })()}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-zinc-400 italic text-center py-2 uppercase font-semibold">
                          Fitness biometric details not yet configured for this Members.
                        </div>
                      )}

                      <div>
                        <span className="text-[8px] text-zinc-450 tracking-wider block uppercase mb-1">Target Workout Goal</span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-[#38bdf8] bg-[#38bdf8]/10 border border-[#38bdf8]/15">
                          <Flame className="w-3.5 h-3.5" />
                          <span>{selectedMember.fitness_goal || "Unspecified Target"}</span>
                        </span>
                      </div>
                    </div>

                    <div className="bg-[#1f2229] border border-zinc-150 p-4 rounded-xl">
                      <span className="text-[8px] text-zinc-400 tracking-wider uppercase block mb-1">Physical Address</span>
                      <span className="text-xs text-white font-bold leading-relaxed block uppercase">{selectedMember.address}</span>
                    </div>

                    <div className="bg-[#38bdf8]/10 border border-[#38bdf8]/30/50 p-4 rounded-xl shadow-sm">
                      <span className="text-[8px] text-[#38bdf8] tracking-wider uppercase block mb-1 font-bold">Emergency Rescue Contact</span>
                      <span className="text-xs text-[#38bdf8] font-black block uppercase">{selectedMember.emergency_contact}</span>
                    </div>

                  </div>

                )}

                {/* B. Form fields mapping for Create & Edit modes */}
                {(panelMode === "create" || panelMode === "edit") && (
                  <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Profile Picture Upload Provision */}
                    <div className="space-y-2 pb-4 border-b border-zinc-100 flex flex-col items-center">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block self-start pl-0.5 mb-2">MEMBER PROFILE PICTURE</span>
                      <div className="flex items-center gap-4 w-full">
                        {profilePicture ? (
                          <div className="relative w-20 h-20 rounded-full overflow-hidden border border-white/5 bg-[#1f2229] flex items-center justify-center shadow-md">
                            <img src={profilePicture} alt="Profile Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setProfilePicture("")}
                              className="absolute inset-0 bg-black/40 hover:bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white text-xs font-bold font-sans"
                            >
                              REMOVE
                            </button>
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-full border-2 border-dashed border-white/10 bg-[#1f2229] flex items-center justify-center text-zinc-400 shadow-inner">
                            <User className="w-10 h-10" />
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
                            className="w-full text-xs text-zinc-550 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-white/5 file:text-[10px] file:font-bold file:uppercase file:bg-[#1f2229] file:text-zinc-700 hover:file:bg-zinc-100 cursor-pointer"
                          />
                          <p className="text-[8px] text-zinc-400 uppercase tracking-wider font-sans">SUPPORTED FORMATS: PNG, JPG, JPEG, MAX SIZE: 2MB.</p>
                        </div>
                      </div>
                    </div>

                    {/* First and Last Names */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">FIRST NAME</label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all uppercase font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">LAST NAME</label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all uppercase font-semibold"
                        />
                      </div>
                    </div>

                    {/* Gender and DOB */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">GENDER</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-zinc-700 outline-none transition-all cursor-pointer font-semibold"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">DATE OF BIRTH</label>
                        <input
                          type="date"
                          required
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-zinc-700 outline-none transition-all font-semibold"
                        />
                      </div>
                    </div>

                    {/* Mobile and Email */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">MOBILE NUMBER</label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          value={mobile}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            if (val.length <= 10) setMobile(val);
                          }}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">EMAIL ADDRESS</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all font-semibold"
                        />
                      </div>
                    </div>

                    {/* NEW SECTION: Heading of Fitness Related Details */}
                    <div className="bg-[#1f2229] border border-white/5 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center gap-1.5 text-white font-black text-[10px] uppercase tracking-widest pb-2 border-b border-zinc-250">
                        <Scale className="w-4 h-4 text-[#38bdf8]" />
                        <span>Fitness Related Details</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">Height (cm)</label>
                          <input
                            type="number"
                            value={height}
                            onChange={(e) => setHeight(e.target.value)}
                            placeholder="e.g. 180"
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white outline-none transition-all font-semibold"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">Weight (kg)</label>
                          <input
                            type="number"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            placeholder="e.g. 75"
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white outline-none transition-all font-semibold"
                          />
                        </div>
                      </div>

                      {/* Reactive BMI indicator display box */}
                      {(() => {
                        const bmiVal = calculateBmi(height, weight);
                        if (!bmiVal) return null;
                        const desc = getBmiDescriptor(parseFloat(bmiVal));
                        return (
                          <div className="bg-[#262932] border border-white/5 rounded-xl p-3.5 flex items-center justify-between">
                            <div>
                              <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest mb-0.5">Computed Body Mass Index (BMI)</span>
                              <span className="text-base font-mono font-black text-white leading-none">{bmiVal}</span>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${desc.color}`}>
                              {desc.text}
                            </span>
                          </div>
                        );
                      })()}

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">Fitness Target Goal</label>
                        <select
                          value={fitnessGoal}
                          onChange={(e) => setFitnessGoal(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-700 outline-none transition-all font-bold"
                        >
                          <option value="Muscle Gain">Muscle Gain Bulk</option>
                          <option value="Fat Loss">Fat Loss Shred</option>
                          <option value="Cardio Fitness">Cardio Core Endurance</option>
                          <option value="Strength Training">Heavy Strength Training</option>
                          <option value="General Health">General Health Balance</option>
                        </select>
                      </div>
                    </div>

                    {/* Occupation & Joining Date */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">OCCUPATION</label>
                        <input
                          type="text"
                          value={occupation}
                          onChange={(e) => setOccupation(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">JOINING DATE</label>
                        <input
                          type="date"
                          required
                          max={new Date().toISOString().split('T')[0]}
                          value={joiningDate}
                          onChange={(e) => setJoiningDate(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-zinc-700 outline-none transition-all font-semibold"
                        />
                      </div>
                    </div>

                    {/* Emergency Contact */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">EMERGENCY CONTACT</label>
                      <input
                        type="text"
                        required
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        placeholder="Alfred Pennyworth (+91 98765 43200)"
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all font-semibold"
                      />
                    </div>

                    {/* Address Text Area */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">PHYSICAL ADDRESS</label>
                      <textarea
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Full residency coordinates..."
                        rows={3}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-white outline-none transition-all resize-none font-semibold uppercase"
                      />
                    </div>

                    {/* Registration Status */}
                    {panelMode === "edit" && (
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5">STATUS</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-3 px-4 text-xs text-zinc-700 outline-none transition-all cursor-pointer font-semibold"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    )}

                    {/* Commit actions */}
                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] text-white rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.25)] cursor-pointer"
                    >
                      COMMIT RECORD TO STORAGE
                    </button>
                  </form>
                )}

                {/* C. Assign Packages and Months drawer form layout */}
                {panelMode === "assign" && selectedMember && (
                  <form onSubmit={handleAssignSubmit} className="space-y-4">

                    {/* Selected Athlete display summary */}
                    <div className="bg-[#1f2229] border border-white/5 rounded-xl p-4 flex justify-between items-center">
                      <div>
                        <span className="text-[8px] text-zinc-400 font-bold block uppercase tracking-widest">MEMBER NAME</span>
                        <span className="text-xs text-white font-black block uppercase mt-0.5">
                          {selectedMember.first_name} {selectedMember.last_name}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] font-bold text-[#38bdf8]">{selectedMember.member_code}</span>
                    </div>

                    {/* Selection type trigger tabs */}
                    <div className="grid grid-cols-2 gap-2 border-b border-zinc-100 pb-3">
                      <button
                        type="button"
                        onClick={() => setAssignmentType("preset")}
                        className={`py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${assignmentType === "preset"
                          ? "bg-[#38bdf8] text-white shadow-sm"
                          : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                          }`}
                      >
                        SELECT PACKAGE
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignmentType("custom")}
                        className={`py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${assignmentType === "custom"
                          ? "bg-[#38bdf8] text-white shadow-sm"
                          : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                          }`}
                      >
                        CUSTOM PACKAGE
                      </button>
                    </div>

                    {/* If Preset Package Option is active */}
                    {assignmentType === "preset" && (
                      <div className="space-y-4 animate-fadeIn">
                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">SELECT PACKGES</label>
                          <select
                            value={selectedPackageId}
                            onChange={(e) => setSelectedPackageId(e.target.value)}
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-bold outline-none cursor-pointer focus:border-[#38bdf8]"
                          >
                            {packages.length === 0 ? (
                              <option value="">NO PRESETS DEFINED</option>
                            ) : (
                              packages.map(p => (
                                <option key={p.id} value={p.id.toString()}>
                                  {p.package_name.toUpperCase()} // ₹{parseFloat(p.price).toFixed(0)} ({p.duration_months}M)
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">SELECT SPECIAL OFFER</label>
                          <select
                            value={selectedOfferId}
                            onChange={(e) => setSelectedOfferId(e.target.value)}
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-700 outline-none cursor-pointer focus:border-[#38bdf8]"
                          >
                            <option value="">NO OFFER ATTACHED (0% OFF)</option>
                            {offers.map(o => (
                              <option key={o.id} value={o.id.toString()}>
                                {o.offer_name.toUpperCase()} // {parseFloat(o.discount_percentage).toFixed(0)}% OFF
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* If Custom Month durations is active */}
                    {assignmentType === "custom" && (
                      <div className="space-y-4 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">CUSTOM DURATION</label>
                            <select
                              value={customMonths}
                              onChange={(e) => setCustomMonths(parseInt(e.target.value))}
                              className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-bold outline-none cursor-pointer focus:border-[#38bdf8]"
                            >
                              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map(m => (
                                <option key={m} value={m}>{m} {m === 1 ? "MONTH" : "MONTHS"}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">CUSTOM CONTRACT AMOUNT (₹)</label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={customPrice}
                              onChange={(e) => setCustomPrice(e.target.value)}
                              placeholder="e.g. 200.00"
                              className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-semibold outline-none focus:border-[#38bdf8]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Shared Admission Fees & Promo codes */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">ADMISSION FEE (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={admissionFees}
                          onChange={(e) => setAdmissionFees(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-semibold outline-none focus:border-[#38bdf8]"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">APPLY PROMO COUPON</label>
                        <select
                          value={selectedPromoId}
                          onChange={(e) => setSelectedPromoId(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-700 outline-none cursor-pointer focus:border-[#38bdf8] font-semibold"
                        >
                          <option value="">NO PROMO CODE APPLIED</option>
                          {promos.map(pr => (
                            <option key={pr.id} value={pr.id.toString()}>
                              {pr.code} (-₹{parseFloat(pr.discount_amount).toFixed(0)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Start Date */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">CONTRACT START DATE</label>
                      <input
                        type="date"
                        required
                        value={assignStartDate}
                        onChange={(e) => setAssignStartDate(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-750 font-bold outline-none focus:border-[#38bdf8]"
                      />
                    </div>

                    {/* Assigned Trainer */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">ASSIGNED TRAINER</label>
                      <select
                        value={assignTrainerId}
                        onChange={(e) => setAssignTrainerId(e.target.value)}
                        className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-bold outline-none cursor-pointer focus:border-[#38bdf8]"
                      >
                        <option value="">ALL TRAINER</option>
                        {trainers
                          .filter(t => t.status === "Active" && (t.first_name + " " + t.last_name).toLowerCase().trim() !== "individual trainer" && t.first_name.toLowerCase().trim() !== "individual")
                          .map(t => (
                            <option key={t.id} value={t.id.toString()}>
                              {t.first_name.toUpperCase()} {t.last_name.toUpperCase()}
                            </option>
                          ))
                        }
                      </select>
                    </div>

                    {/* Payment Collection Inputs */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">PAYMENT VIA</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-700 outline-none cursor-pointer focus:border-[#38bdf8] font-bold"
                        >
                          <option value="Cash">Cash</option>
                          <option value="Gpay">Gpay</option>
                          <option value="Card">Card</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">COLLECTED AMOUNT (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="any"
                          value={collectedAmount}
                          onChange={(e) => setCollectedAmount(e.target.value)}
                          placeholder={calcs.netTotal.toFixed(2)}
                          className={`w-full bg-[#262932] border rounded-lg py-2.5 px-4 text-xs text-white font-semibold outline-none focus:border-[#38bdf8] ${parseFloat(collectedAmount) > calcs.netTotal ? "border-[#38bdf8] text-red-600 focus:ring-1 focus:ring-[#38bdf8]/20" : "border-white/5"
                            }`}
                        />
                        {parseFloat(collectedAmount) > calcs.netTotal && (
                          <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                            CANNOT EXCEED OUTSTANDING DUE OF ₹{calcs.netTotal.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Beautiful Live payment calculations board */}
                    <div className="bg-[#1f2229] border border-white/5 rounded-2xl p-5 space-y-3.5">
                      <div className="text-zinc-950 font-black text-[10px] uppercase tracking-widest pb-1 border-b border-white/5 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-[#38bdf8]" />
                        <span>Live Net Payment Calculations</span>
                      </div>

                      <div className="space-y-2 text-[10px] uppercase tracking-wider font-semibold text-zinc-500">
                        <div className="flex justify-between">
                          <span>Base Contract subtotal:</span>
                          <span className="font-mono text-white font-extrabold">₹{calcs.subtotal.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-emerald-600">
                          <span>Admission Entrance Fee (+):</span>
                          <span className="font-mono font-extrabold">+₹{calcs.fees.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-[#38bdf8]">
                          <span>Applied Campaigns / Coupon discount (-):</span>
                          <span className="font-mono font-extrabold">-₹{calcs.totalDiscount.toFixed(2)}</span>
                        </div>

                        <div className="border-t border-zinc-250 pt-2.5 flex justify-between text-xs font-black text-white">
                          <span>TOTAL OUTSTANDING DUE:</span>
                          <span className="font-mono text-white font-bold">₹{calcs.netTotal.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-white font-bold">
                          <span>COLLECTED AMOUNT:</span>
                          <span className="font-mono text-white">₹{(collectedAmount === "" ? calcs.netTotal : parseFloat(collectedAmount) || 0).toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-red-600 font-black">
                          <span>PENDING AMOUNT:</span>
                          <span className="font-mono">₹{Math.max(0, calcs.netTotal - (collectedAmount === "" ? calcs.netTotal : parseFloat(collectedAmount) || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Submit payment button */}
                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-[#0ea5e9] text-white rounded-lg py-4 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(225,29,72,0.25)] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                      <span>PROCEED PAYMENT & COMPLETED</span>
                    </button>
                  </form>
                )}

                {/* E. Personal Training Assignment Sheet */}
                {panelMode === "assign_pt" && selectedMember && (
                  <form onSubmit={handleAssignPTSubmit} className="space-y-6 select-none font-sans mt-4">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
                      <Dumbbell className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-800 mb-0.5">Assign Personal Trainer</h4>
                        <p className="text-[9px] font-medium uppercase tracking-wider text-emerald-700/80">Create an active PT contract for {selectedMember.first_name} {selectedMember.last_name}.</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Select Trainer */}
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">SELECT TRAINER</label>
                        <select
                          required
                          value={ptTrainerId}
                          onChange={(e) => setPtTrainerId(e.target.value)}
                          className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-bold outline-none cursor-pointer focus:border-emerald-500"
                        >
                          <option value="">-- CHOOSE A TRAINER --</option>
                          {trainers
                            .filter(t => t.status === "Active" && (t.first_name + " " + t.last_name).toLowerCase().trim() !== "individual trainer" && t.first_name.toLowerCase().trim() !== "individual")
                            .map(t => (
                              <option key={t.id} value={t.id.toString()}>
                                {t.first_name.toUpperCase()} {t.last_name.toUpperCase()}
                              </option>
                            ))
                          }
                        </select>
                      </div>

                      {/* Dates */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">START DATE</label>
                          <input
                            type="date"
                            required
                            value={ptStartDate}
                            onChange={(e) => setPtStartDate(e.target.value)}
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-750 font-bold outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">END DATE</label>
                          <input
                            type="date"
                            required
                            value={ptEndDate}
                            onChange={(e) => setPtEndDate(e.target.value)}
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-750 font-bold outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Billing */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">TOTAL PT AMOUNT (₹)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            step="any"
                            value={ptAmountTotal}
                            onChange={(e) => setPtAmountTotal(e.target.value)}
                            placeholder="e.g. 5000"
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-white font-semibold outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">PAYMENT VIA</label>
                          <select
                            value={ptPaymentMethod}
                            onChange={(e) => setPtPaymentMethod(e.target.value)}
                            className="w-full bg-[#262932] border border-white/5 rounded-lg py-2.5 px-4 text-xs text-zinc-700 outline-none cursor-pointer focus:border-emerald-500 font-bold"
                          >
                            <option value="Cash">Cash</option>
                            <option value="Gpay">Gpay</option>
                            <option value="Card">Card</option>
                          </select>
                        </div>
                      </div>

                      {/* Collected Amount */}
                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold block pl-0.5 mb-1">COLLECTED AMOUNT (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="any"
                          value={ptCollectedAmount}
                          onChange={(e) => setPtCollectedAmount(e.target.value)}
                          placeholder={ptAmountTotal || "0.00"}
                          className={`w-full bg-[#262932] border rounded-lg py-2.5 px-4 text-xs text-white font-semibold outline-none focus:border-emerald-500 ${parseFloat(ptCollectedAmount) > parseFloat(ptAmountTotal || "0") ? "border-[#38bdf8] text-red-600 focus:ring-1 focus:ring-[#38bdf8]/20" : "border-white/5"
                            }`}
                        />
                        {parseFloat(ptCollectedAmount) > parseFloat(ptAmountTotal || "0") && (
                          <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                            CANNOT EXCEED TOTAL PT COST OF ₹{parseFloat(ptAmountTotal || "0").toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Live Calculation Board */}
                    <div className="bg-[#1f2229] border border-white/5 rounded-2xl p-5 space-y-3.5 mt-4">
                      <div className="text-zinc-950 font-black text-[10px] uppercase tracking-widest pb-1 border-b border-white/5 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <span>Live PT Payment Calculations</span>
                      </div>

                      <div className="space-y-2 text-[10px] uppercase tracking-wider font-semibold text-zinc-500">
                        <div className="flex justify-between">
                          <span>Total PT Contract Amount:</span>
                          <span className="font-mono text-white font-extrabold">₹{parseFloat(ptAmountTotal || "0").toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-white font-bold border-t border-white/5 pt-2.5">
                          <span>COLLECTED AMOUNT:</span>
                          <span className="font-mono text-white">₹{(ptCollectedAmount === "" ? parseFloat(ptAmountTotal || "0") : parseFloat(ptCollectedAmount) || 0).toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-red-600 font-black">
                          <span>PENDING AMOUNT:</span>
                          <span className="font-mono">₹{Math.max(0, parseFloat(ptAmountTotal || "0") - (ptCollectedAmount === "" ? parseFloat(ptAmountTotal || "0") : parseFloat(ptCollectedAmount) || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg py-4 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                      <span>PROCEED & ASSIGN TRAINER</span>
                    </button>
                  </form>
                )}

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

      <footer className="border-t border-white/5 bg-[#1f2229]/50 text-center py-6 text-[9px] text-zinc-550 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
