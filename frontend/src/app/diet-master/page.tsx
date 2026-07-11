"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Apple, 
  Dumbbell, ShieldAlert, Check, CheckCircle2, AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface FoodItem {
  id: number;
  name: string;
  classification: "Veg" | "Non-Veg";
  unit_type: "Number" | "Gram" | "Millilitre";
  serving_quantity: string;
  calories: number;
  carbs: string;
  protein: string;
  fat: string;
  status: "Active" | "Inactive";
  created_at?: string;
}

const formatApiErrors = (errors: any): string => {
  if (!errors) return "An unknown error occurred.";
  if (typeof errors === "string") return errors;
  
  if (Array.isArray(errors)) {
    return errors.map(err => formatApiErrors(err)).join(", ");
  }

  if (typeof errors === "object") {
    return Object.entries(errors)
      .map(([field, fieldErrors]) => {
        const name = field.replace(/_/g, " ").toUpperCase();
        let errorMsg = "";
        if (Array.isArray(fieldErrors)) {
          errorMsg = fieldErrors.map(e => typeof e === "object" ? formatApiErrors(e) : e).join(", ");
        } else if (typeof fieldErrors === "object") {
          errorMsg = formatApiErrors(fieldErrors);
        } else {
          errorMsg = String(fieldErrors);
        }
        return `${name}: ${errorMsg}`;
      })
      .join(" | ");
  }
  
  return String(errors);
};

