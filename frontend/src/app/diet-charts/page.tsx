"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, Search, Edit2, Eye, Trash2, X, Apple, 
  ClipboardList, Copy, User, ChevronRight, ChevronDown, Info, AlertCircle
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
  food_serving_quantity?: string | number;
  meal_type: "Breakfast" | "Lunch" | "Evening Snack" | "Dinner";
  day_of_week?: string;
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
  bmi_range?: string;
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
  const [bmiRange, setBmiRange] = useState("");
  const [isTemplate, setIsTemplate] = useState(true);
  const [associatedMember, setAssociatedMember] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  
  // Writable local meal items in building state
  const [builderItems, setBuilderItems] = useState<DietItem[]>([]);

  // Individual item adder inputs
  const [addFoodId, setAddFoodId] = useState("");
  const [addQuantity, setAddQuantity] = useState("1");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);
  const [targetCalories, setTargetCalories] = useState<string>("");

  const [foodSearch, setFoodSearch] = useState("");
  const [foodFilter, setFoodFilter] = useState<"All"|"Veg"|"Non-Veg">("All");
  const [isFoodDropdownOpen, setIsFoodDropdownOpen] = useState(false);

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
    const days = ["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let totalCal = 0;
    let totalCarb = 0;
    let totalPro = 0;
    let totalFat = 0;
    let activeDaysCount = 0;

    days.forEach(day => {
      const dayItems = items.filter(i => i.day_of_week === day || i.day_of_week === "All Days");
      if (dayItems.length > 0) {
        activeDaysCount++;
        dayItems.forEach(item => {
          const food = foods.find(f => f.id === item.food_item);
          if (food) {
            const qty = parseFloat(item.quantity) || 0;
            totalCal += Math.round(food.calories * qty);
            totalCarb += parseFloat(food.carbs) * qty;
            totalPro += parseFloat(food.protein) * qty;
            totalFat += parseFloat(food.fat) * qty;
          }
        });
      }
    });

    const divisor = activeDaysCount > 0 ? activeDaysCount : 1;

    return {
      calories: Math.round(totalCal / divisor),
      carbs: (totalCarb / divisor).toFixed(1),
      protein: (totalPro / divisor).toFixed(1),
      fat: (totalFat / divisor).toFixed(1)
    };
  };

  const currentTotals = computeMacroTotals(builderItems);

  const handleOpenCreate = () => {
    setSelectedPlan(null);
    setPlanName("");
    setDescription("");
    setBmiRange("");
    setIsTemplate(true);
    setAssociatedMember("");
    setStatus("Active");
    setBuilderItems([]);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setSelectedDays([]);
    setSelectedSessions([]);
    setTargetCalories("");
    setPanelMode("create");
  };

  const handleOpenEdit = (plan: DietPlan) => {
    setSelectedPlan(plan);
    setPlanName(plan.plan_name);
    setDescription(plan.description || "");
    setBmiRange(plan.bmi_range || "");
    setIsTemplate(plan.is_template);
    setAssociatedMember(plan.member ? plan.member.toString() : "");
    setStatus(plan.status);
    setBuilderItems(plan.items || []);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setSelectedDays([]);
    setSelectedSessions([]);
    setTargetCalories(plan.calories_target ? plan.calories_target.toString() : "");
    setPanelMode("edit");
  };

  const handleOpenView = (plan: DietPlan) => {
    setSelectedPlan(plan);
    setPanelMode("view");
  };

  const handleCloneTemplate = (plan: DietPlan) => {
    setSelectedPlan(null);
    setPlanName(`${plan.plan_name} (Copy)`);
    setDescription(plan.description || "");
    setBmiRange(plan.bmi_range || "");
    setIsTemplate(false);
    setAssociatedMember("");
    setStatus("Active");
    setBuilderItems(plan.items || []);
    setAddFoodId(foods.length > 0 ? foods[0].id.toString() : "");
    setAddQuantity("1");
    setSelectedDays([]);
    setSelectedSessions([]);
    setTargetCalories(plan.calories_target ? plan.calories_target.toString() : "");
    setPanelMode("create");
    showToast("Template copied to builder. Customize member & meal values.", "success");
  };

  const handleAddFoodToBuilder = () => {
    if (!addFoodId) {
      showToast("Select a food item first.", "error");
      return;
    }
    if (selectedDays.length === 0 || selectedSessions.length === 0) {
      showToast("Select at least one day and one session.", "error");
      return;
    }
    const food = foods.find(f => f.id === parseInt(addFoodId));
    if (!food) return;

    const target = parseInt(targetCalories);
    if (!isNaN(target) && target > 0) {
      const qty = parseFloat(addQuantity) || 1.0;
      const addedCalsPerDay = Math.round(food.calories * qty) * selectedSessions.length;

      for (const day of selectedDays) {
        const dayItems = builderItems.filter(i => i.day_of_week === day || i.day_of_week === "All Days");
        const currentDayCals = dayItems.reduce((sum, item) => {
          const f = foods.find(x => x.id === item.food_item);
          return sum + (f ? Math.round(f.calories * parseFloat(item.quantity)) : 0);
        }, 0);

        if (currentDayCals + addedCalsPerDay > target) {
          showToast(`Cannot add food: Exceeds target calories of ${target} kcal on ${day}.`, "error");
          return;
        }
      }
    }

    const newItems: DietItem[] = [];
    selectedDays.forEach(day => {
      selectedSessions.forEach(session => {
        newItems.push({
          food_item: food.id,
          food_name: food.name,
          food_classification: food.classification,
          food_unit_type: food.unit_type,
          food_serving_quantity: food.serving_quantity,
          meal_type: session as "Breakfast" | "Lunch" | "Evening Snack" | "Dinner",
          day_of_week: day,
          quantity: addQuantity
        });
      });
    });

    setBuilderItems([...builderItems, ...newItems]);
    showToast(`Added ${food.name} to selected sessions.`, "success");
    setSelectedDays([]);
    setSelectedSessions([]);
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
      bmi_range: bmiRange,
      is_template: isTemplate,
      member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
      status,
      calories_target: targetCalories ? parseInt(targetCalories) : undefined,
      items: builderItems.map(item => ({
        food_item: item.food_item,
        meal_type: item.meal_type,
        day_of_week: item.day_of_week || "All Days",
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
        let errors;
        try {
          errors = await res.json();
        } catch (e) {
          errors = `Server Error (${res.status}): Diet Plan could not be saved.`;
        }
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
          bmi_range: bmiRange,
          is_template: isTemplate,
          member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
          member_name: memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          calories_target: targetCalories ? parseInt(targetCalories) : computed.calories,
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
          bmi_range: bmiRange,
          is_template: isTemplate,
          member: isTemplate ? null : (associatedMember ? parseInt(associatedMember) : null),
          member_name: memberObj ? `${memberObj.first_name} ${memberObj.last_name}` : undefined,
          calories_target: targetCalories ? parseInt(targetCalories) : computed.calories,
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

      {/* Sliding Drawer & Popup Modal */}
      <AnimatePresence>
        {panelMode && (
          <div className={`fixed inset-0 z-50 flex ${panelMode === "view" ? "items-center justify-center p-4 sm:p-6" : "justify-end"}`}>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: panelMode === "view" ? 0.4 : 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelMode(null)}
              className={`absolute inset-0 bg-black ${panelMode === "view" ? "backdrop-blur-sm" : ""}`}
            />

            <motion.div
              initial={panelMode === "view" ? { opacity: 0, scale: 0.95, y: 20 } : { x: "100%" }}
              animate={panelMode === "view" ? { opacity: 1, scale: 1, y: 0 } : { x: 0 }}
              exit={panelMode === "view" ? { opacity: 0, scale: 0.95, y: 20 } : { x: "100%" }}
              transition={panelMode === "view" ? { duration: 0.2 } : { type: "spring", stiffness: 300, damping: 30 }}
              className={
                panelMode === "view"
                  ? "w-full max-w-[900px] max-h-[95vh] bg-white rounded-2xl shadow-2xl relative z-10 flex flex-col overflow-hidden"
                  : "w-full max-w-[540px] h-full bg-zinc-950 border-l border-zinc-900 relative z-10 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.9)]"
              }
            >
              
              {/* Header */}
              <div className={`p-6 flex justify-between items-center shrink-0 ${panelMode === "view" ? "bg-white border-b border-gray-100" : "bg-black/40 border-b border-zinc-900"}`}>
                <div>
                  <span className={`text-[8px] tracking-[0.25em] font-bold block uppercase mb-1 ${panelMode === "view" ? "text-gray-400" : "text-zinc-500"}`}>
                    {panelMode === "create" ? "INGEST PLAN" : panelMode === "edit" ? "COMMIT MATRIX" : "NUTRITION DOSSIER"}
                  </span>
                  <h3 className={`text-xl font-black tracking-widest uppercase ${panelMode === "view" ? "text-slate-900 font-serif" : "text-white"}`}>
                    {panelMode === "create" ? "PREPARE DIET CHART" : panelMode === "edit" ? "EDIT DIET CHART" : `${selectedPlan?.plan_name}`}
                  </h3>
                </div>

                <button 
                  onClick={() => setPanelMode(null)}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${panelMode === "view" ? "text-gray-400 hover:text-slate-700 hover:bg-gray-100" : "text-zinc-500 hover:text-white hover:bg-zinc-900"}`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable container */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">

                {panelMode === "view" && selectedPlan ? (
                  
                  /* Dossier detail view */
                  <div className="space-y-6 font-sans">
                    
                    <div className="flex items-center gap-4 bg-white border border-gray-100 shadow-sm rounded-xl p-4">
                      <div className="w-14 h-14 rounded-lg bg-orange-50 border border-amber-200 flex items-center justify-center text-xl font-bold text-red-500">
                        <ClipboardList className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[10px] text-red-500 font-bold block tracking-wider mb-0.5">{selectedPlan.is_template ? "Standard Template" : "Custom Member Copy"}</span>
                        <h4 className="text-xl font-bold text-slate-900 uppercase font-serif">{selectedPlan.plan_name}</h4>
                      </div>
                    </div>

                    <div className="bg-[#f2f4f6] p-4 rounded-lg">
                      <span className="text-[8px] text-gray-500 tracking-wider uppercase block mb-1">Plan Description</span>
                      <p className="text-xs text-slate-500 font-bold leading-relaxed uppercase">{selectedPlan.description || "No description provided."}</p>
                    </div>

                    {selectedPlan.bmi_range && (
                      <div className="bg-[#f2f4f6] p-4 rounded-lg flex items-center gap-3 border-l-4 border-amber-500">
                        <Info className="w-4 h-4 text-amber-500" />
                        <div>
                          <span className="text-[7px] text-gray-500 uppercase tracking-widest block">Target BMI Range</span>
                          <span className="text-xs font-bold text-slate-800 uppercase">{selectedPlan.bmi_range}</span>
                        </div>
                      </div>
                    )}

                    {selectedPlan.member_name && (
                      <div className="bg-[#f2f4f6] p-4 rounded-lg flex items-center gap-3">
                        <User className="w-4 h-4 text-red-500" />
                        <div>
                          <span className="text-[7px] text-gray-500 uppercase tracking-widest block">Assigned Member Link</span>
                          <span className="text-xs font-bold text-slate-800 uppercase">{selectedPlan.member_name}</span>
                        </div>
                      </div>
                    )}

                    {/* Total Yield Summary card */}
                    <div className="bg-[#9ca3af] p-5 rounded-xl space-y-4 shadow-sm relative overflow-hidden">
                      <h4 className="text-[10px] text-[#ef4444] font-bold tracking-[0.25em] uppercase border-b border-gray-500/30 pb-2 relative z-10">NUTRITIONAL YIELD PER DAY</h4>
                      
                      <div className="flex justify-around text-center relative z-10 mt-4 mb-2">
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] text-[#6b7280] block uppercase font-bold tracking-wider mb-1">CALORIES</span>
                          <span className="text-sm font-bold text-[#ef4444] block">{selectedPlan.calories_target} kcal</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] text-[#6b7280] block uppercase font-bold tracking-wider mb-1">PROTEIN</span>
                          <span className="text-sm font-bold text-slate-800 block">{selectedPlan.protein_grams}g</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] text-[#6b7280] block uppercase font-bold tracking-wider mb-1">CARBS</span>
                          <span className="text-sm font-bold text-slate-800 block">{selectedPlan.carbs_grams}g</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] text-[#6b7280] block uppercase font-bold tracking-wider mb-1">FAT</span>
                          <span className="text-sm font-bold text-slate-800 block">{selectedPlan.fats_grams}g</span>
                        </div>
                      </div>
                    </div>

                    {/* Meal Schedules */}
                    <div className="space-y-4">
                      
                      {/* Visual Monthly Diet Chart Table based on User Reference */}
                      <div className="mt-4 mb-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                        <div className="bg-slate-50 py-8 text-center border-b border-slate-200 relative overflow-hidden">
                          {/* Decorative soft flares */}
                          <div className="absolute top-0 left-0 w-32 h-32 bg-amber-100/50 rounded-full blur-[40px] -translate-x-1/2 -translate-y-1/2"></div>
                          <div className="absolute bottom-0 right-0 w-32 h-32 bg-indigo-100/50 rounded-full blur-[40px] translate-x-1/2 translate-y-1/2"></div>
                          
                          <h2 className="text-4xl font-serif text-slate-800 tracking-wider relative z-10 font-black uppercase drop-shadow-sm leading-tight">
                            Monthly Diet<br />Chart
                          </h2>
                        </div>
                        
                        <div className="overflow-x-auto p-4 bg-white">
                          <table className="w-full text-center border-collapse shadow-xl min-w-[500px]">
                            <thead>
                              <tr className="bg-white text-slate-500 text-[11px] uppercase tracking-widest font-bold">
                                <th className="border border-slate-200 p-3.5 w-[15%]">Day</th>
                                <th className="border border-slate-200 p-3.5 w-[20%]">Breakfast</th>
                                <th className="border border-slate-200 p-3.5 w-[20%]">Lunch</th>
                                <th className="border border-slate-200 p-3.5 w-[25%]">Snack</th>
                                <th className="border border-slate-200 p-3.5 w-[20%]">Dinner</th>
                              </tr>
                            </thead>
                            <tbody>
                              {["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                                <tr key={day} className="text-slate-700 text-[11px] sm:text-xs font-semibold">
                                  <td className="bg-slate-50 border border-slate-200 p-3 font-black uppercase text-slate-700">{day}</td>
                                  <td className="bg-amber-50 border border-amber-200 p-3 text-amber-900">
                                    {selectedPlan.items?.filter(i => i.meal_type === "Breakfast" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                      selectedPlan.items.filter(i => i.meal_type === "Breakfast" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i, idx) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-amber-700 mt-0.5">({parseFloat(i.food_serving_quantity as string) || parseFloat(i.quantity)} {i.food_unit_type || 'Serving'})</span></div>)
                                    ) : <span className="text-amber-300">-</span>}
                                  </td>
                                  <td className="bg-emerald-50 border border-emerald-200 p-3 text-emerald-900">
                                    {selectedPlan.items?.filter(i => i.meal_type === "Lunch" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                      selectedPlan.items.filter(i => i.meal_type === "Lunch" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i, idx) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-emerald-700 mt-0.5">({parseFloat(i.food_serving_quantity as string) || parseFloat(i.quantity)} {i.food_unit_type || 'Serving'})</span></div>)
                                    ) : <span className="text-emerald-300">-</span>}
                                  </td>
                                  <td className="bg-rose-50 border border-rose-200 p-3 text-rose-900">
                                    {selectedPlan.items?.filter(i => i.meal_type === "Evening Snack" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                      selectedPlan.items.filter(i => i.meal_type === "Evening Snack" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i, idx) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-rose-700 mt-0.5">({parseFloat(i.food_serving_quantity as string) || parseFloat(i.quantity)} {i.food_unit_type || 'Serving'})</span></div>)
                                    ) : <span className="text-rose-300">-</span>}
                                  </td>
                                  <td className="bg-indigo-50 border border-indigo-200 p-3 text-indigo-900">
                                    {selectedPlan.items?.filter(i => i.meal_type === "Dinner" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                      selectedPlan.items.filter(i => i.meal_type === "Dinner" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i, idx) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-indigo-700 mt-0.5">({parseFloat(i.food_serving_quantity as string) || parseFloat(i.quantity)} {i.food_unit_type || 'Serving'})</span></div>)
                                    ) : <span className="text-indigo-300">-</span>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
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

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">TARGET BMI RANGE</label>
                          <input
                            type="text"
                            value={bmiRange}
                            onChange={(e) => setBmiRange(e.target.value)}
                            placeholder="e.g. 18.5 - 24.9 (Normal)"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">TARGET CALORIES</label>
                          <input
                            type="number"
                            value={targetCalories}
                            onChange={(e) => setTargetCalories(e.target.value)}
                            placeholder="e.g. 2500"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-medium block pl-0.5">PLAN DESCRIPTION</label>
                          <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Outline rules..."
                            rows={1}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/10 rounded-lg py-3 px-4 text-xs text-zinc-200 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] resize-none"
                          />
                        </div>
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
                      <div className="bg-zinc-900/10 border border-zinc-900 rounded-xl p-4 space-y-4">
                        <span className="text-[9px] text-zinc-500 tracking-wider uppercase block">Add food item to plan</span>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 relative z-40">
                          <div className="sm:col-span-10 relative">
                            <div 
                              className="w-full bg-zinc-950 border border-zinc-800 text-xs px-3 py-2.5 rounded-lg cursor-pointer text-zinc-300 flex justify-between items-center h-full"
                              onClick={() => setIsFoodDropdownOpen(!isFoodDropdownOpen)}
                            >
                              <span className="truncate pr-2">{addFoodId ? foods.find(f => f.id.toString() === addFoodId)?.name : "Select Food Item..."}</span>
                              <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                            </div>
                            
                            {isFoodDropdownOpen && (
                              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl flex flex-col overflow-hidden">
                                <div className="p-2 border-b border-zinc-800">
                                  <input 
                                    type="text" 
                                    placeholder="Search food..." 
                                    value={foodSearch} 
                                    onChange={e => setFoodSearch(e.target.value)} 
                                    className="w-full bg-zinc-900 border border-zinc-700 text-xs px-2 py-1.5 rounded outline-none text-zinc-300"
                                    onClick={e => e.stopPropagation()}
                                  />
                                </div>
                                <div className="overflow-y-auto max-h-48 custom-scrollbar">
                                  {foods.filter(f => {
                                    if (foodSearch && !f.name.toLowerCase().includes(foodSearch.toLowerCase())) return false;
                                    return true;
                                  }).map(f => (
                                    <div 
                                      key={f.id} 
                                      className="px-3 py-2 text-xs text-zinc-300 hover:bg-amber-500 hover:text-white cursor-pointer"
                                      onClick={() => {
                                        setAddFoodId(f.id.toString());
                                        setIsFoodDropdownOpen(false);
                                        setFoodSearch("");
                                      }}
                                    >
                                      {f.name} ({parseFloat(f.serving_quantity)} {f.unit_type})
                                    </div>
                                  ))}
                                  {foods.filter(f => {
                                    if (foodSearch && !f.name.toLowerCase().includes(foodSearch.toLowerCase())) return false;
                                    return true;
                                  }).length === 0 && (
                                    <div className="px-3 py-2 text-xs text-zinc-500">No foods found.</div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          <input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={addQuantity}
                            onChange={(e) => setAddQuantity(e.target.value)}
                            placeholder="Quantity"
                            className="w-full bg-zinc-950 border border-zinc-800 text-xs px-3 py-2.5 rounded-lg outline-none text-zinc-300"
                          />
                        </div>

                        <div className="space-y-3">
                          <span className="text-[9px] text-zinc-500 tracking-wider uppercase block">Select Days</span>
                          <div className="flex flex-wrap gap-3">
                            {["All Days", "Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                              <label key={day} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={day === "All Days" ? selectedDays.length === 7 : selectedDays.includes(day)}
                                  onChange={(e) => {
                                    if (day === "All Days") {
                                      if (e.target.checked) {
                                        setSelectedDays(["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"]);
                                      } else {
                                        setSelectedDays([]);
                                      }
                                    } else {
                                      if (e.target.checked) {
                                        setSelectedDays(prev => [...prev, day]);
                                      } else {
                                        setSelectedDays(prev => prev.filter(d => d !== day));
                                      }
                                    }
                                  }}
                                  className="accent-amber-500 w-3.5 h-3.5"
                                />
                                {day}
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <span className="text-[9px] text-zinc-500 tracking-wider uppercase block">Select Sessions</span>
                          <div className="flex flex-wrap gap-3">
                            {["Breakfast", "Lunch", "Evening Snack", "Dinner"].map(session => (
                              <label key={session} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={selectedSessions.includes(session)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedSessions(prev => [...prev, session]);
                                    } else {
                                      setSelectedSessions(prev => prev.filter(s => s !== session));
                                    }
                                  }}
                                  className="accent-amber-500 w-3.5 h-3.5"
                                />
                                {session}
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="flex">
                          <button
                            type="button"
                            onClick={handleAddFoodToBuilder}
                            className="w-full bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-xs px-5 py-2.5 rounded-lg uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.25)] transition-all"
                          >
                            ADD ITEM
                          </button>
                        </div>
                      </div>

                      {/* Display added foods in a Grid Table */}
                      <div className="mt-6 overflow-x-auto bg-zinc-950 border border-zinc-900 rounded-xl">
                        <table className="w-full text-center text-xs">
                          <thead>
                            <tr className="bg-zinc-900/50 text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
                              <th className="border-b border-r border-zinc-900 p-3 w-[15%]">Day</th>
                              <th className="border-b border-r border-zinc-900 p-3 w-[21%]">Breakfast</th>
                              <th className="border-b border-r border-zinc-900 p-3 w-[21%]">Lunch</th>
                              <th className="border-b border-r border-zinc-900 p-3 w-[21%]">Evening Snack</th>
                              <th className="border-b border-zinc-900 p-3 w-[21%]">Dinner</th>
                            </tr>
                          </thead>
                          <tbody>
                            {["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                              const dayItems = builderItems.filter(i => i.day_of_week === day || i.day_of_week === "All Days");
                              if (dayItems.length === 0) return null;

                              return (
                                <tr key={day} className="border-b border-zinc-900/50 last:border-0 text-zinc-300">
                                  <td className="border-r border-zinc-900 p-3 font-bold uppercase text-amber-500">{day}</td>
                                  
                                  {["Breakfast", "Lunch", "Evening Snack", "Dinner"].map((meal, mIdx) => (
                                    <td key={meal} className={`p-3 ${mIdx < 3 ? 'border-r border-zinc-900' : ''}`}>
                                      <div className="flex flex-col gap-2">
                                        {dayItems.filter(i => i.meal_type === meal).map((i, idx) => {
                                          const food = foods.find(f => f.id === i.food_item);
                                          const indexInBuilder = builderItems.findIndex(bi => bi === i);
                                          return (
                                            <div key={idx} className="bg-zinc-900/40 p-2 rounded relative group text-left">
                                              <span className="font-bold block text-[10px] text-zinc-200">{i.food_name || food?.name}</span>
                                              <span className="text-[9px] text-zinc-500 block">
                                                Qty: {i.quantity} x {i.food_serving_quantity || food?.serving_quantity} {i.food_unit_type || food?.unit_type}
                                              </span>
                                              <button
                                                type="button"
                                                onClick={() => handleRemoveFoodFromBuilder(indexInBuilder)}
                                                className="absolute top-1 right-1 text-red-500/50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                              >
                                                <X className="w-3 h-3" />
                                              </button>
                                            </div>
                                          );
                                        })}
                                        {dayItems.filter(i => i.meal_type === meal).length === 0 && (
                                          <span className="text-zinc-700">-</span>
                                        )}
                                      </div>
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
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
