"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Trash2, X, Calendar, 
  Percent, Tag, FileText, CheckCircle, AlertCircle, 
  CreditCard, Eye, EyeOff, Copy, CopyCheck, Package, 
  Settings, Activity, Flame, MessageSquare, ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

// ==========================================
// Interface Types
// ==========================================

interface Package {
  id: number;
  package_name: string;
  description: string;
  duration_months: number;
  price: string;
  status: string;
}

interface Offer {
  id: number;
  offer_name: string;
  discount_percentage: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface PromoCode {
  id: number;
  code: string;
  discount_amount: string;
  expiration_date: string;
  status: string;
}

interface Diet {
  id: number;
  plan_name: string;
  description: string;
  calories_target: number;
  protein_grams: number;
  carbs_grams: number;
  fats_grams: number;
  status: string;
}

interface CommsTemplate {
  id: number;
  template_name: string;
  channel: string; // SMS | Email
  subject: string;
  body_template: string;
  status: string;
}

interface GatewaySetting {
  id: number;
  gateway_name: string; // Stripe | PayPal
  client_id_key: string;
  secret_key: string;
  webhook_secret: string;
  sandbox_mode: boolean;
  status: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<"packages" | "offers" | "promos" | "diets" | "comms" | "gateways">("packages");

  // Roster lists
  const [packages, setPackages] = useState<Package[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [diets, setDiets] = useState<Diet[]>([]);
  const [comms, setComms] = useState<CommsTemplate[]>([]);
  const [gateways, setGateways] = useState<GatewaySetting[]>([]);

  // Search queries
  const [searchQuery, setSearchQuery] = useState("");

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Copy indicator states for coupons
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Secret Key Visibility Toggle states
  const [showSecretMap, setShowSecretMap] = useState<Record<string, boolean>>({});

  // Slide-in Drawers panel mode
  const [panelMode, setPanelMode] = useState<
    null | 
    "create_pkg" | "edit_pkg" | 
    "create_offer" | "edit_offer" | 
    "create_promo" | "edit_promo" | 
    "create_diet" | "edit_diet" | 
    "create_comms" | "edit_comms" |
    "edit_gateway"
  >(null);

  // Selected item tracking
  const [selectedPkg, setSelectedPkg] = useState<Package | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedPromo, setSelectedPromo] = useState<PromoCode | null>(null);
  const [selectedDiet, setSelectedDiet] = useState<Diet | null>(null);
  const [selectedComms, setSelectedComms] = useState<CommsTemplate | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<GatewaySetting | null>(null);

  // ==========================================
  // Form Fields State
  // ==========================================

  // 1. Package fields
  const [pkgName, setPkgName] = useState("");
  const [pkgDesc, setPkgDesc] = useState("");
  const [pkgDuration, setPkgDuration] = useState(1);
  const [pkgPrice, setPkgPrice] = useState("");
  const [pkgStatus, setPkgStatus] = useState("Active");

  // 2. Offer fields
  const [offName, setOffName] = useState("");
  const [offPct, setOffPct] = useState("");
  const [offStart, setOffStart] = useState("");
  const [offEnd, setOffEnd] = useState("");
  const [offStatus, setOffStatus] = useState("Active");

  // 3. Promo Code fields
  const [promoCodeVal, setPromoCodeVal] = useState("");
  const [promoAmt, setPromoAmt] = useState("");
  const [promoExpiry, setPromoExpiry] = useState("");
  const [promoStatus, setPromoStatus] = useState("Active");

  // 4. Diet fields
  const [dietName, setDietName] = useState("");
  const [dietDesc, setDietDesc] = useState("");
  const [dietCal, setDietCal] = useState(2000);
  const [dietProtein, setDietProtein] = useState(150);
  const [dietCarbs, setDietCarbs] = useState(200);
  const [dietFats, setDietFats] = useState(70);
  const [dietStatus, setDietStatus] = useState("Active");

  // 5. Comms Template fields
  const [commsName, setCommsName] = useState("");
  const [commsChannel, setCommsChannel] = useState("Email");
  const [commsSubject, setCommsSubject] = useState("");
  const [commsBody, setCommsBody] = useState("");
  const [commsStatus, setCommsStatus] = useState("Active");

  // 6. Gateway fields (inline updates or drawer)
  const [gatewayClientKey, setGatewayClientKey] = useState("");
  const [gatewaySecretKey, setGatewaySecretKey] = useState("");
  const [gatewayWebhook, setGatewayWebhook] = useState("");
  const [gatewaySandbox, setGatewaySandbox] = useState(true);
  const [gatewayStatus, setGatewayStatus] = useState("Active");

  // ==========================================
  // Toast and Data Fetching
  // ==========================================

  const showToast = (msg: string, type: "success" | "warning" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setToastShow(true);
  };