export default function DietMasterPage() {
  const router = useRouter();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState<"All" | "Veg" | "Non-Veg">("All");
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer states: null | 'create' | 'edit' | 'view'
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view">(null);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [classification, setClassification] = useState<"Veg" | "Non-Veg">("Veg");
  const [unitType, setUnitType] = useState<"Number" | "Gram" | "Millilitre">("Gram");
  const [servingQuantity, setServingQuantity] = useState("100");
  const [calories, setCalories] = useState("0");
  const [carbs, setCarbs] = useState("0");
  const [protein, setProtein] = useState("0");
  const [fat, setFat] = useState("0");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  const fetchData = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/food-items/");
      if (res.ok) {
        const data = await res.json();
        setFoods(data);
      }
    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo foods.", err);
      showToast("Backend offline. Loading local demo nutritional foods database.", "warning");
      
      setFoods([
        {
          id: 1,
          name: "Chapati",
          classification: "Veg",
          unit_type: "Number",
          serving_quantity: "1.00",
          calories: 104,
          carbs: "22.00",
          protein: "3.00",
          fat: "0.40",
          status: "Active"
        },
        {
          id: 2,
          name: "Boiled White Rice",
          classification: "Veg",
          unit_type: "Gram",
          serving_quantity: "100.00",
          calories: 130,
          carbs: "28.00",
          protein: "2.70",
          fat: "0.30",
          status: "Active"
        },
        {
          id: 3,
          name: "Boiled Egg (Whole)",
          classification: "Non-Veg",
          unit_type: "Number",
          serving_quantity: "1.00",
          calories: 78,
          carbs: "0.60",
          protein: "6.30",
          fat: "5.30",
          status: "Active"
        },
        {
          id: 4,
          name: "Chicken Breast (Grilled)",
          classification: "Non-Veg",
          unit_type: "Gram",
          serving_quantity: "100.00",
          calories: 165,
          carbs: "0.00",
          protein: "31.00",
          fat: "3.60",
          status: "Active"
        },
        {
          id: 5,
          name: "Double Toned Milk",
          classification: "Veg",
          unit_type: "Millilitre",
          serving_quantity: "100.00",
          calories: 47,
          carbs: "4.70",
          protein: "3.10",
          fat: "1.50",
          status: "Active"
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
        
        if (perms["Diet Management/Diet Master"]?.includes("View") || perms["Diet Management"]?.includes("View")) {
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
    setSelectedFood(null);
    setName("");
    setClassification("Veg");
    setUnitType("Gram");
    setServingQuantity("100");
    setCalories("0");
    setCarbs("0");
    setProtein("0");
    setFat("0");
    setStatus("Active");
    setPanelMode("create");
  };

  const handleOpenEdit = (food: FoodItem) => {
    setSelectedFood(food);
    setName(food.name);
    setClassification(food.classification);
    setUnitType(food.unit_type);
    setServingQuantity(parseFloat(food.serving_quantity).toString());
    setCalories(food.calories.toString());
    setCarbs(parseFloat(food.carbs).toString());
    setProtein(parseFloat(food.protein).toString());
    setFat(parseFloat(food.fat).toString());
    setStatus(food.status);
    setPanelMode("edit");
  };

  const handleOpenView = (food: FoodItem) => {
    setSelectedFood(food);
    setPanelMode("view");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name,
      classification,
      unit_type: unitType,
      serving_quantity: parseFloat(servingQuantity) || 1.0,
      calories: parseInt(calories) || 0,
      carbs: parseFloat(carbs) || 0.0,
      protein: parseFloat(protein) || 0.0,
      fat: parseFloat(fat) || 0.0,
      status
    };

    try {
      let url = "http://127.0.0.1:8000/api/food-items/";
      let method = "POST";

      if (panelMode === "edit" && selectedFood) {
        url = `http://127.0.0.1:8000/api/food-items/${selectedFood.id}/`;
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
            ? "New food master record added successfully!" 
            : "Food master record updated.", 
          "success"
        );
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(formatApiErrors(errors) || "Failed to save food master.", "error");
      }
    } catch (err) {
      console.error("API error submitting food item:", err);
      // Offline fallback
      if (panelMode === "create") {
        const dummy: FoodItem = {
          id: Date.now(),
          name,
          classification,
          unit_type: unitType,
          serving_quantity: parseFloat(servingQuantity).toFixed(2),
          calories: parseInt(calories) || 0,
          carbs: (parseFloat(carbs) || 0.0).toFixed(2),
          protein: (parseFloat(protein) || 0.0).toFixed(2),
          fat: (parseFloat(fat) || 0.0).toFixed(2),
          status
        };
        setFoods([dummy, ...foods]);
        showToast("Offline: food item created in local memory.", "success");
      } else if (panelMode === "edit" && selectedFood) {
        setFoods(foods.map(f => f.id === selectedFood.id ? { 
          ...f, 
          name, 
          classification, 
          unit_type: unitType, 
          serving_quantity: parseFloat(servingQuantity).toFixed(2), 
          calories: parseInt(calories) || 0, 
          carbs: (parseFloat(carbs) || 0.0).toFixed(2), 
          protein: (parseFloat(protein) || 0.0).toFixed(2), 
          fat: (parseFloat(fat) || 0.0).toFixed(2), 
          status 
        } : f));
        showToast("Offline: food item updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this food item from the database?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/food-items/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Food item purged from database.", "success");
        fetchData();
      }
    } catch (err) {
      console.error("API error deleting food item:", err);
      setFoods(foods.filter(f => f.id !== id));
      showToast("Offline: food item purged from local memory.", "success");
    }
  };

  const filteredFoods = foods.filter(f => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = f.name.toLowerCase().includes(query);
    const matchesClass = filterClass === "All" || f.classification === filterClass;
    return matchesSearch && matchesClass;
  });

  if (loading) {
    return <GymLoader message="SYNCING NUTRITIONAL DATABASE" />;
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
              MASTER MIND DIET MANAGEMENT SYSTEM
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              DIET MASTER (FOOD INDEX)
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>CREATE NEW FOOD ITEM</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="w-full flex flex-col sm:flex-row gap-4 mb-6">
          <div className="w-full max-w-md relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search foods..."
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value as any)}
              className="bg-zinc-950/80 border border-zinc-900 text-xs text-zinc-300 px-4 py-3 rounded-lg outline-none cursor-pointer focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/20 transition-all"
            >
              <option value="All">All Classifications</option>
              <option value="Veg">Vegetarian</option>
              <option value="Non-Veg">Non-Vegetarian</option>
            </select>
          </div>
        </div>

        {/* Food list table */}
        {filteredFoods.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            <div className="w-24 h-24 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center mb-6 shadow-inner text-zinc-400">
              <Apple className="w-10 h-10 stroke-[1.25]" />
            </div>
            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO FOOD ITEMS FOUND
            </h3>
            <p className="text-zinc-400 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              Your search parameters yielded no results. Populate the food master database with core protein sources, carbohydrates, and healthy fats.
            </p>
          </motion.div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-zinc-900/60 bg-black/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <table className="w-full border-collapse text-left min-w-[900px] text-xs">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950 text-zinc-500 uppercase tracking-widest text-[9px] font-bold select-none">
                  <th className="py-4 px-6">FOOD NAME</th>
                  <th className="py-4 px-6">CLASSIFICATION</th>
                  <th className="py-4 px-6">SERVING SIZE</th>
                  <th className="py-4 px-6 text-center">CALORIES</th>
                  <th className="py-4 px-6 text-center">PROTEIN</th>
                  <th className="py-4 px-6 text-center">CARBS</th>
                  <th className="py-4 px-6 text-center">FAT</th>
                  <th className="py-4 px-6">STATUS</th>
                  <th className="py-4 px-6 text-right pr-8">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                {filteredFoods.map(f => (
                  <tr 
                    key={f.id} 
                    className="hover:bg-zinc-900/20 hover:text-white transition-colors duration-200"
                  >
                    <td className="py-4.5 px-6 font-bold tracking-wide text-zinc-200">
                      {f.name}
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        f.classification === "Veg" 
                          ? "bg-emerald-950/30 border border-emerald-800/30 text-emerald-400" 
                          : "bg-red-950/30 border border-red-800/30 text-red-400"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${f.classification === "Veg" ? "bg-emerald-400" : "bg-[#38bdf8]"}`} />
                        {f.classification}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 font-medium text-zinc-400">
                      {parseFloat(f.serving_quantity)} {f.unit_type}
                    </td>
                    <td className="py-4.5 px-6 text-center font-mono font-bold text-[#38bdf8]">
                      {f.calories} kcal
                    </td>
                    <td className="py-4.5 px-6 text-center font-mono text-zinc-300">
                      {parseFloat(f.protein)} g
                    </td>
                    <td className="py-4.5 px-6 text-center font-mono text-zinc-300">
                      {parseFloat(f.carbs)} g
                    </td>
                    <td className="py-4.5 px-6 text-center font-mono text-zinc-300">
                      {parseFloat(f.fat)} g
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${
                        f.status === "Active" 
                          ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-400" 
                          : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${f.status === "Active" ? "bg-emerald-400 animate-ping" : "bg-zinc-600"}`} />
                        {f.status}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 text-right pr-6 space-x-1">
                      <button 
                        onClick={() => handleOpenView(f)}
                        className="p-2 border border-zinc-900 hover:border-zinc-700 bg-zinc-950 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW NUTRITION PROFILE"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(f)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="EDIT FOOD PROFILE"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(f.id)}
                        className="p-2 border border-zinc-900 hover:border-[#38bdf8]/50 bg-zinc-950 rounded text-zinc-400 hover:text-[#38bdf8] transition-all cursor-pointer"
                        title="PURGE FOOD ITEM"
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

      {/* Sliding Drawer */}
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
              className="w-full max-w-[500px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              {/* Header */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "INGEST FOOD" : panelMode === "edit" ? "COMMIT FILE" : "NUTRITION DOSSIER"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "ADD FOOD MASTER" : panelMode === "edit" ? "EDIT FOOD DETAIL" : `${selectedFood?.name}`}
                  </h3>
                </div>

                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {panelMode === "view" && selectedFood ? (
                  
                  /* Dossier View */
                  <div className="space-y-6 font-sans">
                    
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-[#38bdf8]/60 shadow-[0_0_15px_rgba(255,0,60,0.2)] flex items-center justify-center text-xl font-bold text-[#38bdf8]">
                        <Apple className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-[#38bdf8] font-bold block tracking-wider mb-0.5">{selectedFood.classification} Item</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedFood.name}</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Serving Standard</span>
                        <span className="text-xs text-zinc-300 font-medium block mt-0.5">{parseFloat(selectedFood.serving_quantity)} {selectedFood.unit_type}</span>
                      </div>

                      <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                        <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Status</span>
                        <span className="text-xs text-zinc-300 font-medium block mt-0.5">{selectedFood.status}</span>
                      </div>
                    </div>

                    <div className="bg-zinc-900/30 border border-[#38bdf8]/10 p-6 rounded-xl space-y-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
                      <h4 className="text-[10px] text-[#38bdf8] font-bold tracking-[0.25em] uppercase border-b border-zinc-900 pb-2">MACRONUTRIENT RATIOS</h4>
                      
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">CALORIES</span>
                          <span className="text-sm font-bold text-[#38bdf8] block mt-1 font-mono">{selectedFood.calories}</span>
                          <span className="text-[7px] text-zinc-400 block mt-0.5">kcal</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">PROTEIN</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{parseFloat(selectedFood.protein)}</span>
                          <span className="text-[7px] text-zinc-400 block mt-0.5">grams</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">CARBS</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{parseFloat(selectedFood.carbs)}</span>
                          <span className="text-[7px] text-zinc-400 block mt-0.5">grams</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">FAT</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{parseFloat(selectedFood.fat)}</span>
                          <span className="text-[7px] text-zinc-400 block mt-0.5">grams</span>
                        </div>
                      </div>
                    </div>

                  </div>

                ) : (
                  
                  /* Form Input Panel */
                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">FOOD NAME</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Chapati, Grilled Chicken"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CLASSIFICATION</label>
                        <select
                          value={classification}
                          onChange={(e) => setClassification(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="Veg">Vegetarian</option>
                          <option value="Non-Veg">Non-Vegetarian</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">STATUS</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">UNIT TYPE</label>
                        <select
                          value={unitType}
                          onChange={(e) => setUnitType(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          <option value="Number">Number (e.g. pieces)</option>
                          <option value="Gram">Gram</option>
                          <option value="Millilitre">Millilitre</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">SERVING SIZE QUANTITY</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={servingQuantity}
                          onChange={(e) => setServingQuantity(e.target.value)}
                          placeholder="e.g. 100, 1"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                        />
                      </div>
                    </div>

                    <div className="border-t border-zinc-900/60 pt-4 mt-4">
                      <span className="text-[9px] text-zinc-500 tracking-[0.25em] font-black uppercase block mb-3 pl-0.5">NUTRITIONAL PROFILE (PER SERVING)</span>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CALORIES (KCAL)</label>
                          <input
                            type="number"
                            required
                            value={calories}
                            onChange={(e) => setCalories(e.target.value)}
                            placeholder="e.g. 150"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PROTEIN (GRAMS)</label>
                          <input
                            type="number"
                            step="0.1"
                            required
                            value={protein}
                            onChange={(e) => setProtein(e.target.value)}
                            placeholder="e.g. 12.5"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CARBOHYDRATES (GRAMS)</label>
                          <input
                            type="number"
                            step="0.1"
                            required
                            value={carbs}
                            onChange={(e) => setCarbs(e.target.value)}
                            placeholder="e.g. 20.0"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">FAT (GRAMS)</label>
                          <input
                            type="number"
                            step="0.1"
                            required
                            value={fat}
                            onChange={(e) => setFat(e.target.value)}
                            placeholder="e.g. 4.8"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-[#38bdf8]/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-[#38bdf8] hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT FOOD MASTER DETAIL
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
