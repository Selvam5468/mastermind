"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Apple, 
  ClipboardList, Copy, User, ChevronRight, Info, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import GymToast from "@/components/GymToast";
import GymLoader from "@/components/GymLoader";
import Forbidden from "@/components/Forbidden";

interface Member {
  id: number;
  first_name: string;
  last_name: string;
  member_code: string;
}

interface FoodItem {
  id: number;
  name: string;
  classification: "Veg" | "Non-Veg";
  unit_type: string;
  serving_quantity: string;
  calories: number;
  carbs: string;
  protein: string;
  fat: string;
}

interface DietItem {
  id?: number;
  food_item: number;
  food_name?: string;
  food_classification?: string;
  food_unit_type?: string;
  meal_type: "Breakfast" | "Lunch" | "Evening Snack" | "Dinner";
  quantity: string;
  calories?: number;
  carbs?: string;
  protein?: string;
  fat?: string;
}

interface DietPlan {
  id: number;
  plan_name: string;
  description: string;
  is_template: boolean;
  member: number | null;
  member_name?: string;
  calories_target: number;
  protein_grams: number;
  carbs_grams: number;
  fats_grams: number;
  status: "Active" | "Inactive";
  items?: DietItem[];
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

export default function PrepareDietChartPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"All" | "Templates" | "MemberCharts">("All");
  
  const [authorized, setAuthorized] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  // Toast Notification states
  const [toastShow, setToastShow] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "warning" | "error">("success");

  // Sliding Drawer states
  const [panelMode, setPanelMode] = useState<null | "create" | "edit" | "view">(null);
  const [selectedPlan, setSelectedPlan] = useState<DietPlan | null>(null);

  // Form Fields
  const [planName, setPlanName] = useState("");
  const [description, setDescription] = useState("");
  const [isTemplate, setIsTemplate] = useState(true);
  const [associatedMember, setAssociatedMember] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  
  // Writable local meal items in building state
  const [builderItems, setBuilderItems] = useState<DietItem[]>([]);

  // Individual item adder inputs
  const [addMealType, setAddMealType] = useState<"Breakfast" | "Lunch" | "Evening Snack" | "Dinner">("Breakfast");
  const [addFoodId, setAddFoodId] = useState("");
  const [addQuantity, setAddQuantity] = useState("1");