  const fetchData = async () => {
    try {
      // 1. Packages
      const pkgRes = await fetch("http://127.0.0.1:8000/api/packages/");
      if (pkgRes.ok) setPackages(await pkgRes.json());

      // 2. Offers
      const offRes = await fetch("http://127.0.0.1:8000/api/offers/");
      if (offRes.ok) setOffers(await offRes.json());

      // 3. Promos
      const promoRes = await fetch("http://127.0.0.1:8000/api/promocodes/");
      if (promoRes.ok) setPromos(await promoRes.json());

      // 4. Diets
      const dietRes = await fetch("http://127.0.0.1:8000/api/diets/");
      if (dietRes.ok) setDiets(await dietRes.json());

      // 5. Comms templates
      const commsRes = await fetch("http://127.0.0.1:8000/api/communications/");
      if (commsRes.ok) setComms(await commsRes.json());

      // 6. Gateways
      const gateRes = await fetch("http://127.0.0.1:8000/api/gateways/");
      if (gateRes.ok) {
        const data = await gateRes.json();
        setGateways(data);
      }
    } catch (err) {
      console.warn("Backend offline. Loading local settings configurations.", err);
      showToast("Backend offline. Loaded visual demonstration configurations.", "warning");
      
      // Seed Demo Roster Data
      setPackages([
        { id: 1, package_name: "VIP Gold Strength Suite", description: "All-hours gym portal access, elite trainer coaches.", duration_months: 3, price: "350.00", status: "Active" },
        { id: 2, package_name: "Platinum Cardio Core", description: "Calorie burner pools, group yoga class tokens.", duration_months: 1, price: "120.00", status: "Active" },
        { id: 3, package_name: "Annual Muscle Legend Pass", description: "1 Year absolute pass to all premium MU-FI locations.", duration_months: 12, price: "1200.00", status: "Active" }
      ]);

      setOffers([
        { id: 1, offer_name: "Summer Shred Kickoff", discount_percentage: "15.00", start_date: "2026-06-01", end_date: "2026-08-31", status: "Active" },
        { id: 2, offer_name: "New Year Resolution", discount_percentage: "20.00", start_date: "2026-01-01", end_date: "2026-02-15", status: "Active" }
      ]);

      setPromos([
        { id: 1, code: "WELCOME10", discount_amount: "10.00", expiration_date: "2026-12-31", status: "Active" },
        { id: 2, code: "MUFIFORTY", discount_amount: "40.00", expiration_date: "2026-09-30", status: "Active" },
        { id: 3, code: "EXPIREDX", discount_amount: "15.00", expiration_date: "2026-05-01", status: "Inactive" }
      ]);

      setDiets([
        { id: 1, plan_name: "Keto Lean Cut Presets", description: "High protein, extreme low-carb plan for shredded muscle definitions.", calories_target: 1800, protein_grams: 160, carbs_grams: 30, fats_grams: 115, status: "Active" },
        { id: 2, plan_name: "Premium Bulk Builder", description: "High calorie macro distribution preset optimized for heavy lifting gains.", calories_target: 3200, protein_grams: 200, carbs_grams: 400, fats_grams: 88, status: "Active" },
        { id: 3, plan_name: "Standard Athletic Fuel", description: "Clean balanced carb and protein fuels designed for everyday fitness.", calories_target: 2200, protein_grams: 140, carbs_grams: 250, fats_grams: 71, status: "Active" }
      ]);

      setComms([
        { id: 1, template_name: "Enrollment Welcome Greeting", channel: "Email", subject: "Welcome to MU-FI Gym!", body_template: "Hello {athlete_name},\n\nWelcome to MU-FI Muscle Fitness Studio! Your member account is active under ID {member_code}.\n\nLet's shred together!\n\nBest regards,\nMU-FI Directors Team", status: "Active" },
        { id: 2, template_name: "Outstanding Dues Alert", channel: "SMS", subject: "", body_template: "MU-FI Alert: Hello {athlete_name}, you have a pending membership payment of ₹{due_amount} due. Kindly clear it online or at the receptionist desk. Code: {member_code}.", status: "Active" }
      ]);

      setGateways([
        { id: 1, gateway_name: "Stripe Payment Services", client_id_key: "pk_test_51MszT72CgA9WqL8u...", secret_key: "sk_test_51MszT72CgA9WqL8u...", webhook_secret: "whsec_bV32CgA9...", sandbox_mode: true, status: "Active" },
        { id: 2, gateway_name: "PayPal Sandbox API", client_id_key: "Ac_K99-F4gHJn...", secret_key: "EB_Lm88-Pr4D...", webhook_secret: "", sandbox_mode: true, status: "Active" }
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
      // Allow Master Admin or anyone with Dashboard permission to view settings
      if (userObj?.username === "admin" || userObj?.role === "Master Admin") {
        setAuthorized(true);
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Dashboard"]?.includes("View")) {
          setAuthorized(true);
          fetchData();
        } else {
          setForbidden(true);
          setLoading(false);
        }
      }
    } catch (e) {
      console.error("Access guard audit error:", e);
      setForbidden(true);
      setLoading(false);
    }
  }, [router]);

  // ==========================================
  // Drawer Panel Closures & Openings
  // ==========================================

  const handleOpenCreatePkg = () => {
    setSelectedPkg(null);
    setPkgName("");
    setPkgDesc("");
    setPkgDuration(1);
    setPkgPrice("");
    setPkgStatus("Active");
    setPanelMode("create_pkg");
  };

  const handleOpenEditPkg = (p: Package) => {
    setSelectedPkg(p);
    setPkgName(p.package_name);
    setPkgDesc(p.description);
    setPkgDuration(p.duration_months);
    setPkgPrice(p.price);
    setPkgStatus(p.status);
    setPanelMode("edit_pkg");
  };

  const handleOpenCreateOffer = () => {
    setSelectedOffer(null);
    setOffName("");
    setOffPct("");
    setOffStart(new Date().toISOString().split("T")[0]);
    setOffEnd(new Date(Date.now() + 30 * 86400 * 1000).toISOString().split("T")[0]);
    setOffStatus("Active");
    setPanelMode("create_offer");
  };

  const handleOpenEditOffer = (o: Offer) => {
    setSelectedOffer(o);
    setOffName(o.offer_name);
    setOffPct(o.discount_percentage);
    setOffStart(o.start_date);
    setOffEnd(o.end_date);
    setOffStatus(o.status);
    setPanelMode("edit_offer");
  };

  const handleOpenCreatePromo = () => {
    setSelectedPromo(null);
    setPromoCodeVal("");
    setPromoAmt("");
    setPromoExpiry(new Date(Date.now() + 90 * 86400 * 1000).toISOString().split("T")[0]);
    setPromoStatus("Active");
    setPanelMode("create_promo");
  };

  const handleOpenEditPromo = (pr: PromoCode) => {
    setSelectedPromo(pr);
    setPromoCodeVal(pr.code);
    setPromoAmt(pr.discount_amount);
    setPromoExpiry(pr.expiration_date);
    setPromoStatus(pr.status);
    setPanelMode("edit_promo");
  };

  const handleOpenCreateDiet = () => {
    setSelectedDiet(null);
    setDietName("");
    setDietDesc("");
    setDietCal(2000);
    setDietProtein(150);
    setDietCarbs(200);
    setDietFats(70);
    setDietStatus("Active");
    setPanelMode("create_diet");
  };

  const handleOpenEditDiet = (d: Diet) => {
    setSelectedDiet(d);
    setDietName(d.plan_name);
    setDietDesc(d.description);
    setDietCal(d.calories_target);
    setDietProtein(d.protein_grams);
    setDietCarbs(d.carbs_grams);
    setDietFats(d.fats_grams);
    setDietStatus(d.status);
    setPanelMode("edit_diet");
  };

  const handleOpenCreateComms = () => {
    setSelectedComms(null);
    setCommsName("");
    setCommsChannel("Email");
    setCommsSubject("");
    setCommsBody("");
    setCommsStatus("Active");
    setPanelMode("create_comms");
  };

