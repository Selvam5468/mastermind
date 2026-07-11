"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Calendar, 
  DollarSign, IndianRupee, Activity, Medal, ShieldAlert, Award, 
  FileText, CheckCircle, Clock, AlertCircle, RefreshCw, User, Scale, Flame,
  TrendingUp, Sparkles, Percent, Tag, UserX, Printer, ChevronLeft, ChevronRight, MoreVertical, Dumbbell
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
  gender?: string;
  date_of_birth?: string;
  mobile_number?: string;
  email?: string;
  address?: string;
  occupation?: string;
  emergency_contact?: string;
  joining_date?: string;
  status?: string;
  height?: string;
  weight?: string;
  fitness_goal?: string;
  profile_picture?: string;
}

interface Package {
  id: number;
  package_name: string;
  description: string;
  duration_months: number;
  price: string;
  status: string;
}

interface Membership {
  id: number;
  member: number;
  member_name?: string;
  member_code?: string;
  member_gender?: string;
  package: number;
  package_name?: string;
  price?: string;
  start_date: string;
  end_date: string;
  auto_renew: boolean;
  status: string;
  custom_price?: string;
  custom_duration_months?: number;
  admission_fees?: string;
  discount_amount?: string;
  assigned_trainer?: number;
  assigned_trainer_name?: string;
}

interface Trainer {
  id: number;
  first_name: string;
  last_name: string;
  status: string;
}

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

interface Offer {
  id: number;
  offer_name: string;
  discount_percentage: string;
  status: string;
}

interface PromoCode {
  id: number;
  code: string;
  discount_amount: string;
  status: string;
}