  const fetchData = async () => {
    try {
      // 1. Fetch Food Items
      const foodsRes = await fetch("http://127.0.0.1:8000/api/food-items/");
      if (foodsRes.ok) {
        const foodsData = await foodsRes.json();
        setFoods(foodsData);
      }

      // 2. Fetch Members
      const membersRes = await fetch("http://127.0.0.1:8000/api/members/");
      if (membersRes.ok) {
        const membersData = await membersRes.json();
        setMembers(membersData);
      }

      // 3. Fetch Diet Plans
      const plansRes = await fetch("http://127.0.0.1:8000/api/diets/");
      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setPlans(plansData);
      }
    } catch (err) {
      console.warn("Backend API not reachable. Loading local demo charts.", err);
      showToast("Backend offline. Loading local demo diet charts.", "warning");

      setFoods([
        { id: 1, name: "Chapati", classification: "Veg", unit_type: "Number", serving_quantity: "1.00", calories: 104, carbs: "22.00", protein: "3.00", fat: "0.40" },
        { id: 2, name: "Boiled White Rice", classification: "Veg", unit_type: "Gram", serving_quantity: "100.00", calories: 130, carbs: "28.00", protein: "2.70", fat: "0.30" },
        { id: 3, name: "Boiled Egg (Whole)", classification: "Non-Veg", unit_type: "Number", serving_quantity: "1.00", calories: 78, carbs: "0.60", protein: "6.30", fat: "5.30" },
        { id: 4, name: "Chicken Breast (Grilled)", classification: "Non-Veg", unit_type: "Gram", serving_quantity: "100.00", calories: 165, carbs: "0.00", protein: "31.00", fat: "3.60" }
      ]);

      setMembers([
        { id: 10, first_name: "Rahul", last_name: "Sharma", member_code: "MUFI-MEM-0010" },
        { id: 11, first_name: "Priya", last_name: "Patel", member_code: "MUFI-MEM-0011" }
      ]);

      setPlans([
        {
          id: 1,
          plan_name: "Standard Weight Loss Plan",
          description: "Low carb, high protein base template designed for steady fat reduction.",
          is_template: true,
          member: null,
          calories_target: 1400,
          protein_grams: 110,
          carbs_grams: 130,
          fats_grams: 40,
          status: "Active",
          items: [
            { food_item: 1, food_name: "Chapati", food_classification: "Veg", food_unit_type: "Number", meal_type: "Breakfast", quantity: "2.00", calories: 208, carbs: "44.00", protein: "6.00", fat: "0.80" },
            { food_item: 3, food_name: "Boiled Egg (Whole)", food_classification: "Non-Veg", food_unit_type: "Number", meal_type: "Breakfast", quantity: "2.00", calories: 156, carbs: "1.20", protein: "12.60", fat: "10.60" },
            { food_item: 2, food_name: "Boiled White Rice", food_classification: "Veg", food_unit_type: "Gram", meal_type: "Lunch", quantity: "1.50", calories: 195, carbs: "42.00", protein: "4.05", fat: "0.45" },
            { food_item: 4, food_name: "Chicken Breast (Grilled)", food_classification: "Non-Veg", food_unit_type: "Gram", meal_type: "Lunch", quantity: "2.00", calories: 330, carbs: "0.00", protein: "62.00", fat: "7.20" }
          ]
        },
        {
          id: 2,
          plan_name: "Rahul Sharma - Custom Bulk",
          description: "Hypercaloric customized muscle gain plan.",
          is_template: false,
          member: 10,
          member_name: "Rahul Sharma",
          calories_target: 2800,
          protein_grams: 180,
          carbs_grams: 320,
          fats_grams: 70,
          status: "Active",
          items: [
            { food_item: 2, food_name: "Boiled White Rice", food_classification: "Veg", food_unit_type: "Gram", meal_type: "Lunch", quantity: "3.00", calories: 390, carbs: "84.00", protein: "8.10", fat: "0.90" }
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
        fetchData();
      } else {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(base64));
        const perms = decoded.permissions || {};
        
        if (perms["Diet Management/Prepare Diet Chart"]?.includes("View") || perms["Diet Management"]?.includes("View")) {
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

  // Recompute macros state helper
  const computeMacroTotals = (items: DietItem[]) => {
    let caloriesTotal = 0;
    let carbsTotal = 0;
    let proteinTotal = 0;
    let fatTotal = 0;

    items.forEach(item => {
      const food = foods.find(f => f.id === item.food_item);
      if (food) {
        const qty = parseFloat(item.quantity) || 0;
        caloriesTotal += Math.round(food.calories * qty);
        carbsTotal += parseFloat(food.carbs) * qty;
        proteinTotal += parseFloat(food.protein) * qty;
        fatTotal += parseFloat(food.fat) * qty;
      }
    });

    return {
      calories: caloriesTotal,
      carbs: carbsTotal.toFixed(1),
      protein: proteinTotal.toFixed(1),
      fat: fatTotal.toFixed(1)
    };
  };

  const currentTotals = computeMacroTotals(builderItems);

  const handleOpenCreate = () => {
    setSelectedPlan(null);
    setPlanName("");
    setDescription("");
    setIsTemplate(true);
    setAssociatedMember("");
    setStatus("Active");
    setBuilderItems([]);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setPanelMode("create");
  };

  const handleOpenEdit = (plan: DietPlan) => {
    setSelectedPlan(plan);
    setPlanName(plan.plan_name);
    setDescription(plan.description);
    setIsTemplate(plan.is_template);
    setAssociatedMember(plan.member ? plan.member.toString() : "");
    setStatus(plan.status);
    setBuilderItems(plan.items || []);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setPanelMode("edit");
  };

  const handleOpenView = (plan: DietPlan) => {
    setSelectedPlan(plan);
    setPanelMode("view");
  };

  // Copy/Customize template action
  const handleCloneTemplate = (plan: DietPlan) => {
    setSelectedPlan(null);
    setPlanName(`${plan.plan_name} (Copy)`);
    setDescription(plan.description);
    setIsTemplate(false); // Default to member-customized plan
    setAssociatedMember("");
    setStatus("Active");
    setBuilderItems(plan.items || []);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setPanelMode("create");
    showToast("Template copied to builder. Customize member & meal values.", "success");
  };

  // Builder functions
  const handleAddFoodToBuilder = () => {
    if (!addFoodId) {
      showToast("Select a food item first.", "error");
      return;
    }
    const food = foods.find(f => f.id === parseInt(addFoodId));
    if (!food) return;

    const newItem: DietItem = {
      food_item: food.id,
      food_name: food.name,
      food_classification: food.classification,
      food_unit_type: food.unit_type,
      meal_type: addMealType,
      quantity: parseFloat(addQuantity).toFixed(2)
    };

    setBuilderItems([...builderItems, newItem]);
    setAddQuantity("1");
    showToast(`Added ${food.name} to ${addMealType}.`, "success");
  };

  const handleRemoveFoodFromBuilder = (index: number) => {
    setBuilderItems(builderItems.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (builderItems.length === 0) {
      showToast("Please add at least one food item to this diet chart.", "error");
      return;
    }

    const payload = {
      plan_name: planName,
      description,
      is_template: isTemplate,
      member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
      status,
      items: builderItems.map(item => ({
        food_item: item.food_item,
        meal_type: item.meal_type,
        quantity: parseFloat(item.quantity)
      }))
    };

    try {
      let url = "http://127.0.0.1:8000/api/diets/";
      let method = "POST";

      if (panelMode === "edit" && selectedPlan) {
        url = `http://127.0.0.1:8000/api/diets/${selectedPlan.id}/`;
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
            ? "New diet chart created successfully!" 
            : "Diet chart layout modified.", 
          "success"
        );
        fetchData();
        setPanelMode(null);
      } else {
        const errors = await res.json();
        showToast(formatApiErrors(errors) || "Failed to commit diet chart.", "error");
      }
    } catch (err) {
      console.error("API error submitting diet plan:", err);
      // Offline mock fallback
      const fullItems = builderItems.map(item => {
        const food = foods.find(f => f.id === item.food_item);
        const qty = parseFloat(item.quantity) || 1.0;
        return {
          ...item,
          food_name: food?.name || "Unknown Food",
          food_classification: food?.classification || "Veg",
          food_unit_type: food?.unit_type || "Gram",
          calories: food ? Math.round(food.calories * qty) : 0,
          carbs: food ? (parseFloat(food.carbs) * qty).toFixed(2) : "0.00",
          protein: food ? (parseFloat(food.protein) * qty).toFixed(2) : "0.00",
          fat: food ? (parseFloat(food.fat) * qty).toFixed(2) : "0.00"
        };
      });

      const memberObj = members.find(m => m.id.toString() === associatedMember);

      const computed = computeMacroTotals(builderItems);

      if (panelMode === "create") {
        const dummy: DietPlan = {
          id: Date.now(),
          plan_name: planName,
          description,
          is_template: isTemplate,
          member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
          member_name: memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          calories_target: computed.calories,
          protein_grams: parseInt(computed.protein),
          carbs_grams: parseInt(computed.carbs),
          fats_grams: parseInt(computed.fat),
          status,
          items: fullItems
        };
        setPlans([dummy, ...plans]);
        showToast("Offline: diet chart stored in local memory.", "success");
      } else if (panelMode === "edit" && selectedPlan) {
        setPlans(plans.map(p => p.id === selectedPlan.id ? {
          ...p,
          plan_name: planName,
          description,
          is_template: isTemplate,
          member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
          member_name: memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          calories_target: computed.calories,
          protein_grams: parseInt(computed.protein),
          carbs_grams: parseInt(computed.carbs),
          fats_grams: parseInt(computed.fat),
          status,
          items: fullItems
        } : p));
        showToast("Offline: diet chart updated in local memory.", "success");
      }
      setPanelMode(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Warning: Purging this diet chart will delete all associated nutritional schedules. Continue?")) return;
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/diets/${id}/`, {
        method: "DELETE"
      });
      if (res.ok) {
        showToast("Diet chart purged successfully.", "success");
        fetchData();
      }
    } catch (err) {
      console.error("API error deleting diet plan:", err);
      setPlans(plans.filter(p => p.id !== id));
      showToast("Offline: diet plan purged from local memory.", "success");
    }
  };

  const filteredPlans = plans.filter(p => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = p.plan_name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query) || (p.member_name && p.member_name.toLowerCase().includes(query));
    
    const matchesType = filterType === "All" || 
      (filterType === "Templates" && p.is_template) || 
      (filterType === "MemberCharts" && !p.is_template);
    
    return matchesSearch && matchesType;
  });

  if (loading) {
    return <GymLoader message="SYNCING DIET CHARTS & MEALS" />;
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
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-center">
        
        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] text-red-500 font-bold tracking-[0.4em] uppercase block mb-1">
              MU-FI DIET MASTER PLANS
            </span>
            <h1 className="text-3xl font-black tracking-wide text-zinc-100 uppercase">
              PREPARE DIET CHART
            </h1>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs uppercase tracking-widest rounded-lg px-5 py-3.5 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>CREATE DIET CHART</span>
          </button>
        </div>

        {/* Search controls */}
        <div className="w-full flex flex-col sm:flex-row gap-4 mb-6">
          <div className="w-full max-w-md relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plans, members..."
              className="w-full bg-zinc-950/80 border border-zinc-900 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/20 rounded-lg py-3 pl-11 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all duration-300"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-zinc-950/80 border border-zinc-900 text-xs text-zinc-300 px-4 py-3 rounded-lg outline-none cursor-pointer focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/20 transition-all"
            >
              <option value="All">All Diet Charts</option>
              <option value="Templates">Standard Templates Only</option>
              <option value="MemberCharts">Customized Member Charts</option>
            </select>
          </div>
        </div>

        {/* Charts list grid */}
        {filteredPlans.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            className="w-full glassmorphism rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
          >
            <div className="w-24 h-24 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center mb-6 shadow-inner text-zinc-600">
              <ClipboardList className="w-10 h-10 stroke-[1.25]" />
            </div>
            <h3 className="text-lg font-bold tracking-widest text-zinc-300 uppercase mb-2">
              NO DIET CHARTS DEFINED
            </h3>
            <p className="text-zinc-600 text-[10px] tracking-[0.25em] max-w-sm leading-relaxed uppercase mb-0">
              There are no templates or customized charts mapped. Create your first base templates to establish nutrition benchmarks.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPlans.map(plan => (
              <motion.div 
                key={plan.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glassmorphism rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase mb-2 ${
                        plan.is_template 
                          ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" 
                          : "bg-red-500/10 border border-red-500/20 text-red-500"
                      }`}>
                        {plan.is_template ? "Standard Template" : "Custom Member Copy"}
                      </span>
                      <h3 className="text-lg font-black tracking-wide text-zinc-100 uppercase">{plan.plan_name}</h3>
                      {plan.member_name && (
                        <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-1 uppercase font-semibold">
                          <User className="w-3.5 h-3.5 text-red-500" />
                          <span>MEMBER: {plan.member_name}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-1.5">
                      {plan.is_template && (
                        <button 
                          onClick={() => handleCloneTemplate(plan)}
                          className="p-2 border border-zinc-900 bg-zinc-950/80 hover:border-amber-500/40 rounded text-zinc-400 hover:text-amber-500 transition-all cursor-pointer"
                          title="CLONE & CUSTOMIZE FOR MEMBER"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleOpenView(plan)}
                        className="p-2 border border-zinc-900 bg-zinc-950/80 hover:border-zinc-700 rounded text-zinc-400 hover:text-white transition-all cursor-pointer"
                        title="VIEW DETAILS"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(plan)}
                        className="p-2 border border-zinc-900 bg-zinc-950/80 hover:border-amber-500/40 rounded text-zinc-400 hover:text-amber-500 transition-all cursor-pointer"
                        title="EDIT PLAN"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(plan.id)}
                        className="p-2 border border-zinc-900 bg-zinc-950/80 hover:border-red-500/40 rounded text-zinc-400 hover:text-red-500 transition-all cursor-pointer"
                        title="PURGE PLAN"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-zinc-400 text-xs font-medium leading-relaxed mb-6 line-clamp-2 uppercase">
                    {plan.description || "No description provided."}
                  </p>
                </div>

                {/* Macro Target Summary */}
                <div className="bg-zinc-950/40 border border-zinc-900/60 rounded-xl p-4 mt-auto">
                  <span className="text-[8px] text-red-500 tracking-[0.25em] font-black block uppercase mb-3">NUTRITIONAL YIELD PER DAY</span>
                  
                  <div className="grid grid-cols-4 gap-2 text-center text-zinc-300">
                    <div>
                      <span className="text-[7px] text-zinc-500 block uppercase">CALORIES</span>
                      <span className="text-xs font-mono font-bold text-amber-500 mt-0.5 block">{plan.calories_target} kcal</span>
                    </div>
                    <div>
                      <span className="text-[7px] text-zinc-500 block uppercase">PROTEIN</span>
                      <span className="text-xs font-mono mt-0.5 block">{plan.protein_grams}g</span>
                    </div>
                    <div>
                      <span className="text-[7px] text-zinc-500 block uppercase">CARBS</span>
                      <span className="text-xs font-mono mt-0.5 block">{plan.carbs_grams}g</span>
                    </div>
                    <div>
                      <span className="text-[7px] text-zinc-500 block uppercase">FAT</span>
                      <span className="text-xs font-mono mt-0.5 block">{plan.fats_grams}g</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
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
              className="w-full max-w-[540px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
            >
              
              {/* Header */}
              <div className="p-6 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div>
                  <span className="text-[8px] text-zinc-500 tracking-[0.25em] font-bold block uppercase mb-1">
                    {panelMode === "create" ? "INGEST PLAN" : panelMode === "edit" ? "COMMIT MATRIX" : "NUTRITION DOSSIER"}
                  </span>
                  <h3 className="text-lg font-black tracking-widest text-white uppercase">
                    {panelMode === "create" ? "PREPARE DIET CHART" : panelMode === "edit" ? "EDIT DIET CHART" : `${selectedPlan?.plan_name}`}
                  </h3>
                </div>

                <button 
                  onClick={() => setPanelMode(null)}
                  className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable container */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {panelMode === "view" && selectedPlan ? (
                  
                  /* Dossier detail view */
                  <div className="space-y-6 font-sans">
                    
                    <div className="flex items-center gap-4 bg-zinc-900/30 border border-zinc-900 rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-black border border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.2)] flex items-center justify-center text-xl font-bold text-amber-500">
                        <ClipboardList className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-red-500 font-bold block tracking-wider mb-0.5">{selectedPlan.is_template ? "Standard Template" : "Custom Member Copy"}</span>
                        <h4 className="text-base font-bold text-white uppercase">{selectedPlan.plan_name}</h4>
                      </div>
                    </div>

                    <div className="bg-zinc-900/10 border border-zinc-900/60 p-4 rounded-lg">
                      <span className="text-[8px] text-zinc-500 tracking-wider uppercase block mb-1">Plan Description</span>
                      <p className="text-xs text-zinc-300 font-medium leading-relaxed uppercase">{selectedPlan.description || "No description provided."}</p>
                    </div>

                    {selectedPlan.member_name && (
                      <div className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-lg flex items-center gap-3">
                        <User className="w-4 h-4 text-red-500" />
                        <div>
                          <span className="text-[7px] text-zinc-500 uppercase tracking-widest block">Assigned Member Link</span>
                          <span className="text-xs font-bold text-zinc-200 uppercase">{selectedPlan.member_name}</span>
                        </div>
                      </div>
                    )}

                    {/* Meal Schedules */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] text-red-500 font-bold tracking-[0.25em] uppercase border-b border-zinc-900 pb-2 pl-1">MEAL SCHEDULING DETAILS</h4>
                      
                      {["Breakfast", "Lunch", "Evening Snack", "Dinner"].map(mealType => {
                        const mealItems = selectedPlan.items?.filter(item => item.meal_type === mealType) || [];
                        if (mealItems.length === 0) return null;
                        
                        return (
                          <div key={mealType} className="bg-zinc-900/10 border border-zinc-900 rounded-xl p-4 space-y-2">
                            <span className="text-xs font-black text-amber-500 uppercase tracking-widest block border-b border-zinc-900 pb-1.5">{mealType}</span>
                            
                            <div className="space-y-2.5 pl-1">
                              {mealItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-xs">
                                  <div>
                                    <span className="font-bold text-zinc-200 uppercase block">{item.food_name}</span>
                                    <span className="text-[9px] text-zinc-500 block uppercase mt-0.5">Quantity: {parseFloat(item.quantity || "1")} {item.food_unit_type}</span>
                                  </div>

                                  <div className="flex gap-4 font-mono text-[10px] text-zinc-400">
                                    <span className="text-amber-500 font-semibold">{item.calories} kcal</span>
                                    <span>P: {parseFloat(item.protein || "0")}g</span>
                                    <span>C: {parseFloat(item.carbs || "0")}g</span>
                                    <span>F: {parseFloat(item.fat || "0")}g</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Total Yield Summary card */}
                    <div className="bg-zinc-900/30 border border-red-500/15 p-5 rounded-xl space-y-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
                      <h4 className="text-[10px] text-red-500 font-bold tracking-[0.25em] uppercase border-b border-zinc-900 pb-2">TOTAL DAILY MACRO COUNTS</h4>
                      
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">CALORIES</span>
                          <span className="text-sm font-bold text-amber-500 block mt-1 font-mono">{selectedPlan.calories_target}</span>
                          <span className="text-[7px] text-zinc-600 block mt-0.5">kcal</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">PROTEIN</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{selectedPlan.protein_grams}</span>
                          <span className="text-[7px] text-zinc-600 block mt-0.5">grams</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">CARBS</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{selectedPlan.carbs_grams}</span>
                          <span className="text-[7px] text-zinc-600 block mt-0.5">grams</span>
                        </div>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
                          <span className="text-[8px] text-zinc-500 block uppercase">FAT</span>
                          <span className="text-sm font-bold text-zinc-200 block mt-1 font-mono">{selectedPlan.fats_grams}</span>
                          <span className="text-[7px] text-zinc-600 block mt-0.5">grams</span>
                        </div>
                      </div>
                    </div>

                  </div>

                ) : (
                  
                  /* Interactive Form Builder */
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Basic details */}
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PLAN / CHART NAME</label>
                        <input
                          type="text"
                          required
                          value={planName}
                          onChange={(e) => setPlanName(e.target.value)}
                          placeholder="e.g. Weight Loss Diet, Bulk Plan"
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PLAN DESCRIPTION</label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Outline the rules/instructions for this dietary schedule..."
                          rows={2}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">CHART SCOPE</label>
                          <select
                            value={isTemplate ? "true" : "false"}
                            onChange={(e) => setIsTemplate(e.target.value === "true")}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          >
                            <option value="true">Standard Template</option>
                            <option value="false">Customized Member copy</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">STATUS</label>
                          <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as any)}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>

                      {!isTemplate && (
                        <div className="space-y-1.5 bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">MAP TO ACTIVE GYM MEMBER</label>
                          <select
                            value={associatedMember}
                            onChange={(e) => setAssociatedMember(e.target.value)}
                            required={!isTemplate}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-300 outline-none transition-all cursor-pointer shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          >
                            <option value="">Select Member...</option>
                            {members.map(m => (
                              <option key={m.id} value={m.id}>
                                {m.first_name} {m.last_name} ({m.member_code})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Meal Schedule Builder Grid */}
                    <div className="border-t border-zinc-900 pt-4 space-y-4">
                      <span className="text-[9px] text-red-500 tracking-[0.25em] font-black block uppercase pl-0.5">MEAL SCHEDULER BUILDER</span>

                      {/* Adder Form */}
                      <div className="bg-zinc-900/10 border border-zinc-900 rounded-xl p-4 space-y-3">
                        <span className="text-[9px] text-zinc-500 tracking-wider uppercase block">Add food item to plan</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={addMealType}
                            onChange={(e) => setAddMealType(e.target.value as any)}
                            className="w-full bg-zinc-950 border border-zinc-800 text-xs px-3 py-2.5 rounded-lg outline-none cursor-pointer"
                          >
                            <option value="Breakfast">Breakfast</option>
                            <option value="Lunch">Lunch</option>
                            <option value="Evening Snack">Evening Snack</option>
                            <option value="Dinner">Dinner</option>
                          </select>

                          <select
                            value={addFoodId}
                            onChange={(e) => setAddFoodId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 text-xs px-3 py-2.5 rounded-lg outline-none cursor-pointer"
                          >
                            <option value="">Select Food Item...</option>
                            {foods.map(f => (
                              <option key={f.id} value={f.id}>
                                {f.name} ({parseFloat(f.serving_quantity)} {f.unit_type})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex gap-3">
                          <input
                            type="number"
                            step="0.01"
                            value={addQuantity}
                            onChange={(e) => setAddQuantity(e.target.value)}
                            placeholder="Servings (e.g. 1, 1.5)"
                            className="w-full bg-zinc-950 border border-zinc-800 text-xs px-3 py-2.5 rounded-lg outline-none font-mono"
                          />
                          <button
                            type="button"
                            onClick={handleAddFoodToBuilder}
                            className="bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs px-5 py-2.5 rounded-lg uppercase tracking-wider shrink-0 cursor-pointer"
                          >
                            ADD ITEM
                          </button>
                        </div>
                      </div>

                      {/* Display added foods grouped by meal */}
                      <div className="space-y-3 mt-4">
                        {["Breakfast", "Lunch", "Evening Snack", "Dinner"].map(mealType => {
                          const mealItems = builderItems.filter(item => item.meal_type === mealType);
                          if (mealItems.length === 0) return null;

                          return (
                            <div key={mealType} className="bg-zinc-900/10 border border-zinc-900/60 rounded-xl p-3.5 space-y-2">
                              <span className="text-xs font-bold text-amber-500 uppercase tracking-widest block border-b border-zinc-900 pb-1">{mealType}</span>
                              <div className="space-y-2">
                                {builderItems.map((item, idx) => {
                                  if (item.meal_type !== mealType) return null;
                                  
                                  const food = foods.find(f => f.id === item.food_item);
                                  const qty = parseFloat(item.quantity) || 1.0;
                                  const cal = food ? Math.round(food.calories * qty) : 0;

                                  return (
                                    <div key={idx} className="flex justify-between items-center text-xs py-0.5 bg-black/10 rounded px-2">
                                      <div>
                                        <span className="font-bold text-zinc-300 uppercase">{item.food_name || food?.name}</span>
                                        <span className="text-[8px] text-zinc-500 ml-2 uppercase">({qty} servings)</span>
                                      </div>
                                      
                                      <div className="flex items-center gap-3">
                                        <span className="font-mono text-amber-500">{cal} kcal</span>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveFoodFromBuilder(idx)}
                                          className="text-red-500 hover:text-red-400 hover:bg-red-950/20 p-1 rounded cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Recalculating Macros Tracker */}
                    <div className="bg-zinc-900/40 border border-zinc-900 p-4 rounded-xl mt-6 space-y-3">
                      <div className="flex items-center gap-2 text-amber-500">
                        <Info className="w-4 h-4" />
                        <span className="text-[9px] text-zinc-300 font-black tracking-widest uppercase">LIVE DAILY COUNTER PREVIEW</span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="bg-zinc-950 p-2.5 rounded border border-zinc-900">
                          <span className="text-[7px] text-zinc-500 block uppercase">CALORIES</span>
                          <span className="text-xs font-mono font-bold text-amber-500 block mt-0.5">{currentTotals.calories} kcal</span>
                        </div>
                        <div className="bg-zinc-950 p-2.5 rounded border border-zinc-900">
                          <span className="text-[7px] text-zinc-500 block uppercase">PROTEIN</span>
                          <span className="text-xs font-mono font-bold text-zinc-200 block mt-0.5">{currentTotals.protein}g</span>
                        </div>
                        <div className="bg-zinc-950 p-2.5 rounded border border-zinc-900">
                          <span className="text-[7px] text-zinc-500 block uppercase">CARBS</span>
                          <span className="text-xs font-mono font-bold text-zinc-200 block mt-0.5">{currentTotals.carbs}g</span>
                        </div>
                        <div className="bg-zinc-950 p-2.5 rounded border border-zinc-900">
                          <span className="text-[7px] text-zinc-500 block uppercase">FAT</span>
                          <span className="text-xs font-mono font-bold text-zinc-200 block mt-0.5">{currentTotals.fat}g</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full relative overflow-hidden bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black rounded-lg py-3.5 px-4 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer mt-8"
                    >
                      COMMIT DIET CHART CONFIG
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

      <footer className="border-t border-zinc-900 bg-black/20 text-center py-6 text-[9px] text-zinc-600 tracking-[0.2em] uppercase mt-12">
        <span>© 2026 MU-FI MUSCLE FITNESS STUDIO // ALL RIGHTS SECURED ELITE INC.</span>
      </footer>
    </div>
  );
}