  const handleOpenEditComms = (c: CommsTemplate) => {
    setSelectedComms(c);
    setCommsName(c.template_name);
    setCommsChannel(c.channel);
    setCommsSubject(c.subject || "");
    setCommsBody(c.body_template);
    setCommsStatus(c.status);
    setPanelMode("edit_comms");
  };

  const handleOpenEditGateway = (g: GatewaySetting) => {
    setSelectedGateway(g);
    setGatewayClientKey(g.client_id_key);
    setGatewaySecretKey(g.secret_key);
    setGatewayWebhook(g.webhook_secret || "");
    setGatewaySandbox(g.sandbox_mode);
    setGatewayStatus(g.status);
    setPanelMode("edit_gateway");
  };

  // ==========================================
  // Form Submissions
  // ==========================================

  // 1. Submit Package
  const handleSubmitPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      package_name: pkgName,
      description: pkgDesc,
      duration_months: pkgDuration,
      price: parseFloat(pkgPrice).toFixed(2),
      status: pkgStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/packages/";
      let method = "POST";
      if (panelMode === "edit_pkg" && selectedPkg) {
        url = `http://127.0.0.1:8000/api/packages/${selectedPkg.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Membership Package configuration committed successfully!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit package settings.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback
      if (panelMode === "create_pkg") {
        setPackages([{ id: Date.now(), ...payload } as any, ...packages]);
        showToast("Offline: Created package locally in current session.", "success");
      } else if (panelMode === "edit_pkg" && selectedPkg) {
        setPackages(packages.map(p => p.id === selectedPkg.id ? { ...p, ...payload } : p));
        showToast("Offline: Updated package details locally.", "success");
      }
      setPanelMode(null);
    }
  };

  // 2. Submit Offer
  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      offer_name: offName,
      discount_percentage: parseFloat(offPct).toFixed(2),
      start_date: offStart,
      end_date: offEnd,
      status: offStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/offers/";
      let method = "POST";
      if (panelMode === "edit_offer" && selectedOffer) {
        url = `http://127.0.0.1:8000/api/offers/${selectedOffer.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Special Discount Offer configured successfully!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit offer settings.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline simulation
      if (panelMode === "create_offer") {
        setOffers([{ id: Date.now(), ...payload } as any, ...offers]);
        showToast("Offline: Offer configured in session memory.", "success");
      } else if (panelMode === "edit_offer" && selectedOffer) {
        setOffers(offers.map(o => o.id === selectedOffer.id ? { ...o, ...payload } : o));
        showToast("Offline: Offer settings updated in session.", "success");
      }
      setPanelMode(null);
    }
  };