export default function MembershipsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  
  // Navigation tabs: 'packages' | 'renewals' | 'inactive'
  const [activeTab, setActiveTab] = useState<"packages" | "renewals" | "inactive">("packages");
  
  // Data lists
  const [packages, setPackages] = useState<Package[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [dues, setDues] = useState<Due[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  // Search queries
  const [packageSearch, setPackageSearch] = useState("");
  const [renewalSearch, setRenewalSearch] = useState("");
  const [inactiveSearch, setInactiveSearch] = useState("");

  // Pagination State Variables
  const [currentPageActive, setCurrentPageActive] = useState(1);
  const [currentPageRenewals, setCurrentPageRenewals] = useState(1);
  const [currentPageInactive, setCurrentPageInactive] = useState(1);
  const itemsPerPage = 6;

  // Filters for Active Members tab
  const [packageFilter, setPackageFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");

  // Handle ?tab= URL param (e.g., from Dashboard redirect)
  const searchParams = useSearchParams();
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'renewals') setActiveTab('renewals');
    else if (tabParam === 'inactive') setActiveTab('inactive');
    else if (tabParam === 'packages') setActiveTab('packages');
  }, [searchParams]);

  // Reset pagination on tab switches
  useEffect(() => {
    setCurrentPageActive(1);
    setCurrentPageRenewals(1);
    setCurrentPageInactive(1);
  }, [activeTab]);

  // Reset page index on active members filters
  useEffect(() => {
    setCurrentPageActive(1);
  }, [packageFilter, genderFilter]);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawers: null | 'create_pkg' | 'edit_pkg' | 'assign_mbr' | 'collect_due' | 'renew_mbr' | 'view_mship' | 'edit_mship'
  const [panelMode, setPanelMode] = useState<null | "create_pkg" | "edit_pkg" | "assign_mbr" | "collect_due" | "renew_mbr" | "view_mship" | "edit_mship">(null);
  
  // Selected items for edits/collections
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [selectedDue, setSelectedDue] = useState<Due | null>(null);
  const [selectedMembership, setSelectedMembership] = useState<Membership | null>(null);

  // Edit membership states
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editAutoRenew, setEditAutoRenew] = useState(false);
  const [editStatus, setEditStatus] = useState("Active");

  // Form Fields - Member Profile (when editing basic details from Gym Members Edit drawer)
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
  const [memberStatus, setMemberStatus] = useState("Active");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("Muscle Gain");
  const [profilePicture, setProfilePicture] = useState("");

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

  // Renewal states
  const [selectedMembershipForRenewal, setSelectedMembershipForRenewal] = useState<Membership | null>(null);
  const [renewPackageId, setRenewPackageId] = useState("");
  const [renewStartDate, setRenewStartDate] = useState("");
  const [renewAutoRenew, setRenewAutoRenew] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [renewAssignmentType, setRenewAssignmentType] = useState<"preset" | "custom">("preset");
  const [renewSelectedOfferId, setRenewSelectedOfferId] = useState("");
  const [renewCustomMonths, setRenewCustomMonths] = useState(1);
  const [renewCustomPrice, setRenewCustomPrice] = useState("");
  const [renewAdmissionFees, setRenewAdmissionFees] = useState("0.00");
  const [renewSelectedPromoId, setRenewSelectedPromoId] = useState("");
  const [renewPaymentMethod, setRenewPaymentMethod] = useState("Cash");
  const [renewCollectedAmount, setRenewCollectedAmount] = useState("");
  const [renewTrainerId, setRenewTrainerId] = useState("");

  // 1. Form Fields - Packages
  const [packageName, setPackageName] = useState("");
  const [packageDesc, setPackageDesc] = useState("");
  const [durationMonths, setDurationMonths] = useState(1);
  const [packagePrice, setPackagePrice] = useState("");
  const [packageStatus, setPackageStatus] = useState("Active");

  // 2. Form Fields - Assignment
  const [assignMemberId, setAssignMemberId] = useState("");
  const [assignPackageId, setAssignPackageId] = useState("");
  const [assignStartDate, setAssignStartDate] = useState("");
  const [assignAutoRenew, setAssignAutoRenew] = useState(false);
  const [assignTrainerId, setAssignTrainerId] = useState("");
  const [assignCollectedAmount, setAssignCollectedAmount] = useState("");
  const [assignPaymentMethod, setAssignPaymentMethod] = useState("Cash");

  // 3. Form Fields - Collections
  const [collectAmount, setCollectAmount] = useState("");
  const [collectPaymentMethod, setCollectPaymentMethod] = useState("Cash");

  // Trainers & Logged-in user session context
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Action Dropdown State
  const [openActionId, setOpenActionId] = useState<number | null>(null);

  // PT Assignment Modal State
  const [assignPTModalOpen, setAssignPTModalOpen] = useState<boolean>(false);
  const [ptAssignMember, setPtAssignMember] = useState<Membership | null>(null);
  const [ptTrainerId, setPtTrainerId] = useState<string>("");
  const [ptStartDate, setPtStartDate] = useState<string>("");
  const [ptEndDate, setPtEndDate] = useState<string>("");
  const [ptAmount, setPtAmount] = useState<string>("");
  const [ptCollectedAmount, setPtCollectedAmount] = useState<string>("");

  // Toast notifier trigger helper
  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const handlePrintMembershipInvoice = (mship: Membership) => {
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
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 40px; color: #374151; position: relative; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111827; padding-bottom: 20px; margin-bottom: 30px; }
            .logo-container { display: flex; align-items: center; gap: 12px; }
            .logo-img { width: 50px; height: 50px; object-fit: contain; }
            .logo-text { font-size: 28px; font-weight: 900; color: #111827; letter-spacing: 0.1em; line-height: 1; }
            .logo-sub { font-size: 11px; font-weight: 800; color: #6b7280; letter-spacing: 0.25em; margin-top: 4px; }
            .invoice-title { text-align: right; font-size: 18px; font-weight: 800; color: #111827; }
            .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.05; width: 400px; height: 400px; background-image: url('${window.location.origin}/Logo.png'); background-repeat: no-repeat; background-position: center; background-size: contain; z-index: -1; pointer-events: none; }
            .details { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .details h3 { font-size: 11px; font-weight: 800; color: #4b5563; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; }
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

  // Fetch full data rosters from backend SQLite tables
  const fetchData = async () => {
    try {
      // 1. Fetch Packages
      const pkgRes = await fetch("http://127.0.0.1:8000/api/packages/");
      if (pkgRes.ok) {
        setPackages(await pkgRes.json());
      }

      // 2. Fetch Memberships
      const mbrRes = await fetch("http://127.0.0.1:8000/api/memberships/");
      if (mbrRes.ok) {
        setMemberships(await mbrRes.json());
      }

      // 3. Fetch Dues
      const dueRes = await fetch("http://127.0.0.1:8000/api/dues/");
      if (dueRes.ok) {
        setDues(await dueRes.json());
      }

      // 4. Fetch Members for dropdowns
      const mRes = await fetch("http://127.0.0.1:8000/api/members/");
      if (mRes.ok) {
        setMembers(await mRes.json());
      }

      // 5. Fetch Offers
      const offRes = await fetch("http://127.0.0.1:8000/api/offers/");
      if (offRes.ok) {
        setOffers(await offRes.json());
      }

      // 6. Fetch Promos
      const prRes = await fetch("http://127.0.0.1:8000/api/promocodes/");
      if (prRes.ok) {
        setPromos(await prRes.json());
      }

      // 7. Fetch Trainers
      const trRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      if (trRes.ok) {
        setTrainers(await trRes.json());
      }

    } catch (err) {
      console.warn("Backend offline. Generating premium offline mock data.", err);
      showToast("Backend offline. Loaded visual demonstration data roster.", "warning");
      
      // Mock packages
      setPackages([
        { id: 1, package_name: "VIP Gold Strength Suite", description: "All-hours gym portal access, elite trainers.", duration_months: 3, price: "350.00", status: "Active" },
        { id: 2, package_name: "Platinum Cardio Core", description: "Strength rings, calorie burner pools, group yoga.", duration_months: 1, price: "120.00", status: "Active" },
        { id: 3, package_name: "Annual Muscle Legend Pack", description: "1 Year absolute pass to all MASTER MIND locations.", duration_months: 12, price: "1200.00", status: "Active" }
      ]);

      // Mock members
      setMembers([
        { id: 1, member_code: "MUFI-MEM-0001", first_name: "Mari", last_name: "Selvam", gender: "Male" },
        { id: 2, member_code: "MUFI-MEM-0002", first_name: "Bruce", last_name: "Wayne", gender: "Male" },
        { id: 3, member_code: "MUFI-MEM-0003", first_name: "Diana", last_name: "Prince", gender: "Female" }
      ]);

      // Mock memberships
      setMemberships([
        { id: 1, member: 1, member_name: "Mari Selvam", member_code: "MUFI-MEM-0001", member_gender: "Male", package: 1, package_name: "VIP Gold Strength Suite", price: "350.00", start_date: "2026-06-01", end_date: "2026-09-01", auto_renew: true, status: "Active" },
        { id: 2, member: 2, member_name: "Bruce Wayne", member_code: "MUFI-MEM-0002", member_gender: "Male", package: 3, package_name: "Annual Muscle Legend Pack", price: "1200.00", start_date: "2026-01-10", end_date: "2027-01-10", auto_renew: false, status: "Active" },
        { id: 3, member: 3, member_name: "Diana Prince", member_code: "MUFI-MEM-0003", member_gender: "Female", package: 2, package_name: "Platinum Cardio Core", price: "120.00", start_date: "2026-05-02", end_date: "2026-06-02", auto_renew: true, status: "Expired" }
      ]);

      // Mock dues
      setDues([
        { id: 1, membership: 1, member_name: "Mari Selvam", member_code: "MUFI-MEM-0001", package_name: "VIP Gold Strength Suite", due_date: "2026-06-01", amount_due: "350.00", amount_paid: "0.00", status: "Pending" },
        { id: 2, membership: 2, member_name: "Bruce Wayne", member_code: "MUFI-MEM-0002", package_name: "Annual Muscle Legend Pack", due_date: "2026-01-10", amount_due: "1200.00", amount_paid: "1200.00", status: "Paid" },
        { id: 3, membership: 3, member_name: "Diana Prince", member_code: "MUFI-MEM-0003", package_name: "Platinum Cardio Core", due_date: "2026-05-02", amount_due: "120.00", amount_paid: "0.00", status: "Overdue" }
      ]);

      // Mock offers
      setOffers([
        { id: 1, offer_name: "Summer Shred Kickoff", discount_percentage: "15.00", status: "Active" }
      ]);

      // Mock promos
      setPromos([
        { id: 1, code: "WELCOME10", discount_amount: "10.00", status: "Active" },
        { id: 2, code: "MUFIFORTY", discount_amount: "40.00", status: "Active" }
      ]);

      // Mock trainers
      setTrainers([
        { id: 1, first_name: "Chris", last_name: "Bumstead", status: "Active" },
        { id: 2, first_name: "Arnold", last_name: "Schwarzenegger", status: "Active" },
        { id: 3, first_name: "Individual", last_name: "Trainer", status: "Active" },
        { id: 4, first_name: "ALL", last_name: "TRAINER", status: "Active" }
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
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        // Memberships are bound under Member Management authorization scope
        if (perms["Member Management/Memberships"]?.includes("View") || perms["Member Management"]?.includes("View")) {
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

  // Drawer openings
  const handleOpenCreatePkg = () => {
    setSelectedPackage(null);
    setPackageName("");
    setPackageDesc("");
    setDurationMonths(1);
    setPackagePrice("");
    setPackageStatus("Active");
    setPanelMode("create_pkg");
  };

  const handleOpenEditPkg = (pkg: Package) => {
    setSelectedPackage(pkg);
    setPackageName(pkg.package_name);
    setPackageDesc(pkg.description);
    setDurationMonths(pkg.duration_months);
    setPackagePrice(pkg.price);
    setPackageStatus(pkg.status);
    setPanelMode("edit_pkg");
  };

  const handleOpenAssign = () => {
    setAssignMemberId(members.length > 0 ? members[0].id.toString() : "");
    setAssignPackageId(packages.length > 0 ? packages[0].id.toString() : "");
    setAssignStartDate(new Date().toISOString().split('T')[0]);
    setAssignAutoRenew(false);
    setAssignTrainerId("");
    setAssignCollectedAmount("");
    setAssignPaymentMethod("Cash");
    setPanelMode("assign_mbr");
  };

  const handleOpenCollect = (due: Due) => {
    setSelectedDue(due);
    setCollectAmount((parseFloat(due.amount_due) - parseFloat(due.amount_paid)).toFixed(2));
    setCollectPaymentMethod("Cash");
    setPanelMode("collect_due");
  };

  // Form Submissions
  const handleSubmitPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      package_name: packageName,
      description: packageDesc,
      duration_months: durationMonths,
      price: parseFloat(packagePrice).toFixed(2),
      status: packageStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/packages/";
      let method = "POST";

      if (panelMode === "edit_pkg" && selectedPackage) {
        url = `http://127.0.0.1:8000/api/packages/${selectedPackage.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(
          panelMode === "create_pkg" 
            ? "New membership package configured successfully!" 
            : "Membership package details updated.",
          "success"
        );
        fetchData();
        setPanelMode(null);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to commit package.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline simulation fallback
      if (panelMode === "create_pkg") {
        const dummy: Package = {
          id: Date.now(),
          ...payload,
          price: parseFloat(packagePrice).toFixed(2)
        };
        setPackages([dummy, ...packages]);
        showToast("Offline: Package saved in local session memory.", "success");
      } else if (panelMode === "edit_pkg" && selectedPackage) {
        setPackages(packages.map(p => p.id === selectedPackage.id ? { ...p, ...payload } : p));
        showToast("Offline: Package updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleSubmitAssign = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedPkg = packages.find(p => p.id.toString() === assignPackageId);
    const outstandingDue = selectedPkg ? parseFloat(selectedPkg.price) : 0;
    const collectedAmtVal = assignCollectedAmount === "" ? outstandingDue : parseFloat(assignCollectedAmount);

    if (collectedAmtVal > outstandingDue) {
      showToast("Collected amount cannot exceed package price of ₹" + outstandingDue.toFixed(2), "error");
      return;
    }

    const payload = {
      member: parseInt(assignMemberId),
      package: parseInt(assignPackageId),
      start_date: assignStartDate,
      auto_renew: assignAutoRenew,
      status: "Active",
      collected_amount: collectedAmtVal,
      payment_method: assignPaymentMethod,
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
        showToast("Athletic package assigned successfully! Dues record generated.", "success");
        fetchData();
        setPanelMode(null);
        handlePrintMembershipInvoice(createdMship);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to assign membership.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback
      const mObj = members.find(m => m.id.toString() === assignMemberId);
      const pObj = packages.find(p => p.id.toString() === assignPackageId);
      const trainerObj = trainers.find(t => t.id.toString() === assignTrainerId);
      
      const duration = pObj ? pObj.duration_months : 1;
      const start = new Date(assignStartDate);
      const end = new Date(start.setMonth(start.getMonth() + duration));

      const dummyMbr: Membership = {
        id: Date.now(),
        member: parseInt(assignMemberId),
        member_name: mObj ? `${mObj.first_name} ${mObj.last_name}` : "Athlete",
        member_code: mObj ? mObj.member_code : "MUFI-MEM-XXXX",
        package: parseInt(assignPackageId),
        package_name: pObj ? pObj.package_name : "Gym Package",
        price: pObj ? pObj.price : "0.00",
        start_date: assignStartDate,
        end_date: end.toISOString().split('T')[0],
        auto_renew: assignAutoRenew,
        status: "Active",
        assigned_trainer: assignTrainerId ? parseInt(assignTrainerId) : undefined,
        assigned_trainer_name: trainerObj ? `${trainerObj.first_name} ${trainerObj.last_name}` : "None"
      };

      setMemberships([dummyMbr, ...memberships]);

      // Create dummy Pending due
      const dummyDue: Due = {
        id: Date.now() + 1,
        membership: dummyMbr.id,
        member_name: dummyMbr.member_name,
        member_code: dummyMbr.member_code,
        package_name: dummyMbr.package_name,
        due_date: assignStartDate,
        amount_due: outstandingDue.toFixed(2),
        amount_paid: collectedAmtVal.toFixed(2),
        status: collectedAmtVal >= outstandingDue ? "Paid" : "Pending"
      };
      setDues([dummyDue, ...dues]);

      showToast("Offline: Assignment committed in local session.", "success");
      setPanelMode(null);
      handlePrintMembershipInvoice(dummyMbr);
    }
  };

  const handleSubmitCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDue) return;

    const outstanding = parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid);
    const collectAmtVal = parseFloat(collectAmount);

    if (collectAmtVal > outstanding) {
      showToast("Collected amount cannot exceed outstanding due of ₹" + outstanding.toFixed(2), "error");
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
      payment_method: collectPaymentMethod
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/dues/${selectedDue.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Payment collection recorded. Systems synchronized.", "success");
        fetchData();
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

  const handleOpenCancel = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this contract? Access gates will be closed immediately.")) return;

    try {
      const mbr = memberships.find(m => m.id === id);
      if (!mbr) return;

      const payload = {
        member: mbr.member,
        package: mbr.package,
        start_date: mbr.start_date,
        end_date: mbr.end_date,
        auto_renew: false,
        status: "Cancelled"
      };

      const res = await fetch(`http://127.0.0.1:8000/api/memberships/${id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Membership contract has been cancelled.", "success");
        fetchData();
      }
    } catch (err) {
      console.error(err);
      setMemberships(memberships.map(m => m.id === id ? { ...m, status: "Cancelled", auto_renew: false } : m));
      showToast("Offline: Contract cancelled in memory.", "success");
    }
  };

  const getLiveRenewalCalculationValues = () => {
    let subtotal = 0;
    if (renewAssignmentType === "preset") {
      const pkg = packages.find(p => p.id.toString() === renewPackageId);
      subtotal = pkg ? parseFloat(pkg.price) : 0;
    } else {
      subtotal = parseFloat(renewCustomPrice || "0") || 0;
    }

    const fees = parseFloat(renewAdmissionFees || "0") || 0;

    let offerDisc = 0;
    if (renewAssignmentType === "preset" && renewSelectedOfferId) {
      const off = offers.find(o => o.id.toString() === renewSelectedOfferId);
      if (off) {
        offerDisc = (subtotal * parseFloat(off.discount_percentage)) / 100;
      }
    }

    let promoDisc = 0;
    if (renewSelectedPromoId) {
      const pr = promos.find(p => p.id.toString() === renewSelectedPromoId);
      if (pr) {
        promoDisc = parseFloat(pr.discount_amount);
      }
    }

    const totalDiscount = offerDisc + promoDisc;
    const netTotal = Math.max(0, subtotal + fees - totalDiscount);

    return { subtotal, fees, totalDiscount, netTotal };
  };

  const renewCalcs = getLiveRenewalCalculationValues();

  const handleOpenRenew = (membership: Membership) => {
    setSelectedMembershipForRenewal(membership);
    const activePackages = packages.filter(p => p.status === "Active");
    setRenewPackageId(membership.package?.toString() || (activePackages.length > 0 ? activePackages[0].id.toString() : ""));
    const nextDay = new Date(membership.end_date);
    nextDay.setDate(nextDay.getDate() + 1);
    const today = new Date();
    const startStr = nextDay > today ? nextDay.toISOString().split('T')[0] : today.toISOString().split('T')[0];
    setRenewStartDate(startStr);
    setRenewAutoRenew(membership.auto_renew);
    setRenewAssignmentType("preset");
    setRenewSelectedOfferId("");
    setRenewCustomMonths(1);
    setRenewCustomPrice("");
    setRenewAdmissionFees("0.00");
    setRenewSelectedPromoId("");
    setRenewPaymentMethod("Cash");
    setRenewCollectedAmount("");
    setRenewTrainerId(membership.assigned_trainer?.toString() || "");
    setPanelMode("renew_mbr");
  };

  const handleSubmitRenewal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMembershipForRenewal) return;

    // Fetch Base Price
    let basePrice = 0;
    let customMbrDuration = null;
    let customMbrPrice = null;

    if (renewAssignmentType === "preset") {
      const pkg = packages.find(p => p.id.toString() === renewPackageId);
      basePrice = pkg ? parseFloat(pkg.price) : 0;
    } else {
      basePrice = parseFloat(renewCustomPrice || "0");
      customMbrDuration = renewCustomMonths;
      customMbrPrice = basePrice.toFixed(2);
    }

    // Dynamic calculations of offsets
    let discAmount = 0;
    if (renewAssignmentType === "preset" && renewSelectedOfferId) {
      const off = offers.find(o => o.id.toString() === renewSelectedOfferId);
      if (off) {
        discAmount += (basePrice * parseFloat(off.discount_percentage)) / 100;
      }
    }

    if (renewSelectedPromoId) {
      const pr = promos.find(p => p.id.toString() === renewSelectedPromoId);
      if (pr) {
        discAmount += parseFloat(pr.discount_amount);
      }
    }

    const netTotalVal = Math.max(0, basePrice + (parseFloat(renewAdmissionFees || "0") || 0) - discAmount);
    const collectedAmtVal = renewCollectedAmount === "" ? netTotalVal : parseFloat(renewCollectedAmount);

    if (collectedAmtVal > netTotalVal) {
      showToast("Collected amount cannot exceed total outstanding due of ₹" + netTotalVal.toFixed(2), "error");
      return;
    }

    try {
      const expirePayload = {
        member: selectedMembershipForRenewal.member,
        package: selectedMembershipForRenewal.package,
        start_date: selectedMembershipForRenewal.start_date,
        end_date: selectedMembershipForRenewal.end_date,
        auto_renew: false,
        status: "Expired"
      };

      await fetch(`http://127.0.0.1:8000/api/memberships/${selectedMembershipForRenewal.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expirePayload)
      });
    } catch (err) {
      console.warn("Failed to expire old membership in backend", err);
    }

    const payload = {
      member: selectedMembershipForRenewal.member,
      package: renewAssignmentType === "preset" ? parseInt(renewPackageId) : null,
      custom_price: customMbrPrice,
      custom_duration_months: customMbrDuration,
      admission_fees: parseFloat(renewAdmissionFees).toFixed(2),
      discount_amount: discAmount.toFixed(2),
      start_date: renewStartDate,
      auto_renew: false,
      status: "Active",
      collected_amount: collectedAmtVal,
      payment_method: renewPaymentMethod,
      assigned_trainer: renewTrainerId ? parseInt(renewTrainerId) : null,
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
        showToast("Membership renewed successfully! Demand logged in Financial Dues.", "success");
        fetchData();
        setPanelMode(null);
        handlePrintMembershipInvoice(createdMship);
      } else {
        const errs = await res.json();
        showToast(JSON.stringify(errs) || "Failed to renew membership.", "error");
      }
    } catch (err) {
      console.error(err);
      
      const updatedMemberships = memberships.map(m => 
        m.id === selectedMembershipForRenewal.id ? { ...m, status: "Expired" } : m
      );
      
      const mObj = members.find(mbr => mbr.id === selectedMembershipForRenewal.member);
      const pObj = packages.find(p => p.id.toString() === renewPackageId);
      const trainerObj = trainers.find(t => t.id.toString() === renewTrainerId);
      
      const duration = renewAssignmentType === "preset"
        ? (pObj ? pObj.duration_months : 1)
        : renewCustomMonths;
      const start = new Date(renewStartDate);
      const end = new Date(start.setMonth(start.getMonth() + duration));

      const dummyMbr: Membership = {
        id: Date.now(),
        member: selectedMembershipForRenewal.member,
        member_name: mObj ? `${mObj.first_name} ${mObj.last_name}` : "Athlete",
        member_code: mObj ? mObj.member_code : "MUFI-MEM-XXXX",
        package: renewAssignmentType === "preset" ? parseInt(renewPackageId) : 0,
        package_name: renewAssignmentType === "preset" ? (pObj ? pObj.package_name : "Gym Package") : "Custom Package",
        price: basePrice.toFixed(2),
        start_date: renewStartDate,
        end_date: end.toISOString().split('T')[0],
        auto_renew: false,
        status: "Active",
        custom_price: customMbrPrice || undefined,
        custom_duration_months: customMbrDuration || undefined,
        admission_fees: parseFloat(renewAdmissionFees).toFixed(2),
        discount_amount: discAmount.toFixed(2),
        assigned_trainer: renewTrainerId ? parseInt(renewTrainerId) : undefined,
        assigned_trainer_name: trainerObj ? `${trainerObj.first_name} ${trainerObj.last_name}` : "None"
      };

      setMemberships([dummyMbr, ...updatedMemberships]);

      const dummyDue: Due = {
        id: Date.now() + 1,
        membership: dummyMbr.id,
        member_name: dummyMbr.member_name,
        member_code: dummyMbr.member_code,
        package_name: dummyMbr.package_name,
        due_date: renewStartDate,
        amount_due: netTotalVal.toFixed(2),
        amount_paid: collectedAmtVal.toFixed(2),
        status: collectedAmtVal >= netTotalVal ? "Paid" : "Pending"
      };
      setDues([dummyDue, ...dues]);

      showToast("Offline: Membership renewed locally in session.", "success");
      setPanelMode(null);
      handlePrintMembershipInvoice(dummyMbr);
    }
  };

  // Simulating sending reminders
  const handleSendReminder = (name: string) => {
    showToast(`SMS & Email due reminder alerts pushed to ${name.toUpperCase()} successfully.`, "success");
  };

  const handleOpenEditMembership = (mship: Membership) => {
    setSelectedMembership(mship);
    setEditStartDate(mship.start_date);
    setEditEndDate(mship.end_date);
    setEditAutoRenew(mship.auto_renew);
    setEditStatus(mship.status);

    const mDetails = members.find(mbr => mbr.id === mship.member);
    if (mDetails) {
      setFirstName(mDetails.first_name);
      setLastName(mDetails.last_name);
      setGender(mDetails.gender || "Male");
      setDob(mDetails.date_of_birth || "");
      setMobile(mDetails.mobile_number || "");
      setEmail(mDetails.email || "");
      setAddress(mDetails.address || "");
      setOccupation(mDetails.occupation || "");
      setEmergencyContact(mDetails.emergency_contact || "");
      setJoiningDate(mDetails.joining_date || "");
      setMemberStatus(mDetails.status || "Active");
      setHeight(mDetails.height || "");
      setWeight(mDetails.weight || "");
      setFitnessGoal(mDetails.fitness_goal || "Muscle Gain");
      setProfilePicture(mDetails.profile_picture || "");
    } else {
      setFirstName("");
      setLastName("");
      setGender("Male");
      setDob("");
      setMobile("");
      setEmail("");
      setAddress("");
      setOccupation("");
      setEmergencyContact("");
      setJoiningDate("");
      setMemberStatus("Active");
      setHeight("");
      setWeight("");
      setFitnessGoal("Muscle Gain");
      setProfilePicture("");
    }
    setPanelMode("edit_mship");
  };

  const handleOpenAssignPT = (mship: Membership) => {
    const validTrainers = trainers.filter(t => t.first_name.toUpperCase() !== "ALL");
    setPtAssignMember(mship);
    setPtTrainerId(validTrainers.length > 0 ? validTrainers[0].id.toString() : "");
    setPtStartDate(new Date().toISOString().split('T')[0]);
    setPtEndDate("");
    setPtAmount("");
    setPtCollectedAmount("");
    setAssignPTModalOpen(true);
    setOpenActionId(null);
  };

  const handleSubmitAssignPT = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ptAssignMember) return;

    const payload = {
      member: ptAssignMember.member,
      trainer: parseInt(ptTrainerId),
      start_date: ptStartDate,
      end_date: ptEndDate,
      amount_total: ptAmount || "0.00",
      collected_amount: ptCollectedAmount || "0.00",
      payment_method: "Cash",
      payment_handler: currentUser?.username || "Admin",
      status: "Active"
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/personal-training-assignments/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast("Personal Trainer successfully assigned to athlete!", "success");
        setAssignPTModalOpen(false);
      } else {
        const err = await res.json();
        showToast("Failed to assign PT: " + JSON.stringify(err), "error");
      }
    } catch (e) {
      showToast("Offline mode: PT Assignment failed.", "error");
      setAssignPTModalOpen(false);
    }
  };

  const handleOpenViewMembership = (mship: Membership) => {
    setSelectedMembership(mship);
    setPanelMode("view_mship");
  };

  const handleSubmitEditMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMembership) return;

    const memberPayload = {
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
      status: memberStatus,
      height: height || undefined,
      weight: weight || undefined,
      fitness_goal: fitnessGoal || undefined,
      profile_picture: profilePicture || undefined
    };

    const membershipPayload = {
      member: selectedMembership.member,
      package: selectedMembership.package,
      custom_price: selectedMembership.custom_price,
      custom_duration_months: selectedMembership.custom_duration_months,
      admission_fees: selectedMembership.admission_fees,
      discount_amount: selectedMembership.discount_amount,
      start_date: editStartDate,
      end_date: editEndDate,
      auto_renew: editAutoRenew,
      status: editStatus
    };

    try {
      // Step A. Update Member basic details
      const memberRes = await fetch(`http://127.0.0.1:8000/api/members/${selectedMembership.member}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberPayload)
      });

      if (!memberRes.ok) {
        const errs = await memberRes.json();
        showToast("Failed to update athlete details: " + (JSON.stringify(errs) || ""), "error");
        return;
      }

      // Step B. Update Membership contract details
      const membershipRes = await fetch(`http://127.0.0.1:8000/api/memberships/${selectedMembership.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(membershipPayload)
      });

      if (membershipRes.ok) {
        showToast("Athlete profile & membership parameters updated successfully.", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errs = await membershipRes.json();
        showToast("Athlete details saved, but membership update failed: " + (JSON.stringify(errs) || ""), "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback: update local session states
      const updatedMemberName = `${firstName} ${lastName}`;
      setMembers(members.map(mbr => mbr.id === selectedMembership.member ? { ...mbr, ...memberPayload, profile_picture: profilePicture || undefined } : mbr));
      setMemberships(memberships.map(ms => ms.id === selectedMembership.id ? { 
        ...ms, 
        member_name: updatedMemberName,
        member_gender: gender,
        start_date: editStartDate, 
        end_date: editEndDate, 
        auto_renew: editAutoRenew, 
        status: editStatus 
      } : ms));
      showToast("Offline: Profile & membership parameters updated in local memory.", "success");
      setPanelMode(null);
    }
  };

  // Filter lists
  const filteredPackages = packages.filter(p => p.package_name.toLowerCase().includes(packageSearch.toLowerCase()));
  
  const filteredActiveMemberships = memberships.filter(m => {
    // Only show active memberships
    if (m.status !== "Active") return false;

    // 1. Search Query filter
    const query = packageSearch.toLowerCase();
    const name = m.member_name?.toLowerCase() || "";
    const pName = m.package_name?.toLowerCase() || "";
    const mCode = m.member_code?.toLowerCase() || "";
    const matchesSearch = name.includes(query) || pName.includes(query) || mCode.includes(query);
    
    if (!matchesSearch) return false;
    
    // 2. Package filter
    if (packageFilter !== "All" && m.package_name !== packageFilter) {
      return false;
    }
    
    // 3. Gender filter
    if (genderFilter !== "All") {
      const mGender = m.member_gender || members.find(mbr => mbr.id === m.member)?.gender || "";
      if (mGender.toLowerCase() !== genderFilter.toLowerCase()) {
        return false;
      }
    }
    
    return true;
  });

  const filteredRenewals = memberships.filter(m => {
    if (m.status === "Cancelled") return false;

    // Check if the member has another active membership
    const hasActiveMembership = memberships.some(other => other.member === m.member && other.status === "Active" && other.id !== m.id);
    if (hasActiveMembership) return false;

    // We only want to inspect the most recently updated/latest membership of the member to avoid duplicate rows
    const memberMemberships = memberships.filter(other => other.member === m.member && other.status !== "Cancelled");
    const latestMembership = memberMemberships.reduce((prev, current) => {
      return (new Date(prev.end_date) > new Date(current.end_date)) ? prev : current;
    }, m);
    if (latestMembership.id !== m.id) return false;

    // Calculate diffDays
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(m.end_date);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Expiry within 15 days in future or expired within last 15 days
    const matchesExpiry = diffDays >= -15 && diffDays <= 15;
    if (!matchesExpiry) return false;

    const query = renewalSearch.toLowerCase();
    const name = m.member_name?.toLowerCase() || "";
    const pName = m.package_name?.toLowerCase() || "";
    const mCode = m.member_code?.toLowerCase() || "";
    return name.includes(query) || pName.includes(query) || mCode.includes(query);
  });

  const filteredInactiveMembers = memberships.filter(m => {
    if (m.status === "Cancelled") return false;

    // Check if the member has another active membership
    const hasActiveMembership = memberships.some(other => other.member === m.member && other.status === "Active" && other.id !== m.id);
    if (hasActiveMembership) return false;

    // We only want to inspect the most recently updated/latest membership of the member
    const memberMemberships = memberships.filter(other => other.member === m.member && other.status !== "Cancelled");
    const latestMembership = memberMemberships.reduce((prev, current) => {
      return (new Date(prev.end_date) > new Date(current.end_date)) ? prev : current;
    }, m);
    if (latestMembership.id !== m.id) return false;

    // Calculate diffDays
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(m.end_date);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Expired for more than 15 days
    const isInactive = diffDays < -15;
    if (!isInactive) return false;

    const query = inactiveSearch.toLowerCase();
    const name = m.member_name?.toLowerCase() || "";
    const pName = m.package_name?.toLowerCase() || "";
    const mCode = m.member_code?.toLowerCase() || "";
    return name.includes(query) || pName.includes(query) || mCode.includes(query);
  });

  const inactiveCount = filteredInactiveMembers.length;
  const coldAccountsCount = memberships.filter(m => {
    if (m.status === "Cancelled") return false;
    const hasActive = memberships.some(other => other.member === m.member && other.status === "Active");
    if (hasActive) return false;
    
    const memberMemberships = memberships.filter(other => other.member === m.member && other.status !== "Cancelled");
    const latestMembership = memberMemberships.reduce((prev, current) => {
      return (new Date(prev.end_date) > new Date(current.end_date)) ? prev : current;
    }, m);
    if (latestMembership.id !== m.id) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(m.end_date);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays < -30;
  }).length;

  if (loading) {
    return <GymLoader message="SYNCING MEMBERSHIPS CONFIG" />;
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
        
        {/* Title Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND ATHLETES CONTRACT OPERATIONS
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              MEMBERSHIP MANAGEMENT
            </h1>
          </div>
        </div>

        {/* Dynamic sub navigation tabs */}
        <div className="flex space-x-1 border-b border-zinc-900/60 pb-px mb-8 select-none">
          <button 
            onClick={() => setActiveTab("packages")}
            className={`px-6 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "packages" 
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5" 
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Medal className="w-4.5 h-4.5" />
            <span>Gym Members</span>
          </button>

          <button 
            onClick={() => setActiveTab("renewals")}
            className={`px-6 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "renewals" 
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5" 
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Calendar className="w-4.5 h-4.5" />
            <span>RENEWAL</span>
          </button>

          <button 
            onClick={() => setActiveTab("inactive")}
            className={`px-6 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "inactive" 
                ? "border-[#38bdf8] text-[#38bdf8] bg-[#38bdf8]/5" 
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <UserX className="w-4.5 h-4.5" />
            <span>INACTIVE MEMBERS</span>
          </button>
        </div>

        {/* Tab content 1: Active Contracts List (previously Packages) */}
        {activeTab === "packages" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-full max-w-sm relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={packageSearch}
                  onChange={(e) => { setPackageSearch(e.target.value); setCurrentPageActive(1); }}
                  placeholder="Search memberships..."
                  className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
                />
              </div>

              {/* Package filter selection */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Package:</span>
                <select
                  value={packageFilter}
                  onChange={(e) => setPackageFilter(e.target.value)}
                  className="bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 rounded-lg py-2.5 px-3 text-xs text-zinc-300 outline-none cursor-pointer"
                >
                  <option value="All">All Packages</option>
                  {packages.map(p => (
                    <option key={p.id} value={p.package_name}>{p.package_name}</option>
                  ))}
                </select>
              </div>

              {/* Gender filter selection */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Gender:</span>
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 rounded-lg py-2.5 px-3 text-xs text-zinc-300 outline-none cursor-pointer"
                >
                  <option value="All">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[1150px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6 w-[80px] text-center">PHOTO</th>
                    <th className="py-4 px-6">ATHLETE</th>
                    <th className="py-4 px-6">PHONE</th>
                    <th className="py-4 px-6">PACKAGE ATTACHED</th>
                    <th className="py-4 px-6 font-mono">RATE PRICE</th>
                    <th className="py-4 px-6">START DATE</th>
                    <th className="py-4 px-6">EXPIRY DATE</th>
                    <th className="py-4 px-6">STATUS</th>
                    <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                  {(() => {
                    const totalActivePages = Math.ceil(filteredActiveMemberships.length / itemsPerPage) || 1;
                    const paginated = filteredActiveMemberships.slice(
                      (currentPageActive - 1) * itemsPerPage,
                      currentPageActive * itemsPerPage
                    );
                    
                    return paginated.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-zinc-400 uppercase tracking-widest font-medium text-[10px]">
                          No active gym membership contracts registered matching the filters.
                        </td>
                      </tr>
                    ) : (
                      paginated.map(m => {
                        const mDetails = members.find(mbr => mbr.id === m.member);
                        return (
                          <tr key={m.id} className="hover:bg-zinc-900/20 hover:text-white transition-all">
                            <td className="py-4.5 px-6">
                              <div className="flex justify-center">
                                <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                                  <div className="w-12 h-12 rounded-full overflow-hidden border border-zinc-800 bg-zinc-900 flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                                    {mDetails?.profile_picture ? (
                                      <img src={mDetails.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-xs font-black text-black uppercase">
                                        {m.member_name ? m.member_name[0].toUpperCase() : "A"}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4.5 px-6">
                              <span className="font-bold block text-zinc-200 uppercase">{m.member_name}</span>
                              <span className="font-mono text-[9px] text-[#38bdf8] font-bold block mt-0.5">{m.member_code}</span>
                            </td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">
                              {mDetails?.mobile_number || "—"}
                            </td>
                            <td className="py-4.5 px-6 font-semibold uppercase text-zinc-300">{m.package_name}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">
                              {m.price ? `₹${parseFloat(m.price).toFixed(2)}` : "CUSTOM RATE"}
                            </td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.start_date}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.end_date}</td>
                            <td className="py-4.5 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                                m.status === "Active" 
                                  ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                                  : m.status === "Expired" 
                                  ? "bg-red-950/40 border border-red-800/30 text-[#38bdf8]" 
                                  : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${m.status === "Active" ? "bg-emerald-400 animate-ping" : m.status === "Expired" ? "bg-[#38bdf8]" : "bg-zinc-600"}`} />
                                {m.status}
                              </span>
                            </td>
                            <td className="py-4.5 px-6 text-right pr-6 space-x-2 relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenActionId(openActionId === m.id ? null : m.id);
                                }}
                                className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded cursor-pointer inline-flex items-center"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              
                              {openActionId === m.id && (
                                <div className="absolute right-12 top-10 w-40 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 overflow-hidden text-left flex flex-col p-1 animate-in fade-in zoom-in duration-200">
                                   <button 
                                    onClick={(e) => { e.stopPropagation(); setOpenActionId(null); handleOpenViewMembership(m); }}
                                    className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-[#38bdf8] hover:bg-zinc-900 rounded-md transition-colors w-full text-left flex items-center gap-2 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View</span>
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setOpenActionId(null); handleOpenEditMembership(m); }}
                                    className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-[#38bdf8] hover:bg-zinc-900 rounded-md transition-colors w-full text-left flex items-center gap-2 cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <div className="w-full h-px bg-zinc-800 my-1"></div>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleOpenAssignPT(m); }}
                                    className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#38bdf8] hover:bg-[#38bdf8]/10 rounded-md transition-colors w-full text-left flex items-center gap-2 cursor-pointer"
                                  >
                                    <Dumbbell className="w-3.5 h-3.5" />
                                    <span>Assign PT</span>
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    );
                  })()}
                </tbody>
              </table>

              {/* Pagination Controls */}
              {(() => {
                const totalActivePages = Math.ceil(filteredActiveMemberships.length / itemsPerPage) || 1;
                return filteredActiveMemberships.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950/80 border-t border-zinc-900 p-4.5 text-zinc-400">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                      SHOWING {(currentPageActive - 1) * itemsPerPage + 1} TO {Math.min(currentPageActive * itemsPerPage, filteredActiveMemberships.length)} OF {filteredActiveMemberships.length} ACTIVE CONTRACTS LISTED
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={currentPageActive === 1}
                        onClick={() => setCurrentPageActive(prev => Math.max(1, prev - 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-zinc-300" />
                      </button>
                      {Array.from({ length: totalActivePages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPageActive(page)}
                          className={`w-9 h-9 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${currentPageActive === page
                            ? "bg-[#38bdf8] border-none text-black shadow-md shadow-amber-500/20"
                            : "border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-zinc-400"
                            }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        disabled={currentPageActive === totalActivePages}
                        onClick={() => setCurrentPageActive(prev => Math.min(totalActivePages, prev + 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-zinc-300" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab content 2: Renewals */}
        {activeTab === "renewals" && (
          <div className="space-y-6">
            <div className="w-full max-w-sm relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={renewalSearch}
                onChange={(e) => { setRenewalSearch(e.target.value); setCurrentPageRenewals(1); }}
                placeholder="Search by athlete name, code, or package..."
                className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
              />
            </div>

            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[1150px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6 w-[80px] text-center">PHOTO</th>
                    <th className="py-4 px-6">ATHLETE</th>
                    <th className="py-4 px-6">PHONE</th>
                    <th className="py-4 px-6">PACKAGE ATTACHED</th>
                    <th className="py-4 px-6 font-mono">PRICE</th>
                    <th className="py-4 px-6">START DATE</th>
                    <th className="py-4 px-6">EXPIRY DATE</th>
                    <th className="py-4 px-6">STATUS</th>
                    <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                  {(() => {
                    const totalRenewalPages = Math.ceil(filteredRenewals.length / itemsPerPage) || 1;
                    const paginated = filteredRenewals.slice(
                      (currentPageRenewals - 1) * itemsPerPage,
                      currentPageRenewals * itemsPerPage
                    );
                    
                    return paginated.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-zinc-400 uppercase tracking-widest font-medium text-[10px]">
                          No registered membership assignments found matching the search.
                        </td>
                      </tr>
                    ) : (
                      paginated.map(m => {
                        const mDetails = members.find(mbr => mbr.id === m.member);
                        return (
                          <tr key={m.id} className="hover:bg-zinc-900/20 hover:text-white transition-all">
                            <td className="py-4.5 px-6">
                              <div className="flex justify-center">
                                <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                                  <div className="w-12 h-12 rounded-full overflow-hidden border border-zinc-800 bg-zinc-900 flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                                    {mDetails?.profile_picture ? (
                                      <img src={mDetails.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-xs font-black text-black uppercase">
                                        {m.member_name ? m.member_name[0].toUpperCase() : "A"}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4.5 px-6">
                              <span className="font-bold block text-zinc-200 uppercase">{m.member_name}</span>
                              <span className="font-mono text-[9px] text-[#38bdf8] font-bold block mt-0.5">{m.member_code}</span>
                            </td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">
                              {mDetails?.mobile_number || "—"}
                            </td>
                            <td className="py-4.5 px-6 font-semibold uppercase text-zinc-300">{m.package_name}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">₹{parseFloat(m.price || "0.00").toFixed(2)}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.start_date}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.end_date}</td>
                            <td className="py-4.5 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                                m.status === "Active" 
                                  ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                                  : m.status === "Expired" 
                                  ? "bg-red-950/40 border border-red-800/30 text-[#38bdf8]" 
                                  : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${m.status === "Active" ? "bg-emerald-400 animate-ping" : m.status === "Expired" ? "bg-[#38bdf8]" : "bg-zinc-600"}`} />
                                {m.status}
                              </span>
                            </td>
                            <td className="py-4.5 px-6 text-right pr-6 space-x-2">
                              <button 
                                onClick={() => handleSendReminder(m.member_name || "Athlete")}
                                className="px-2.5 py-1.5 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-white rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                              >
                                REMIND
                              </button>
                              <button 
                                onClick={() => handleOpenRenew(m)}
                                className="px-2.5 py-1.5 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                              >
                                RENEW
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    );
                  })()}
                </tbody>
              </table>

              {/* Pagination Controls */}
              {(() => {
                const totalRenewalPages = Math.ceil(filteredRenewals.length / itemsPerPage) || 1;
                return filteredRenewals.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950/80 border-t border-zinc-900 p-4.5 text-zinc-400">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                      SHOWING {(currentPageRenewals - 1) * itemsPerPage + 1} TO {Math.min(currentPageRenewals * itemsPerPage, filteredRenewals.length)} OF {filteredRenewals.length} RENEWALS DETECTED
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={currentPageRenewals === 1}
                        onClick={() => setCurrentPageRenewals(prev => Math.max(1, prev - 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-zinc-300" />
                      </button>
                      {Array.from({ length: totalRenewalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPageRenewals(page)}
                          className={`w-9 h-9 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${currentPageRenewals === page
                            ? "bg-[#38bdf8] border-none text-black shadow-md shadow-amber-500/20"
                            : "border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-zinc-400"
                            }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        disabled={currentPageRenewals === totalRenewalPages}
                        onClick={() => setCurrentPageRenewals(prev => Math.min(totalRenewalPages, prev + 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-zinc-300" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab content 3: Inactive Members */}
        {activeTab === "inactive" && (
          <div className="space-y-6">
            
            {/* Reports Metric Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-red-950/20 border border-[#38bdf8]/10 flex items-center justify-center text-[#38bdf8]">
                  <UserX className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">INACTIVE ATHLETES</span>
                  <h3 className="text-xl font-black text-[#38bdf8] font-mono block mt-0.5 uppercase">
                    {inactiveCount} MEMBERS
                  </h3>
                </div>
              </div>

              <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-amber-950/10 border border-[#38bdf8]/10 flex items-center justify-center text-[#38bdf8]">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">COLD ACCOUNTS (&gt;30D)</span>
                    <h3 className="text-xl font-black text-white font-mono block mt-0.5 uppercase">
                      {coldAccountsCount} MEMBERS
                    </h3>
                </div>
              </div>

              <div className="glassmorphism rounded-2xl p-5 border border-zinc-900/60 flex items-center gap-4 relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-emerald-950/20 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 tracking-widest block uppercase font-bold">REJOINING POTENTIAL</span>
                  <h3 className="text-xl font-black text-emerald-400 block mt-0.5 uppercase">
                    {inactiveCount} RECOVERABLE
                  </h3>
                </div>
              </div>

            </div>

            <div className="flex justify-between items-center gap-4 pt-4">
              <div className="w-full max-w-sm relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={inactiveSearch}
                  onChange={(e) => { setInactiveSearch(e.target.value); setCurrentPageInactive(1); }}
                  placeholder="Search inactive athletes..."
                  className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
                />
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <table className="w-full border-collapse text-left min-w-[1150px] text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                    <th className="py-4 px-6 w-[80px] text-center">PHOTO</th>
                    <th className="py-4 px-6">ATHLETE</th>
                    <th className="py-4 px-6">PHONE</th>
                    <th className="py-4 px-6">LAST PACKAGE ATTACHED</th>
                    <th className="py-4 px-6 font-mono">RATE PRICE</th>
                    <th className="py-4 px-6">START DATE</th>
                    <th className="py-4 px-6">EXPIRY DATE</th>
                    <th className="py-4 px-6 font-mono">DAYS ELAPSED</th>
                    <th className="py-4 px-6">STATUS</th>
                    <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                  {(() => {
                    const totalInactivePages = Math.ceil(filteredInactiveMembers.length / itemsPerPage) || 1;
                    const paginated = filteredInactiveMembers.slice(
                      (currentPageInactive - 1) * itemsPerPage,
                      currentPageInactive * itemsPerPage
                    );
                    
                    return paginated.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-zinc-400 uppercase tracking-widest font-medium text-[10px]">
                          No inactive gym memberships logged in database matching search parameters.
                        </td>
                      </tr>
                    ) : (
                      paginated.map(m => {
                        const mDetails = members.find(mbr => mbr.id === m.member);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const expiry = new Date(m.end_date);
                        expiry.setHours(0, 0, 0, 0);
                        const diffTime = expiry.getTime() - today.getTime();
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        const daysElapsed = Math.abs(diffDays);

                        return (
                          <tr key={m.id} className="hover:bg-zinc-900/20 hover:text-white transition-all">
                            <td className="py-4.5 px-6">
                              <div className="flex justify-center">
                                <div className="relative w-12 h-12 shrink-0 group z-10 hover:z-20">
                                  <div className="w-12 h-12 rounded-full overflow-hidden border border-zinc-800 bg-zinc-900 flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-[2.5] group-hover:z-30 group-hover:shadow-xl group-hover:border-[#38bdf8] origin-center absolute top-0 left-0">
                                    {mDetails?.profile_picture ? (
                                      <img src={mDetails.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full bg-[#38bdf8] flex items-center justify-center text-xs font-black text-black uppercase">
                                        {m.member_name ? m.member_name[0].toUpperCase() : "A"}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4.5 px-6">
                              <span className="font-bold block text-zinc-200 uppercase">{m.member_name}</span>
                              <span className="font-mono text-[9px] text-[#38bdf8] font-bold block mt-0.5">{m.member_code}</span>
                            </td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">
                              {mDetails?.mobile_number || "—"}
                            </td>
                            <td className="py-4.5 px-6 uppercase text-zinc-300 font-semibold">{m.package_name}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">₹{parseFloat(m.price || "0.00").toFixed(2)}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.start_date}</td>
                            <td className="py-4.5 px-6 font-mono text-zinc-400">{m.end_date}</td>
                            <td className="py-4.5 px-6 font-mono text-[#38bdf8] font-black">{daysElapsed} DAYS AGO</td>
                            <td className="py-4.5 px-6">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase bg-red-950/40 border border-red-800/30 text-[#38bdf8]">
                                Expired
                              </span>
                            </td>
                            <td className="py-4.5 px-6 text-right pr-6">
                              <button 
                                onClick={() => handleOpenRenew(m)}
                                className="px-2.5 py-1.5 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 text-zinc-400 hover:text-[#38bdf8] rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1"
                                title="RENEW INACTIVE ATHLETE"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>RENEW</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    );
                  })()}
                </tbody>
              </table>

              {/* Pagination Controls */}
              {(() => {
                const totalInactivePages = Math.ceil(filteredInactiveMembers.length / itemsPerPage) || 1;
                return filteredInactiveMembers.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950/80 border-t border-zinc-900 p-4.5 text-zinc-400">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                      SHOWING {(currentPageInactive - 1) * itemsPerPage + 1} TO {Math.min(currentPageInactive * itemsPerPage, filteredInactiveMembers.length)} OF {filteredInactiveMembers.length} INACTIVE MEMBERS LISTED
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={currentPageInactive === 1}
                        onClick={() => setCurrentPageInactive(prev => Math.max(1, prev - 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-zinc-300" />
                      </button>
                      {Array.from({ length: totalInactivePages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPageInactive(page)}
                          className={`w-9 h-9 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${currentPageInactive === page
                            ? "bg-[#38bdf8] border-none text-black shadow-md shadow-amber-500/20"
                            : "border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-zinc-400"
                            }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        disabled={currentPageInactive === totalInactivePages}
                        onClick={() => setCurrentPageInactive(prev => Math.min(totalInactivePages, prev + 1))}
                        className="p-2 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 disabled:opacity-40 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-zinc-300" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

      </main>

      {/* Unified Slider panel sheets */}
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
              className="w-full max-w-[500px] h-full bg-zinc-950 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create_pkg" ? "SYSTEM CONFIG" : panelMode === "edit_pkg" ? "EDIT CONFIG" : panelMode === "assign_mbr" ? "ASSIGN CONTRACT" : panelMode === "renew_mbr" ? "RENEW CONTRACT" : "FINANCIAL COLLECTION"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create_pkg" ? "ADD GYM PACKAGE" : panelMode === "edit_pkg" ? "EDIT PACKAGE" : panelMode === "assign_mbr" ? "ASSIGN ATHLETE" : panelMode === "renew_mbr" ? "RENEW MEMBERSHIP" : "COLLECT DUES PAYMENT"}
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
                
                {/* A. Create & Edit Package form */}
                {(panelMode === "create_pkg" || panelMode === "edit_pkg") && (
                  <form onSubmit={handleSubmitPackage} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PACKAGE NAME</label>
                      <input
                        type="text"
                        required
                        value={packageName}
                        onChange={(e) => setPackageName(e.target.value)}
                        placeholder="e.g. Strength VIP Gold"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PACKAGE DESCRIPTION</label>
                      <textarea
                        value={packageDesc}
                        onChange={(e) => setPackageDesc(e.target.value)}
                        placeholder="Detail the services and luxury clearances..."
                        rows={3}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">DURATION (MONTHS)</label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={60}
                          value={durationMonths}
                          onChange={(e) => setDurationMonths(parseInt(e.target.value) || 1)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PRICE (INR)</label>
                        <input
                          type="text"
                          required
                          value={packagePrice}
                          onChange={(e) => setPackagePrice(e.target.value)}
                          placeholder="e.g. 150.00"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">STATUS</label>
                      <select
                        value={packageStatus}
                        onChange={(e) => setPackageStatus(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                    >
                      COMMIT PACKAGE DETAILS
                    </button>
                  </form>
                )}

                {/* B. Assign Membership form */}
                {panelMode === "assign_mbr" && (
                  <form onSubmit={handleSubmitAssign} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SELECT REGISTERED MEMBER</label>
                      <select
                        value={assignMemberId}
                        onChange={(e) => setAssignMemberId(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
                      >
                        {members.length === 0 ? (
                          <option value="">No registered athletes found. Register one first!</option>
                        ) : (
                          members.map(m => (
                            <option key={m.id} value={m.id}>{m.first_name} {m.last_name} ({m.member_code})</option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SELECT PACKAGE CONFIG</label>
                      <select
                        value={assignPackageId}
                        onChange={(e) => setAssignPackageId(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
                      >
                        {packages.filter(p => p.status === "Active").length === 0 ? (
                          <option value="">No active packages found.</option>
                        ) : (
                          packages.filter(p => p.status === "Active").map(p => (
                            <option key={p.id} value={p.id}>{p.package_name} (₹{parseFloat(p.price).toFixed(0)} / {p.duration_months} M)</option>
                          ))
                        )}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">START DATE</label>
                      <input
                        type="date"
                        required
                        value={assignStartDate}
                        onChange={(e) => setAssignStartDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      />
                    </div>

                    {/* Assigned Trainer */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">ASSIGNED TRAINER</label>
                      <select
                        value={assignTrainerId}
                        onChange={(e) => setAssignTrainerId(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-350 outline-none cursor-pointer"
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

                    {/* Payment inputs */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">PAYMENT VIA</label>
                        <select
                          value={assignPaymentMethod}
                          onChange={(e) => setAssignPaymentMethod(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-350 outline-none cursor-pointer font-bold"
                        >
                          <option value="Cash">Cash</option>
                          <option value="Gpay">Gpay</option>
                          <option value="Card">Card</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">COLLECTED AMOUNT (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="any"
                          value={assignCollectedAmount}
                          onChange={(e) => setAssignCollectedAmount(e.target.value)}
                          placeholder={(() => {
                            const p = packages.find(pkg => pkg.id.toString() === assignPackageId);
                            return p ? parseFloat(p.price).toFixed(2) : "0.00";
                          })()}
                          className={`w-full bg-zinc-950 border focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-bold ${
                            parseFloat(assignCollectedAmount) > parseFloat(packages.find(pkg => pkg.id.toString() === assignPackageId)?.price || "0") ? "border-[#38bdf8] text-[#38bdf8]" : "border-zinc-850"
                          }`}
                        />
                        {parseFloat(assignCollectedAmount) > parseFloat(packages.find(pkg => pkg.id.toString() === assignPackageId)?.price || "0") && (
                          <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                            CANNOT EXCEED OUTSTANDING DUE OF ₹{parseFloat(packages.find(pkg => pkg.id.toString() === assignPackageId)?.price || "0").toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Live calculations board */}
                    {(() => {
                      const p = packages.find(pkg => pkg.id.toString() === assignPackageId);
                      const basePrice = p ? parseFloat(p.price) : 0;
                      const collected = assignCollectedAmount === "" ? basePrice : (parseFloat(assignCollectedAmount) || 0);
                      const pending = Math.max(0, basePrice - collected);
                      return (
                        <div className="bg-zinc-900/30 border border-zinc-900 p-5 rounded-2xl space-y-3.5">
                          <div className="text-white font-black text-[10px] uppercase tracking-widest pb-1 border-b border-zinc-900 flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-[#38bdf8]" />
                            <span>Live Net Payment Calculations</span>
                          </div>
                          <div className="space-y-2 text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                            <div className="flex justify-between">
                              <span>Base Contract subtotal:</span>
                              <span className="font-mono text-zinc-200 font-extrabold">₹{basePrice.toFixed(2)}</span>
                            </div>
                            <div className="border-t border-zinc-900 pt-2.5 flex justify-between text-xs font-black text-white">
                              <span>TOTAL OUTSTANDING DUE:</span>
                              <span className="font-mono text-white font-bold">₹{basePrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-white font-bold">
                              <span>COLLECTED AMOUNT:</span>
                              <span className="font-mono text-zinc-200">₹{collected.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-[#38bdf8] font-black">
                              <span>PENDING AMOUNT:</span>
                              <span className="font-mono">₹{pending.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    <button
                      type="submit"
                      disabled={members.length === 0 || packages.filter(p => p.status === "Active").length === 0}
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      COMMIT MEMBERSHIP ASSIGNMENT
                    </button>
                  </form>
                )}

                {/* C. Collect Payments form */}
                {panelMode === "collect_due" && selectedDue && (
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
                            selectedDue && parseFloat(collectAmount) > (parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)) ? "border-[#38bdf8] text-[#38bdf8]" : "border-zinc-800"
                          }`}
                        />
                        {selectedDue && parseFloat(collectAmount) > (parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)) && (
                          <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                            CANNOT EXCEED OUTSTANDING BALANCE OF ₹{(parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                    >
                      RECORD COLLECTION TRANSACTION
                    </button>
                  </form>
                )}

                {/* D. Renew Membership form */}
                {panelMode === "renew_mbr" && selectedMembershipForRenewal && (
                  <form onSubmit={handleSubmitRenewal} className="space-y-4">
                    
                    {/* Selected Athlete display summary */}
                    <div className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-xl flex justify-between items-center select-none">
                      <div>
                        <span className="text-[8px] text-zinc-500 font-bold block uppercase tracking-widest">MEMBER NAME</span>
                        <span className="text-xs text-white font-black block uppercase mt-0.5">
                          {selectedMembershipForRenewal.member_name}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] font-bold text-[#38bdf8]">{selectedMembershipForRenewal.member_code}</span>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/40 p-3.5 rounded-lg text-zinc-400 text-[10px] uppercase tracking-wider font-semibold">
                      <span>PREVIOUS PACKAGE: {selectedMembershipForRenewal.package_name} (EXPIRED/EXPIRING: {selectedMembershipForRenewal.end_date})</span>
                    </div>

                    {/* Selection type trigger tabs */}
                    <div className="grid grid-cols-2 gap-2 border-b border-zinc-900 pb-3">
                      <button
                        type="button"
                        onClick={() => setRenewAssignmentType("preset")}
                        className={`py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${renewAssignmentType === "preset"
                          ? "bg-[#38bdf8] text-black shadow-sm"
                          : "bg-zinc-900 text-zinc-400 hover:bg-zinc-850"
                          }`}
                      >
                        SELECT PACKAGE
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenewAssignmentType("custom")}
                        className={`py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${renewAssignmentType === "custom"
                          ? "bg-[#38bdf8] text-black shadow-sm"
                          : "bg-zinc-900 text-zinc-400 hover:bg-zinc-850"
                          }`}
                      >
                        CUSTOM PACKAGE
                      </button>
                    </div>

                    {/* If Preset Package Option is active */}
                    {renewAssignmentType === "preset" && (
                      <div className="space-y-4 animate-fadeIn">
                        <div>
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">SELECT PACKGES</label>
                          <select
                            value={renewPackageId}
                            onChange={(e) => setRenewPackageId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none cursor-pointer"
                          >
                            {packages.filter(p => p.status === "Active").map(p => (
                              <option key={p.id} value={p.id.toString()}>
                                {p.package_name.toUpperCase()} // ₹{parseFloat(p.price).toFixed(0)} ({p.duration_months}M)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">SELECT SPECIAL OFFER</label>
                          <select
                            value={renewSelectedOfferId}
                            onChange={(e) => setRenewSelectedOfferId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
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
                    {renewAssignmentType === "custom" && (
                      <div className="space-y-4 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">CUSTOM DURATION</label>
                            <select
                              value={renewCustomMonths}
                              onChange={(e) => setRenewCustomMonths(parseInt(e.target.value))}
                              className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none cursor-pointer"
                            >
                              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map(m => (
                                <option key={m} value={m}>{m} {m === 1 ? "MONTH" : "MONTHS"}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">CUSTOM CONTRACT AMOUNT (₹)</label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={renewCustomPrice}
                              onChange={(e) => setRenewCustomPrice(e.target.value)}
                              placeholder="e.g. 200.00"
                              className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Shared Admission Fees & Promo codes */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">ADMISSION FEE (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={renewAdmissionFees}
                          onChange={(e) => setRenewAdmissionFees(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">APPLY PROMO COUPON</label>
                        <select
                          value={renewSelectedPromoId}
                          onChange={(e) => setRenewSelectedPromoId(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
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
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">CONTRACT START DATE</label>
                      <input
                        type="date"
                        required
                        value={renewStartDate}
                        onChange={(e) => setRenewStartDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none"
                      />
                    </div>

                    {/* Assigned Trainer */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">ASSIGNED TRAINER</label>
                      <select
                        value={renewTrainerId}
                        onChange={(e) => setRenewTrainerId(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-350 outline-none cursor-pointer font-bold"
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
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">PAYMENT VIA</label>
                        <select
                          value={renewPaymentMethod}
                          onChange={(e) => setRenewPaymentMethod(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-850 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
                        >
                          <option value="Cash">Cash</option>
                          <option value="Gpay">Gpay</option>
                          <option value="Card">Card</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block pl-0.5 mb-1">COLLECTED AMOUNT (₹)</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="any"
                          value={renewCollectedAmount}
                          onChange={(e) => setRenewCollectedAmount(e.target.value)}
                          placeholder={renewCalcs.netTotal.toFixed(2)}
                          className={`w-full bg-zinc-950 border focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none ${
                            parseFloat(renewCollectedAmount) > renewCalcs.netTotal ? "border-[#38bdf8] text-[#38bdf8]" : "border-zinc-850"
                          }`}
                        />
                        {parseFloat(renewCollectedAmount) > renewCalcs.netTotal && (
                          <span className="text-[9px] text-[#38bdf8] font-bold mt-1 block tracking-wider">
                            CANNOT EXCEED OUTSTANDING DUE OF ₹{renewCalcs.netTotal.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Beautiful Live payment calculations board */}
                    <div className="bg-zinc-900/30 border border-zinc-900 p-5 rounded-2xl space-y-3.5">
                      <div className="text-white font-black text-[10px] uppercase tracking-widest pb-1 border-b border-zinc-900 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-[#38bdf8]" />
                        <span>Live Net Payment Calculations</span>
                      </div>

                      <div className="space-y-2 text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                        <div className="flex justify-between">
                          <span>Base Contract subtotal:</span>
                          <span className="font-mono text-zinc-200 font-extrabold">₹{renewCalcs.subtotal.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-emerald-400">
                          <span>Admission Entrance Fee (+):</span>
                          <span className="font-mono font-extrabold">+₹{renewCalcs.fees.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-[#38bdf8]">
                          <span>Applied Campaigns / Coupon discount (-):</span>
                          <span className="font-mono font-extrabold">-₹{renewCalcs.totalDiscount.toFixed(2)}</span>
                        </div>

                        <div className="border-t border-zinc-900 pt-2.5 flex justify-between text-xs font-black text-white">
                          <span>TOTAL OUTSTANDING DUE:</span>
                          <span className="font-mono text-white font-bold">₹{renewCalcs.netTotal.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-white font-bold">
                          <span>COLLECTED AMOUNT:</span>
                          <span className="font-mono text-zinc-200">₹{(renewCollectedAmount === "" ? renewCalcs.netTotal : parseFloat(renewCollectedAmount) || 0).toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between text-[#38bdf8] font-black">
                          <span>PENDING AMOUNT:</span>
                          <span className="font-mono">₹{Math.max(0, renewCalcs.netTotal - (renewCollectedAmount === "" ? renewCalcs.netTotal : parseFloat(renewCollectedAmount) || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Submit payment button */}
                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-450 active:bg-amber-600 text-black rounded-lg py-4 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_12px_rgba(245,158,11,0.2)] flex items-center justify-center gap-2 cursor-pointer mt-8"
                    >
                      <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                      <span>PROCEED PAYMENT & COMPLETED</span>
                    </button>
                  </form>
                )}
                {/* E. View Membership History Logs and Details */}
                {panelMode === "view_mship" && selectedMembership && (
                  <div className="space-y-6 text-zinc-350 select-none">
                    {(() => {
                      const mDetails = members.find(mbr => mbr.id === selectedMembership.member);
                      if (!mDetails) return <p className="text-zinc-500 uppercase text-xs">No profile dossier found in registry.</p>;
                      
                      const bmi = (mDetails.height && mDetails.weight) ? (() => {
                        const h = parseFloat(mDetails.height);
                        const w = parseFloat(mDetails.weight);
                        if (h > 0 && w > 0) return (w / ((h / 100) * (h / 100))).toFixed(2);
                        return null;
                      })() : null;

                      const mHistory = memberships.filter(ms => ms.member === selectedMembership.member);

                      return (
                        <div className="space-y-6">
                          {/* Badge header */}
                          <div className="flex items-center gap-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4">
                            {mDetails.profile_picture ? (
                              <div className="w-14 h-14 rounded-full overflow-hidden border border-zinc-805 bg-zinc-950 flex items-center justify-center shadow-md">
                                <img src={mDetails.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="w-14 h-14 rounded-full bg-[#38bdf8] flex items-center justify-center text-xl font-bold text-black shadow-md shadow-amber-500/20">
                                {mDetails.first_name[0].toUpperCase()}
                              </div>
                            )}
                            <div>
                              <span className="font-mono text-xs text-[#38bdf8] font-bold block tracking-wider mb-0.5">{mDetails.member_code}</span>
                              <h4 className="text-base font-black text-white uppercase">{mDetails.first_name} {mDetails.last_name}</h4>
                            </div>
                          </div>

                          {/* dossier profile attributes */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Gender</span>
                              <span className="text-xs text-zinc-200 font-bold uppercase">{mDetails.gender || "Unspecified"}</span>
                            </div>

                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Date of Birth</span>
                              <span className="text-xs text-zinc-200 font-mono font-bold block">{mDetails.date_of_birth || "Unspecified"}</span>
                            </div>

                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Email Coordinates</span>
                              <span className="text-xs text-zinc-200 font-bold truncate block">{mDetails.email || "Unspecified"}</span>
                            </div>

                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Mobile Line</span>
                              <span className="text-xs text-zinc-200 font-mono font-bold block">{mDetails.mobile_number || "Unspecified"}</span>
                            </div>

                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Occupation</span>
                              <span className="text-xs text-zinc-200 font-bold uppercase">{mDetails.occupation || "Unlisted"}</span>
                            </div>

                            <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                              <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Joining Date</span>
                              <span className="text-xs text-zinc-200 font-mono font-bold block">{mDetails.joining_date || "Unspecified"}</span>
                            </div>
                          </div>

                          {/* Physical Address */}
                          <div className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-xl">
                            <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-0.5">Physical Address</span>
                            <span className="text-xs text-zinc-200 font-bold leading-relaxed block uppercase">{mDetails.address || "Unspecified"}</span>
                          </div>

                          {/* Fitness Assessing biometrics */}
                          <div className="border border-zinc-900 rounded-2xl p-4 bg-zinc-900/20 space-y-3">
                            <div className="flex items-center gap-2 text-white font-black text-[10px] uppercase tracking-widest pb-1.5 border-b border-zinc-900">
                              <Activity className="w-4 h-4 text-[#38bdf8]" />
                              <span>Fitness Biometrics Dossier</span>
                            </div>
                            {(mDetails.height && mDetails.weight) ? (
                              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                <div className="bg-zinc-950 p-2 rounded">
                                  <span className="text-[8px] text-zinc-500 block uppercase">Height</span>
                                  <span className="font-bold font-mono text-zinc-200">{mDetails.height} cm</span>
                                </div>
                                <div className="bg-zinc-950 p-2 rounded">
                                  <span className="text-[8px] text-zinc-500 block uppercase">Weight</span>
                                  <span className="font-bold font-mono text-zinc-200">{mDetails.weight} kg</span>
                                </div>
                                <div className="bg-zinc-950 p-2 rounded">
                                  <span className="text-[8px] text-zinc-500 block uppercase">BMI</span>
                                  <span className="font-bold font-mono text-zinc-200">{bmi || "N/A"}</span>
                                </div>
                              </div>
                            ) : (
                              <p className="text-[10px] text-zinc-500 italic text-center py-1 uppercase">Biometric variables not recorded.</p>
                            )}
                            {mDetails.fitness_goal && (
                              <div>
                                <span className="text-[8px] text-zinc-500 block uppercase mb-1">Target Workout Goal</span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-[#38bdf8] bg-[#38bdf8]/10 border border-[#38bdf8]/15">
                                  {mDetails.fitness_goal}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Emergency Rescue Contact */}
                          <div className="bg-red-950/20 border border-red-900/40 p-3.5 rounded-xl">
                            <span className="text-[8px] text-[#38bdf8] tracking-wider uppercase block mb-0.5 font-bold">Emergency Rescue Contact</span>
                            <span className="text-xs text-red-400 font-bold block uppercase">{mDetails.emergency_contact || "Unspecified"}</span>
                          </div>

                          {/* Membership Transaction History Logs */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-white font-black text-[10px] uppercase tracking-widest pb-1.5 border-b border-zinc-900">
                              <FileText className="w-4 h-4 text-[#38bdf8]" />
                              <span>Membership Transaction History</span>
                            </div>
                            <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                              {mHistory.length === 0 ? (
                                <p className="text-[10px] text-zinc-550 italic uppercase text-center py-2">No historical transaction logs found.</p>
                              ) : (
                                mHistory.map(ms => {
                                  const duesForMs = dues.filter(d => d.membership === ms.id);
                                  const isMsFullyPaid = duesForMs.length > 0 && duesForMs.every(d => d.status === "Paid" || parseFloat(d.amount_paid) >= parseFloat(d.amount_due));
                                  
                                  return (
                                    <div key={ms.id} className="bg-zinc-900/40 border border-zinc-900/60 p-3 rounded-xl flex justify-between items-center text-xs">
                                      <div>
                                        <span className="font-bold text-zinc-200 block uppercase">{ms.package_name || "Custom Contract"}</span>
                                        <span className="text-[9px] text-zinc-500 font-mono block mt-0.5">{ms.start_date} to {ms.end_date}</span>
                                      </div>
                                      <div className="text-right space-y-1">
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                                          ms.status === "Active" 
                                            ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                                            : ms.status === "Expired" 
                                            ? "bg-red-950/40 border border-red-800/30 text-red-400" 
                                            : "bg-zinc-950 border border-zinc-800 text-zinc-500"
                                        }`}>
                                          {ms.status}
                                        </span>
                                        <span className={`block text-[8px] font-bold ${isMsFullyPaid ? "text-emerald-500" : "text-[#38bdf8]"}`}>
                                          {isMsFullyPaid ? "FULLY PAID" : "PENDING DUES"}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* F. Edit Membership parameters */}
                {panelMode === "edit_mship" && selectedMembership && (
                  <form onSubmit={handleSubmitEditMembership} className="space-y-4 text-zinc-300">
                    <div className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-xl space-y-1.5 select-none mb-4">
                      <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">EDITING ATHELETE & CONTRACT FOR</span>
                      <h4 className="text-sm font-bold text-white uppercase">{selectedMembership.member_name}</h4>
                      <p className="text-[9px] text-[#38bdf8] font-mono font-bold tracking-widest uppercase">
                        {selectedMembership.package_name} (₹{parseFloat(selectedMembership.price || "0.00").toFixed(2)})
                      </p>
                    </div>

                    {/* Profile Picture Upload Provision */}
                    <div className="space-y-2 pb-4 border-b border-zinc-900 flex flex-col items-center">
                      <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block self-start pl-0.5 mb-2">ATHLETE AVATAR PROFILE PICTURE</span>
                      <div className="flex items-center gap-4 w-full">
                        {profilePicture ? (
                          <div className="relative w-20 h-20 rounded-full overflow-hidden border border-zinc-800 bg-zinc-950 flex items-center justify-center shadow-md">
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
                          <div className="w-20 h-20 rounded-full border-2 border-dashed border-zinc-800 bg-zinc-950 flex items-center justify-center text-zinc-650 shadow-inner">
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
                            className="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-zinc-800 file:text-[10px] file:font-bold file:uppercase file:bg-zinc-900 file:text-zinc-300 hover:file:bg-zinc-800 cursor-pointer"
                          />
                          <p className="text-[8px] text-zinc-500 uppercase tracking-wider font-sans">SUPPORTED FORMATS: PNG, JPG, WEBP. MAX SIZE: 2MB.</p>
                        </div>
                      </div>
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
                          placeholder="e.g. Bruce"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none uppercase font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">LAST NAME</label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="e.g. Wayne"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none uppercase font-semibold"
                        />
                      </div>
                    </div>

                    {/* Gender and DOB */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">GENDER</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-350 outline-none cursor-pointer font-semibold"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">DATE OF BIRTH</label>
                        <input
                          type="date"
                          required
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none font-semibold"
                        />
                      </div>
                    </div>

                    {/* Mobile and Email */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MOBILE NUMBER</label>
                        <input
                          type="text"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">EMAIL COORDINATES</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. name@gym.com"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                        />
                      </div>
                    </div>

                    {/* Fitness Related Details */}
                    <div className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-4 space-y-4">
                      <div className="flex items-center gap-1.5 text-white font-black text-[10px] uppercase tracking-widest pb-1.5 border-b border-zinc-900">
                        <Scale className="w-4 h-4 text-[#38bdf8]" />
                        <span>Fitness Related Details</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">Height (cm)</label>
                          <input
                            type="number"
                            value={height}
                            onChange={(e) => setHeight(e.target.value)}
                            placeholder="e.g. 180"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2.5 px-4 text-xs text-zinc-200 outline-none font-semibold"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">Weight (kg)</label>
                          <input
                            type="number"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            placeholder="e.g. 75"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2.5 px-4 text-xs text-zinc-200 outline-none font-semibold"
                          />
                        </div>
                      </div>

                      {/* Reactive BMI indicator display box */}
                      {(() => {
                        const bmiVal = calculateBmi(height, weight);
                        if (!bmiVal) return null;
                        const desc = getBmiDescriptor(parseFloat(bmiVal));
                        return (
                          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between">
                            <div>
                              <span className="text-[8px] text-zinc-500 font-bold block uppercase tracking-widest mb-0.5">Computed Body Mass Index (BMI)</span>
                              <span className="text-base font-mono font-black text-white leading-none">{bmiVal}</span>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${desc.color}`}>
                              {desc.text}
                            </span>
                          </div>
                        );
                      })()}

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">Fitness Target Goal</label>
                        <select
                          value={fitnessGoal}
                          onChange={(e) => setFitnessGoal(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-2.5 px-4 text-xs text-zinc-300 outline-none font-bold"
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
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">OCCUPATION</label>
                        <input
                          type="text"
                          value={occupation}
                          onChange={(e) => setOccupation(e.target.value)}
                          placeholder="e.g. Engineer"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">JOINING DATE</label>
                        <input
                          type="date"
                          required
                          value={joiningDate}
                          onChange={(e) => setJoiningDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none font-semibold"
                        />
                      </div>
                    </div>

                    {/* Emergency Contact */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">EMERGENCY RESCUE CONTACT</label>
                      <input
                        type="text"
                        required
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        placeholder="Alfred Pennyworth (+91 98765 43200)"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                      />
                    </div>

                    {/* Address Text Area */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PHYSICAL ADDRESS</label>
                      <textarea
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Full residency coordinates..."
                        rows={3}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-250 outline-none resize-none font-semibold uppercase"
                      />
                    </div>

                    {/* Member status */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MEMBER PROFILE STATUS</label>
                      <select
                        value={memberStatus}
                        onChange={(e) => setMemberStatus(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer font-semibold"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>

                    {/* Membership Contract parameters */}
                    <div className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-4 space-y-4">
                      <div className="flex items-center gap-1.5 text-white font-black text-[10px] uppercase tracking-widest pb-1.5 border-b border-zinc-900">
                        <Calendar className="w-4 h-4 text-[#38bdf8]" />
                        <span>Membership Contract Parameters</span>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CONTRACT START DATE</label>
                        <input
                          type="date"
                          required
                          value={editStartDate}
                          onChange={(e) => setEditStartDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CONTRACT EXPIRY DATE</label>
                        <input
                          type="date"
                          required
                          value={editEndDate}
                          onChange={(e) => setEditEndDate(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MEMBERSHIP CONTRACT STATUS</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer"
                        >
                          <option value="Active">Active</option>
                          <option value="Expired">Expired</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>


                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-8"
                    >
                      COMMIT UPDATE PARAMETERS
                    </button>
                  </form>
                )}

              </div>

            </motion.div>
          </div>
        )}

        {assignPTModalOpen && ptAssignMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setAssignPTModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-zinc-900 bg-zinc-900/20 flex justify-between items-center sticky top-0 z-20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-[#38bdf8]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-white tracking-widest uppercase">ASSIGN PERSONAL TRAINER</h2>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">FOR {ptAssignMember.member_name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setAssignPTModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                <form onSubmit={handleSubmitAssignPT} className="space-y-6">
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SELECT PERSONAL TRAINER</label>
                    <select
                      required
                      value={ptTrainerId}
                      onChange={(e) => setPtTrainerId(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none cursor-pointer font-semibold"
                    >
                      {trainers.filter(t => t.first_name.toUpperCase() !== "ALL").map(t => (
                        <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
                      ))}
                      {trainers.filter(t => t.first_name.toUpperCase() !== "ALL").length === 0 && <option value="" disabled>No trainers available</option>}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">FROM DATE</label>
                      <input
                        type="date"
                        required
                        value={ptStartDate}
                        onChange={(e) => setPtStartDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">TO DATE</label>
                      <input
                        type="date"
                        required
                        value={ptEndDate}
                        onChange={(e) => setPtEndDate(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">TOTAL PT AMOUNT (₹)</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={ptAmount}
                        onChange={(e) => setPtAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 pl-10 pr-4 text-xs text-zinc-200 outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 bg-[#38bdf8]/5 p-4 border border-[#38bdf8]/20 rounded-xl">
                    <label className="text-[9px] text-[#38bdf8] uppercase tracking-widest font-black block pl-0.5">COLLECTED AMOUNT NOW (₹)</label>
                    <div className="relative mt-2">
                      <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#38bdf8]/60" />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={ptCollectedAmount}
                        onChange={(e) => setPtCollectedAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-zinc-950 border border-[#38bdf8]/30 focus:border-[#38bdf8] focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-10 pr-4 text-xs text-amber-400 outline-none font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#38bdf8] hover:bg-amber-400 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer mt-4"
                  >
                    CONFIRM PT ASSIGNMENT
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

      <footer className="border-t border-zinc-900 bg-black/20 text-center py-6 text-[9px] text-zinc-400 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MASTER MIND FITNESS STUDIO // Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a></span>
      </footer>
    </div>
  );
}