  // 3. Submit Promo Code
  const handleSubmitPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      code: promoCodeVal.trim().toUpperCase(),
      discount_amount: parseFloat(promoAmt).toFixed(2),
      expiration_date: promoExpiry,
      status: promoStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/promocodes/";
      let method = "POST";
      if (panelMode === "edit_promo" && selectedPromo) {
        url = `http://127.0.0.1:8000/api/promocodes/${selectedPromo.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Promotional Discount Coupon code committed!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit coupon settings.", "error");
      }
    } catch (err) {
      console.error(err);
      if (panelMode === "create_promo") {
        setPromos([{ id: Date.now(), ...payload } as any, ...promos]);
        showToast("Offline: Promo code created locally in memory.", "success");
      } else if (panelMode === "edit_promo" && selectedPromo) {
        setPromos(promos.map(pr => pr.id === selectedPromo.id ? { ...pr, ...payload } : pr));
        showToast("Offline: Promo code modified in local session.", "success");
      }
      setPanelMode(null);
    }
  };

  // 4. Submit Diet Plan
  const handleSubmitDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      plan_name: dietName,
      description: dietDesc,
      calories_target: parseInt(dietCal.toString()),
      protein_grams: parseInt(dietProtein.toString()),
      carbs_grams: parseInt(dietCarbs.toString()),
      fats_grams: parseInt(dietFats.toString()),
      status: dietStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/diets/";
      let method = "POST";
      if (panelMode === "edit_diet" && selectedDiet) {
        url = `http://127.0.0.1:8000/api/diets/${selectedDiet.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Diet Plan Preset configured successfully!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit diet configuration.", "error");
      }
    } catch (err) {
      console.error(err);
      if (panelMode === "create_diet") {
        setDiets([{ id: Date.now(), ...payload } as any, ...diets]);
        showToast("Offline: Created diet preset locally.", "success");
      } else if (panelMode === "edit_diet" && selectedDiet) {
        setDiets(diets.map(d => d.id === selectedDiet.id ? { ...d, ...payload } : d));
        showToast("Offline: Updated diet plan parameters.", "success");
      }
      setPanelMode(null);
    }
  };

  // 5. Submit Communication template
  const handleSubmitComms = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      template_name: commsName,
      channel: commsChannel,
      subject: commsChannel === "Email" ? commsSubject : "",
      body_template: commsBody,
      status: commsStatus
    };

    try {
      let url = "http://127.0.0.1:8000/api/communications/";
      let method = "POST";
      if (panelMode === "edit_comms" && selectedComms) {
        url = `http://127.0.0.1:8000/api/communications/${selectedComms.id}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast("Notification Alert Template committed successfully!", "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to commit template settings.", "error");
      }
    } catch (err) {
      console.error(err);
      if (panelMode === "create_comms") {
        setComms([{ id: Date.now(), ...payload } as any, ...comms]);
        showToast("Offline: Custom template stored in session.", "success");
      } else if (panelMode === "edit_comms" && selectedComms) {
        setComms(comms.map(c => c.id === selectedComms.id ? { ...c, ...payload } : c));
        showToast("Offline: Template details updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  // 6. Submit Payment Gateway Config
  const handleSubmitGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGateway) return;

    const payload = {
      gateway_name: selectedGateway.gateway_name,
      client_id_key: gatewayClientKey,
      secret_key: gatewaySecretKey,
      webhook_secret: gatewayWebhook,
      sandbox_mode: gatewaySandbox,
      status: gatewayStatus
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/gateways/${selectedGateway.id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(`${selectedGateway.gateway_name} API configurations synchronized successfully!`, "success");
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(JSON.stringify(errors) || "Failed to synchronize credentials.", "error");
      }
    } catch (err) {
      console.error(err);
      setGateways(gateways.map(g => g.id === selectedGateway.id ? { ...g, ...payload } : g));
      showToast(`Offline: ${selectedGateway.gateway_name} settings updated in session memory.`, "success");
      setPanelMode(null);
    }
  };

  // ==========================================
  // Row Deletion API triggers
  // ==========================================

  const handleDeleteItem = async (type: string, id: number) => {
    if (!confirm(`Are you absolutely sure you want to delete this setting preset? Actions are irreversible.`)) return;

    try {
      let endpoint = "";
      if (type === "pkg") endpoint = "packages";
      else if (type === "offer") endpoint = "offers";
      else if (type === "promo") endpoint = "promocodes";
      else if (type === "diet") endpoint = "diets";
      else if (type === "comms") endpoint = "communications";

      const res = await fetch(`http://127.0.0.1:8000/api/${endpoint}/${id}/`, {
        method: "DELETE"
      });

      if (res.ok) {
        showToast("Configuration preset removed from servers.", "success");
        fetchData();
      } else {
        showToast("Could not delete from database. Record might be linked to dynamic transactions.", "error");
      }
    } catch (err) {
      console.error(err);
      // Offline fallback deletion
      if (type === "pkg") setPackages(packages.filter(p => p.id !== id));
      else if (type === "offer") setOffers(offers.filter(o => o.id !== id));
      else if (type === "promo") setPromos(promos.filter(pr => pr.id !== id));
      else if (type === "diet") setDiets(diets.filter(d => d.id !== id));
      else if (type === "comms") setComms(comms.filter(c => c.id !== id));
      showToast("Offline: Preset removed from session.", "success");
    }
  };

  // Copy click handler
  const handleCopyCode = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast(`Promo coupon code "${text}" copied to clipboard!`, "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Secret visibility switcher toggle
  const toggleSecretVisibility = (key: string) => {
    setShowSecretMap(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Filtering listings matching search queries
  const getFilteredList = () => {
    const query = searchQuery.toLowerCase();
    if (activeTab === "packages") {
      return packages.filter(p => p.package_name.toLowerCase().includes(query) || p.description?.toLowerCase().includes(query));
    }
    if (activeTab === "offers") {
      return offers.filter(o => o.offer_name.toLowerCase().includes(query) || o.discount_percentage.includes(query));
    }
    if (activeTab === "promos") {
      return promos.filter(pr => pr.code.toLowerCase().includes(query) || pr.discount_amount.includes(query));
    }
    if (activeTab === "diets") {
      return diets.filter(d => d.plan_name.toLowerCase().includes(query) || d.description?.toLowerCase().includes(query));
    }
    if (activeTab === "comms") {
      return comms.filter(c => c.template_name.toLowerCase().includes(query) || c.body_template.toLowerCase().includes(query));
    }
    return gateways;
  };

  const isPromoExpired = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr < today;
  };

  if (loading) {
    return <GymLoader message="SYNCING MASTER SETTINGS" />;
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
        
        {/* Title Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-1">
              MU-FI GYM ENTERPRISE OPERATING SYSTEMS
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              MASTER SETTINGS MODULE
            </h1>
          </div>

          {activeTab !== "gateways" && (
            <button
              onClick={() => {
                if (activeTab === "packages") handleOpenCreatePkg();
                else if (activeTab === "offers") handleOpenCreateOffer();
                else if (activeTab === "promos") handleOpenCreatePromo();
                else if (activeTab === "diets") handleOpenCreateDiet();
                else if (activeTab === "comms") handleOpenCreateComms();
              }}
              className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(225,29,72,0.15)] hover:shadow-[0_0_25px_rgba(225,29,72,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>CONFIGURE NEW {activeTab.slice(0, -1).toUpperCase()}</span>
            </button>
          )}
        </div>

        {/* Dynamic sub navigation tabs */}
        <div className="flex flex-wrap gap-1 border-b border-zinc-900/60 pb-px mb-8 select-none">
          <button 
            onClick={() => { setActiveTab("packages"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "packages" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Package className="w-4.5 h-4.5" />
            <span>PACKAGE MASTER</span>
          </button>

          <button 
            onClick={() => { setActiveTab("offers"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "offers" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Percent className="w-4.5 h-4.5" />
            <span>OFFER MASTER</span>
          </button>

          <button 
            onClick={() => { setActiveTab("promos"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "promos" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Tag className="w-4.5 h-4.5" />
            <span>PROMO CODES</span>
          </button>

          <button 
            onClick={() => { setActiveTab("diets"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "diets" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Activity className="w-4.5 h-4.5" />
            <span>DIET MASTER</span>
          </button>

          <button 
            onClick={() => { setActiveTab("comms"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "comms" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <MessageSquare className="w-4.5 h-4.5" />
            <span>COMMUNICATION MASTER</span>
          </button>

          <button 
            onClick={() => { setActiveTab("gateways"); setSearchQuery(""); }}
            className={`px-4 py-3.5 border-b-[2px] text-xs font-bold tracking-widest uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "gateways" ? "border-red-500 text-red-500 bg-red-500/5" : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <CreditCard className="w-4.5 h-4.5" />
            <span>PAYMENT GATEWAY</span>
          </button>
        </div>

        {/* Search tool block */}
        {activeTab !== "gateways" && (
          <div className="w-full max-w-sm relative mb-8">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab === "promos" ? "coupons" : activeTab}...`}
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-red-500/60 focus:ring-1 focus:ring-red-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none"
            />
          </div>
        )}

        {/* Tab 1: Package Master */}
        {activeTab === "packages" && (
          <div>
            {getFilteredList().length === 0 ? (
              <div className="glassmorphism rounded-2xl p-12 text-center text-zinc-500 uppercase tracking-widest text-xs">
                No configured packages found matching search parameters.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(getFilteredList() as Package[]).map(pkg => (
                  <div 
                    key={pkg.id} 
                    className="glassmorphism rounded-2xl p-6 border border-zinc-900/60 hover:border-red-500/20 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                  >
                    <div>
                      {/* Price badge */}
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          pkg.status === "Active" ? "bg-emerald-950/30 border border-emerald-800/20 text-emerald-400" : "bg-zinc-900 text-zinc-500"
                        }`}>
                          {pkg.status}
                        </span>
                        
                        <div className="text-right">
                          <span className="text-2xl font-black text-white leading-none tracking-tight">₹{parseFloat(pkg.price).toFixed(0)}</span>
                          <span className="text-[9px] text-zinc-500 uppercase tracking-widest block mt-0.5">/ {pkg.duration_months} MONTHS</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider group-hover:text-red-500 transition-colors mb-2">
                        {pkg.package_name}
                      </h3>
                      
                      <p className="text-[10px] text-zinc-500 leading-relaxed uppercase mb-6 font-medium">
                        {pkg.description || "Unlimited elite luxury gym training access."}
                      </p>
                    </div>

                    <div className="border-t border-zinc-900/60 pt-4 flex justify-between items-center">
                      <button 
                        onClick={() => handleDeleteItem("pkg", pkg.id)}
                        className="text-[9px] font-bold text-zinc-500 hover:text-red-500 uppercase tracking-widest cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline mr-1" /> DELETE
                      </button>
                      <button 
                        onClick={() => handleOpenEditPkg(pkg)}
                        className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>EDIT DETAILS</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Offer Master */}
        {activeTab === "offers" && (
          <div>
            {getFilteredList().length === 0 ? (
              <div className="glassmorphism rounded-2xl p-12 text-center text-zinc-500 uppercase tracking-widest text-xs">
                No special discount offers configured.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(getFilteredList() as Offer[]).map(off => (
                  <div 
                    key={off.id} 
                    className="glassmorphism rounded-2xl p-6 border border-zinc-900/60 hover:border-red-500/20 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          off.status === "Active" ? "bg-emerald-950/30 border border-emerald-800/20 text-emerald-400" : "bg-zinc-900 text-zinc-500"
                        }`}>
                          {off.status}
                        </span>
                        
                        <div className="text-right flex flex-col items-end">
                          <span className="text-2xl font-black text-red-500 leading-none tracking-tight">
                            {parseFloat(off.discount_percentage).toFixed(0)}% OFF
                          </span>
                          <span className="text-[8px] text-zinc-500 uppercase tracking-widest mt-1 block">DISCOUNT ACCENT</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider mb-3">
                        {off.offer_name}
                      </h3>

                      <div className="space-y-1.5 text-[9px] uppercase tracking-wider font-semibold text-zinc-500 mb-6">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                          <span>START: {off.start_date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                          <span>EXPIRES: {off.end_date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-zinc-900/60 pt-4 flex justify-between items-center">
                      <button 
                        onClick={() => handleDeleteItem("offer", off.id)}
                        className="text-[9px] font-bold text-zinc-500 hover:text-red-500 uppercase tracking-widest cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline mr-1" /> REMOVE
                      </button>
                      <button 
                        onClick={() => handleOpenEditOffer(off)}
                        className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>EDIT OFFER</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Promo Code Master */}
        {activeTab === "promos" && (
          <div>
            {getFilteredList().length === 0 ? (
              <div className="glassmorphism rounded-2xl p-12 text-center text-zinc-500 uppercase tracking-widest text-xs">
                No promotional coupon codes logged.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(getFilteredList() as PromoCode[]).map(pr => {
                  const expired = isPromoExpired(pr.expiration_date);
                  return (
                    <div 
                      key={pr.id} 
                      className="glassmorphism rounded-2xl p-6 border border-zinc-900/60 hover:border-red-500/20 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            expired 
                              ? "bg-red-950/30 border border-red-800/20 text-red-500" 
                              : pr.status === "Active" 
                              ? "bg-emerald-950/30 border border-emerald-800/20 text-emerald-400" 
                              : "bg-zinc-900 text-zinc-500"
                          }`}>
                            {expired ? "EXPIRED" : pr.status}
                          </span>
                          
                          <div className="text-right">
                            <span className="text-2xl font-black text-white font-mono leading-none tracking-tight">
                              -₹{parseFloat(pr.discount_amount).toFixed(0)}
                            </span>
                            <span className="text-[8px] text-zinc-500 uppercase tracking-widest block mt-0.5">FLAT RATE DEDUCT</span>
                          </div>
                        </div>

                        {/* Interactive Click to Copy Badge */}
                        <div 
                          onClick={() => handleCopyCode(pr.id, pr.code)}
                          className="flex items-center justify-between bg-zinc-950/50 hover:bg-zinc-950 border border-zinc-900 hover:border-zinc-800 rounded-lg p-2.5 mb-4 cursor-pointer transition-all"
                        >
                          <span className="text-xs font-mono font-black text-red-500 tracking-widest uppercase">
                            {pr.code}
                          </span>
                          {copiedId === pr.id ? (
                            <CopyCheck className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-400" />
                          )}
                        </div>

                        <div className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500 mb-6 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                          <span>EXPIRATION: {pr.expiration_date}</span>
                        </div>
                      </div>

                      <div className="border-t border-zinc-900/60 pt-4 flex justify-between items-center">
                        <button 
                          onClick={() => handleDeleteItem("promo", pr.id)}
                          className="text-[9px] font-bold text-zinc-500 hover:text-red-500 uppercase tracking-widest cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" /> REMOVE
                        </button>
                        <button 
                          onClick={() => handleOpenEditPromo(pr)}
                          className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>EDIT PROMO</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Diet Master */}
        {activeTab === "diets" && (
          <div>
            {getFilteredList().length === 0 ? (
              <div className="glassmorphism rounded-2xl p-12 text-center text-zinc-500 uppercase tracking-widest text-xs">
                No preset diet plans configured in databases.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(getFilteredList() as Diet[]).map(dt => {
                  const totalGrams = dt.protein_grams + dt.carbs_grams + dt.fats_grams;
                  const proteinPct = Math.round((dt.protein_grams / totalGrams) * 100) || 0;
                  const carbsPct = Math.round((dt.carbs_grams / totalGrams) * 100) || 0;
                  const fatsPct = Math.round((dt.fats_grams / totalGrams) * 100) || 0;

                  return (
                    <div 
                      key={dt.id} 
                      className="glassmorphism rounded-2xl p-6 border border-zinc-900/60 hover:border-red-500/20 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            dt.status === "Active" ? "bg-emerald-950/30 border border-emerald-800/20 text-emerald-400" : "bg-zinc-900 text-zinc-500"
                          }`}>
                            {dt.status}
                          </span>
                          
                          <div className="text-right flex items-center gap-1.5">
                            <Flame className="w-4 h-4 text-red-500" />
                            <span className="text-lg font-black text-white font-mono leading-none tracking-tight">
                              {dt.calories_target}
                            </span>
                            <span className="text-[8px] text-zinc-500 uppercase tracking-widest">KCAL</span>
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider mb-2">
                          {dt.plan_name}
                        </h3>

                        <p className="text-[10px] text-zinc-500 leading-relaxed uppercase font-medium mb-5">
                          {dt.description || "Custom tailored high performance nutrition preset."}
                        </p>

                        {/* Macronutrient Visual Progress Bar Matrix */}
                        <div className="space-y-3 mb-6">
                          {/* Protein Bar */}
                          <div>
                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1">
                              <span className="text-red-500">PROTEIN ({dt.protein_grams}G)</span>
                              <span className="text-zinc-400">{proteinPct}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                              <div className="h-full bg-red-500 rounded-full" style={{ width: `${proteinPct}%` }} />
                            </div>
                          </div>

                          {/* Carbs Bar */}
                          <div>
                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1">
                              <span className="text-emerald-400">CARBS ({dt.carbs_grams}G)</span>
                              <span className="text-zinc-400">{carbsPct}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${carbsPct}%` }} />
                            </div>
                          </div>

                          {/* Fats Bar */}
                          <div>
                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider mb-1">
                              <span className="text-amber-500">FATS ({dt.fats_grams}G)</span>
                              <span className="text-zinc-400">{fatsPct}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${fatsPct}%` }} />
                            </div>
                          </div>
                        </div>

                      </div>

                      <div className="border-t border-zinc-900/60 pt-4 flex justify-between items-center">
                        <button 
                          onClick={() => handleDeleteItem("diet", dt.id)}
                          className="text-[9px] font-bold text-zinc-500 hover:text-red-500 uppercase tracking-widest cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" /> REMOVE
                        </button>
                        <button 
                          onClick={() => handleOpenEditDiet(dt)}
                          className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>EDIT PLAN</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Communication Master */}
        {activeTab === "comms" && (
          <div>
            {getFilteredList().length === 0 ? (
              <div className="glassmorphism rounded-2xl p-12 text-center text-zinc-500 uppercase tracking-widest text-xs">
                No alert message templates configured.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(getFilteredList() as CommsTemplate[]).map(cm => (
                  <div 
                    key={cm.id} 
                    className="glassmorphism rounded-2xl p-6 border border-zinc-900/60 hover:border-red-500/20 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          cm.status === "Active" ? "bg-emerald-950/30 border border-emerald-800/20 text-emerald-400" : "bg-zinc-900 text-zinc-500"
                        }`}>
                          {cm.status}
                        </span>
                        
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                          cm.channel === "Email" ? "bg-amber-500/10 text-amber-500 border border-amber-500/15" : "bg-teal-500/10 text-teal-400 border border-teal-500/15"
                        }`}>
                          {cm.channel}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider mb-1">
                        {cm.template_name}
                      </h3>

                      {cm.channel === "Email" && cm.subject && (
                        <div className="text-[10px] text-zinc-400 font-semibold mb-3">
                          <span className="text-zinc-500">SUBJECT: </span>
                          <span className="uppercase">{cm.subject}</span>
                        </div>
                      )}

                      <div className="bg-zinc-950/60 rounded-xl border border-zinc-900 p-4 mb-6 font-mono text-[10px] text-zinc-400 leading-relaxed whitespace-pre-wrap select-text uppercase">
                        {cm.body_template}
                      </div>

                      {/* Display available placeholder tags for users */}
                      <div className="mb-4">
                        <span className="text-[8px] text-zinc-500 font-bold block mb-1.5 uppercase tracking-widest">
                          AVAILABLE DYNAMIC PLACEHOLDER TAGS:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {["{athlete_name}", "{member_code}", "{due_amount}", "{expiry_date}"].map(tag => (
                            <span 
                              key={tag} 
                              className="text-[8px] font-mono font-bold px-1.5 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-zinc-900/60 pt-4 flex justify-between items-center">
                      <button 
                        onClick={() => handleDeleteItem("comms", cm.id)}
                        className="text-[9px] font-bold text-zinc-500 hover:text-red-500 uppercase tracking-widest cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline mr-1" /> REMOVE
                      </button>
                      <button 
                        onClick={() => handleOpenEditComms(cm)}
                        className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-400 uppercase tracking-widest cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>EDIT TEMPLATE</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Payment Gateway Setting */}
        {activeTab === "gateways" && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {(getFilteredList() as GatewaySetting[]).map(gate => {
                const maskClient = gate.client_id_key.slice(0, 10) + "...";
                const isSecretVisible = showSecretMap[gate.gateway_name] || false;
                const maskSecret = isSecretVisible ? gate.secret_key : "••••••••••••••••••••••••••••";

                return (
                  <div 
                    key={gate.id} 
                    className="glassmorphism rounded-3xl p-8 border border-zinc-900/60 transition-all duration-300 relative flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center gap-4 mb-6">
                        <h3 className="text-base font-black text-zinc-100 uppercase tracking-wider">
                          {gate.gateway_name}
                        </h3>

                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            gate.sandbox_mode ? "bg-amber-500/10 text-amber-500 border border-amber-500/15" : "bg-emerald-950/30 border border-emerald-850/20 text-emerald-400"
                          }`}>
                            {gate.sandbox_mode ? "SANDBOX MODE" : "PRODUCTION LIVE"}
                          </span>
                        </div>
                      </div>

                      {/* Config Key parameters */}
                      <div className="space-y-4 mb-8">
                        <div className="bg-zinc-950/40 border border-zinc-900/60 rounded-xl p-4.5">
                          <span className="text-[8px] text-zinc-500 font-black block tracking-widest uppercase mb-1.5">
                            PUBLIC PUBLISHABLE / CLIENT KEY:
                          </span>
                          <span className="font-mono text-xs text-zinc-300 select-all block break-all">
                            {gate.client_id_key}
                          </span>
                        </div>

                        <div className="bg-zinc-950/40 border border-zinc-900/60 rounded-xl p-4.5">
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="text-[8px] text-zinc-500 font-black tracking-widest uppercase">
                              PRIVATE SECRET CREDENTIAL KEY:
                            </span>
                            <button 
                              onClick={() => toggleSecretVisibility(gate.gateway_name)}
                              className="text-zinc-500 hover:text-red-500 transition-colors"
                            >
                              {isSecretVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          <span className="font-mono text-xs text-zinc-300 select-all block break-all">
                            {maskSecret}
                          </span>
                        </div>

                        {gate.webhook_secret && (
                          <div className="bg-zinc-950/40 border border-zinc-900/60 rounded-xl p-4.5">
                            <span className="text-[8px] text-zinc-500 font-black block tracking-widest uppercase mb-1.5">
                              WEBHOOK ENDPOINT SECRET SIGNATURE:
                            </span>
                            <span className="font-mono text-xs text-zinc-300 select-all block break-all">
                              {gate.webhook_secret}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-zinc-900/60 pt-6 flex justify-between items-center">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[9px] uppercase tracking-widest">
                        <ShieldCheck className="w-4.5 h-4.5" />
                        <span>synchronized online</span>
                      </div>
                      <button 
                        onClick={() => handleOpenEditGateway(gate)}
                        className="flex items-center gap-2 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>CONFIGURE GATEWAY</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* ==========================================
          SLIDING SIDE DRAWER PANEL OVERLAYS
          ========================================== */}
      <AnimatePresence>
        {panelMode && (
          <>
            {/* Dark glass backdrop overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-all cursor-pointer"
            />

            {/* Sliding Writable side drawer container */}
            {/* The white background is forced solid so content underneath is fully obscured */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 h-full w-full max-w-[540px] bg-white text-zinc-900 p-8 shadow-2xl z-50 flex flex-col justify-between overflow-y-auto"
            >
              
              {/* Form Content body container */}
              <div className="flex flex-col">
                <div className="flex justify-between items-center border-b border-zinc-100 pb-4 mb-6">
                  <div>
                    <span className="text-[9px] text-red-500 font-black block tracking-widest uppercase">
                      MU-FI SETTINGS SYSTEM INTERFACE
                    </span>
                    <h2 className="text-lg font-black text-zinc-900 uppercase mt-0.5">
                      {panelMode.startsWith("create") ? "Add Config Master Preset" : "Configure Master Presets"}
                    </h2>
                  </div>
                  <button 
                    onClick={() => setPanelMode(null)}
                    className="p-1.5 hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Sub form type 1: Package Master */}
                {(panelMode === "create_pkg" || panelMode === "edit_pkg") && (
                  <form onSubmit={handleSubmitPackage} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Package Name
                      </label>
                      <input 
                        type="text" 
                        required
                        value={pkgName}
                        onChange={(e) => setPkgName(e.target.value)}
                        placeholder="e.g. VIP Platinum Muscle Suite"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10 uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Description / Marketing Summary
                      </label>
                      <textarea 
                        rows={3}
                        value={pkgDesc}
                        onChange={(e) => setPkgDesc(e.target.value)}
                        placeholder="Detail marketing advantages or amenities attached..."
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10 uppercase"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Duration (Months)
                        </label>
                        <select
                          value={pkgDuration}
                          onChange={(e) => setPkgDuration(parseInt(e.target.value))}
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none bg-white transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                        >
                          {[1, 2, 3, 6, 12].map(m => (
                            <option key={m} value={m}>{m} MONTHS</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Price Package (INR / ₹)
                        </label>
                        <input 
                          type="number" 
                          required
                          step="0.01"
                          value={pkgPrice}
                          onChange={(e) => setPkgPrice(e.target.value)}
                          placeholder="0.00"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Active Status Status
                      </label>
                      <select
                        value={pkgStatus}
                        onChange={(e) => setPkgStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                      >
                        <option value="Active">ACTIVE CLEARANCE</option>
                        <option value="Inactive">INACTIVE MASKED</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 shadow-md hover:shadow-lg cursor-pointer"
                    >
                      COMMIT PACKAGE DETAILS
                    </button>
                  </form>
                )}

                {/* Sub form type 2: Offer Master */}
                {(panelMode === "create_offer" || panelMode === "edit_offer") && (
                  <form onSubmit={handleSubmitOffer} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Offer Name
                      </label>
                      <input 
                        type="text" 
                        required
                        value={offName}
                        onChange={(e) => setOffName(e.target.value)}
                        placeholder="e.g. Summer Shred Kickoff"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10 uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Discount Percentage (%)
                      </label>
                      <input 
                        type="number" 
                        required
                        step="0.01"
                        max="100"
                        value={offPct}
                        onChange={(e) => setOffPct(e.target.value)}
                        placeholder="15.00"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Start Date
                        </label>
                        <input 
                          type="date" 
                          required
                          value={offStart}
                          onChange={(e) => setOffStart(e.target.value)}
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          End Expiry Date
                        </label>
                        <input 
                          type="date" 
                          required
                          value={offEnd}
                          onChange={(e) => setOffEnd(e.target.value)}
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Status Clearance
                      </label>
                      <select
                        value={offStatus}
                        onChange={(e) => setOffStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500"
                      >
                        <option value="Active">ACTIVE</option>
                        <option value="Inactive">INACTIVE</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 cursor-pointer"
                    >
                      SAVE DISCOUNT OFFER
                    </button>
                  </form>
                )}

                {/* Sub form type 3: Promo Code Master */}
                {(panelMode === "create_promo" || panelMode === "edit_promo") && (
                  <form onSubmit={handleSubmitPromo} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Promo Code Name
                      </label>
                      <input 
                        type="text" 
                        required
                        value={promoCodeVal}
                        onChange={(e) => setPromoCodeVal(e.target.value)}
                        placeholder="e.g. WELCOME10"
                        className="w-full text-xs font-mono font-black px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 focus:ring-2 focus:ring-red-500/10 uppercase tracking-widest"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Flat Rate Discount Amount (INR / ₹)
                      </label>
                      <input 
                        type="number" 
                        required
                        step="0.01"
                        value={promoAmt}
                        onChange={(e) => setPromoAmt(e.target.value)}
                        placeholder="10.00"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Expiration Date
                      </label>
                      <input 
                        type="date" 
                        required
                        value={promoExpiry}
                        onChange={(e) => setPromoExpiry(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Status
                      </label>
                      <select
                        value={promoStatus}
                        onChange={(e) => setPromoStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500"
                      >
                        <option value="Active">ACTIVE</option>
                        <option value="Inactive">INACTIVE</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 cursor-pointer"
                    >
                      COMMIT PROMO COUPON
                    </button>
                  </form>
                )}

                {/* Sub form type 4: Diet Master */}
                {(panelMode === "create_diet" || panelMode === "edit_diet") && (
                  <form onSubmit={handleSubmitDiet} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Plan Name
                      </label>
                      <input 
                        type="text" 
                        required
                        value={dietName}
                        onChange={(e) => setDietName(e.target.value)}
                        placeholder="e.g. Premium Keto Extreme"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Diet Plan Description
                      </label>
                      <textarea 
                        rows={2}
                        value={dietDesc}
                        onChange={(e) => setDietDesc(e.target.value)}
                        placeholder="Specify target athlete dynamic goals..."
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 uppercase"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Calories Target (KCAL)
                        </label>
                        <input 
                          type="number" 
                          required
                          value={dietCal}
                          onChange={(e) => setDietCal(parseInt(e.target.value) || 0)}
                          placeholder="2000"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Protein (Grams)
                        </label>
                        <input 
                          type="number" 
                          required
                          value={dietProtein}
                          onChange={(e) => setDietProtein(parseInt(e.target.value) || 0)}
                          placeholder="150"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Carbohydrates (Grams)
                        </label>
                        <input 
                          type="number" 
                          required
                          value={dietCarbs}
                          onChange={(e) => setDietCarbs(parseInt(e.target.value) || 0)}
                          placeholder="200"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Fats (Grams)
                        </label>
                        <input 
                          type="number" 
                          required
                          value={dietFats}
                          onChange={(e) => setDietFats(parseInt(e.target.value) || 0)}
                          placeholder="70"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Status Preset
                      </label>
                      <select
                        value={dietStatus}
                        onChange={(e) => setDietStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500"
                      >
                        <option value="Active">ACTIVE PRESET</option>
                        <option value="Inactive">INACTIVE MASKED</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 cursor-pointer"
                    >
                      COMMIT DIET PLAN PRESET
                    </button>
                  </form>
                )}

                {/* Sub form type 5: Comms Master */}
                {(panelMode === "create_comms" || panelMode === "edit_comms") && (
                  <form onSubmit={handleSubmitComms} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Template Name
                      </label>
                      <input 
                        type="text" 
                        required
                        value={commsName}
                        onChange={(e) => setCommsName(e.target.value)}
                        placeholder="e.g. Enrollment Welcome Alert"
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Channel Alert Alert
                      </label>
                      <select
                        value={commsChannel}
                        onChange={(e) => setCommsChannel(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500"
                      >
                        <option value="Email">EMAIL MASS TEMPLATE</option>
                        <option value="SMS">SMS PUSH TEMPLATE</option>
                      </select>
                    </div>

                    {commsChannel === "Email" && (
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                          Email Subject
                        </label>
                        <input 
                          type="text" 
                          required
                          value={commsSubject}
                          onChange={(e) => setCommsSubject(e.target.value)}
                          placeholder="e.g. Welcome to MU-FI Gym!"
                          className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500 uppercase"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Message Body Template
                      </label>
                      <textarea 
                        rows={8}
                        required
                        value={commsBody}
                        onChange={(e) => setCommsBody(e.target.value)}
                        placeholder="Enter template body. Incorporate placeholders tags like {athlete_name}, {expiry_date}, or {due_amount} to make them dynamic."
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border outline-none transition-all focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Status Preset
                      </label>
                      <select
                        value={commsStatus}
                        onChange={(e) => setCommsStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none transition-all focus:border-red-500"
                      >
                        <option value="Active">ACTIVE</option>
                        <option value="Inactive">INACTIVE</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 cursor-pointer"
                    >
                      COMMIT NOTIFICATION TEMPLATE
                    </button>
                  </form>
                )}

                {/* Sub form type 6: Payment Gateway API Settings Drawer */}
                {panelMode === "edit_gateway" && selectedGateway && (
                  <form onSubmit={handleSubmitGateway} className="space-y-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Gateway Name
                      </label>
                      <input 
                        type="text" 
                        disabled
                        value={selectedGateway.gateway_name}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-zinc-50 text-zinc-400 outline-none uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Public Publishable / Client ID Key
                      </label>
                      <textarea 
                        rows={2}
                        required
                        value={gatewayClientKey}
                        onChange={(e) => setGatewayClientKey(e.target.value)}
                        placeholder="Publishable Key (e.g. pk_live_...)"
                        className="w-full text-xs font-mono px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Private Secret Authorization Key
                      </label>
                      <textarea 
                        rows={2}
                        required
                        value={gatewaySecretKey}
                        onChange={(e) => setGatewaySecretKey(e.target.value)}
                        placeholder="Secret Key (e.g. sk_live_...)"
                        className="w-full text-xs font-mono px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Webhook Secret Signature (Optional)
                      </label>
                      <input 
                        type="text" 
                        value={gatewayWebhook}
                        onChange={(e) => setGatewayWebhook(e.target.value)}
                        placeholder="whsec_..."
                        className="w-full text-xs font-mono px-4.5 py-3 rounded-lg border outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-zinc-800 font-bold block uppercase tracking-widest">
                            Sandbox Test Mode
                          </span>
                          <span className="text-[8px] text-zinc-400 block tracking-widest uppercase mt-0.5">
                            ISOLATE FROM PRODUCTION TRANSACTIONS
                          </span>
                        </div>
                        <input 
                          type="checkbox"
                          checked={gatewaySandbox}
                          onChange={(e) => setGatewaySandbox(e.target.checked)}
                          className="w-4 h-4 text-red-500 rounded border-zinc-300 focus:ring-red-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">
                        Gateway Status
                      </label>
                      <select
                        value={gatewayStatus}
                        onChange={(e) => setGatewayStatus(e.target.value)}
                        className="w-full text-xs font-semibold px-4.5 py-3 rounded-lg border bg-white outline-none focus:border-red-500"
                      >
                        <option value="Active">ACTIVE ROUTING</option>
                        <option value="Inactive">INACTIVE ISOLATED</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest rounded-lg py-4 transition-all mt-6 cursor-pointer"
                    >
                      SYNCHRONIZE API CREDENTIALS
                    </button>
                  </form>
                )}

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Gym Toast Notification block */}
      <GymToast 
        show={toastShow} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastShow(false)} 
      />
    </div>
  );
}
