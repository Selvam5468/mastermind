"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Calendar, CreditCard, Apple, MessageSquare, Plus, AlertCircle, 
  Clock, Bell, CheckCircle, Info, Sparkles, Send, RefreshCw, Flame, Check,
  Dumbbell, Play
} from "lucide-react";
import Navbar from "@/components/Navbar";

export default function MemberDashboard() {
  const router = useRouter();
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data states
  const [memberships, setMemberships] = useState<any[]>([]);
  const [dues, setDues] = useState<any[]>([]);
  const [assignedDiet, setAssignedDiet] = useState<any>(null);
  const [dietPlanDetails, setDietPlanDetails] = useState<any>(null);
  const [assignedWorkout, setAssignedWorkout] = useState<any>(null);
  const [workoutPlanDetails, setWorkoutPlanDetails] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [queries, setQueries] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);

  // Query ticketing form states
  const [queryType, setQueryType] = useState("General Gym Services");
  const [querySubject, setQuerySubject] = useState("");
  const [queryMessage, setQueryMessage] = useState("");
  const [queryTrainerId, setQueryTrainerId] = useState("");
  const [querySubmitting, setQuerySubmitting] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [querySuccess, setQuerySuccess] = useState(false);

  // Details modal states
  const [selectedDue, setSelectedDue] = useState<any>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("mufi_user");
    if (!storedUser) {
      router.push("/");
      return;
    }
    const user = JSON.parse(storedUser);
    if (user.role !== "Member") {
      router.push("/dashboard");
      return;
    }
    
    fetchMemberProfile(user.member_id);
  }, []);

  const fetchMemberProfile = async (memberId: number) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/members/${memberId}/`);
      if (res.ok) {
        const data = await res.json();
        setMember(data);
        fetchDashboardData(memberId, data);
      } else {
        console.error("Failed to fetch member details");
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchDashboardData = async (memberId: number, memberDetails: any) => {
    setLoading(true);
    try {
      // 1. Memberships
      const membershipsRes = await fetch("http://127.0.0.1:8000/api/memberships/");
      let myMembershipIds: number[] = [];
      let myActiveMemberships: any[] = [];
      if (membershipsRes.ok) {
        const allMemberships = await membershipsRes.json();
        const myMemberships = allMemberships.filter((m: any) => m.member === memberId);
        myActiveMemberships = myMemberships.filter((m: any) => m.status === "Active");
        setMemberships(myMemberships);
        myMembershipIds = myMemberships.map((m: any) => m.id);
      }

      // 2. Financial Dues
      const duesRes = await fetch("http://127.0.0.1:8000/api/dues/");
      if (duesRes.ok) {
        const allDues = await duesRes.json();
        const myDues = allDues.filter((d: any) => myMembershipIds.includes(d.membership));
        setDues(myDues);
      }

      let hasAssignedDiet = false;
      // 3. Diet Assignment
      const dietAssignRes = await fetch("http://127.0.0.1:8000/api/diet-assignments/");
      if (dietAssignRes.ok) {
        const allAssignments = await dietAssignRes.json();
        // Try to find active assignment for member
        let assignment = allAssignments.find((a: any) => a.member === memberId && a.status === "Active");
        
        // If not directly assigned to member, fallback check if assigned to member's membership package
        if (!assignment && myActiveMemberships.length > 0) {
          const activePackageIds = myActiveMemberships.map((m: any) => m.package);
          assignment = allAssignments.find((a: any) => activePackageIds.includes(a.package) && a.status === "Active");
        }

        if (assignment) {
          setAssignedDiet(assignment);
          // Fetch diet plan details including items
          const dietPlanRes = await fetch(`http://127.0.0.1:8000/api/diets/${assignment.diet_plan}/`);
          if (dietPlanRes.ok) {
            const dietDetails = await dietPlanRes.json();
            setDietPlanDetails(dietDetails);
            hasAssignedDiet = true;
          }
        }
      }

      // 3.5 Fallback: Auto-assign Diet Plan based on BMI Range
      if (!hasAssignedDiet && memberDetails) {
        const memberHeight = parseFloat(memberDetails.height) / 100; // cm to m
        const memberWeight = parseFloat(memberDetails.weight); // kg
        const memberBmi = memberHeight && memberWeight ? memberWeight / (memberHeight * memberHeight) : null;

        if (memberBmi) {
          const allDietsRes = await fetch("http://127.0.0.1:8000/api/diets/");
          if (allDietsRes.ok) {
            const allDiets = await allDietsRes.json();
            
            const recommendedPlan = allDiets.find((d: any) => {
              if (!d.bmi_range || d.status !== "Active" || !d.is_template) return false;
              // Extract min and max numbers from bmi_range string
              const nums = d.bmi_range.match(/\d+(\.\d+)?/g);
              if (nums && nums.length >= 2) {
                const min = parseFloat(nums[0]);
                const max = parseFloat(nums[1]);
                return memberBmi >= min && memberBmi <= max;
              }
              return false;
            });

            if (recommendedPlan) {
              setDietPlanDetails(recommendedPlan);
              setAssignedDiet({ notes: `Automatically recommended diet chart based on your BMI (${memberBmi.toFixed(1)}).` });
            }
          }
        }
      }

      // 3.8 Workout Assignment & Plan details
      const workoutAssignRes = await fetch("http://127.0.0.1:8000/api/workout-assignments/");
      if (workoutAssignRes.ok) {
        const allAssignments = await workoutAssignRes.json();
        const assignment = allAssignments.find((a: any) => a.member === memberId);
        if (assignment) {
          setAssignedWorkout(assignment);
          const planRes = await fetch(`http://127.0.0.1:8000/api/workout-plans/${assignment.plan}/`);
          if (planRes.ok) {
            const planDetails = await planRes.json();
            setWorkoutPlanDetails(planDetails);
          }
        }
      }

      // 4. Announcements / Communications
      const commsRes = await fetch("http://127.0.0.1:8000/api/communications/");
      if (commsRes.ok) {
        const allComms = await commsRes.json();
        // Show active email templates/broadcast alerts
        setAnnouncements(allComms.filter((c: any) => c.status === "Active"));
      }

      // 5. Query Tickets raised by this member
      const queriesRes = await fetch("http://127.0.0.1:8000/api/member-queries/");
      if (queriesRes.ok) {
        const allQueries = await queriesRes.json();
        setQueries(allQueries.filter((q: any) => q.member === memberId));
      }

      // 6. Trainers (for select dropdown)
      const trainersRes = await fetch("http://127.0.0.1:8000/api/trainers/");
      if (trainersRes.ok) {
        const allTrainers = await trainersRes.json();
        setTrainers(allTrainers.filter((t: any) => t.status === "Active"));
      }

    } catch (err) {
      console.error("Error fetching member dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRaiseQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!querySubject || !queryMessage) {
      setQueryError("Subject and Message fields are required.");
      return;
    }
    setQuerySubmitting(true);
    setQueryError(null);
    setQuerySuccess(false);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/member-queries/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          member: member.id,
          query_type: queryType,
          subject: querySubject,
          message: queryMessage,
          assigned_trainer: queryTrainerId ? parseInt(queryTrainerId) : null,
          status: "Pending"
        })
      });

      if (res.ok) {
        setQuerySuccess(true);
        setQuerySubject("");
        setQueryMessage("");
        setQueryTrainerId("");
        // Refresh query logs
        const qRes = await fetch("http://127.0.0.1:8000/api/member-queries/");
        if (qRes.ok) {
          const allQueries = await qRes.json();
          setQueries(allQueries.filter((q: any) => q.member === member.id));
        }
        setTimeout(() => setQuerySuccess(false), 3000);
      } else {
        const errData = await res.json();
        setQueryError(JSON.stringify(errData) || "Failed to submit query ticket.");
      }
    } catch (err) {
      console.error(err);
      setQueryError("Network error. Could not raise query ticket.");
    } finally {
      setQuerySubmitting(false);
    }
  };

  if (loading && !member) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center font-serif text-white">
        <div className="text-center">
          <svg className="animate-spin h-10 w-10 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="tracking-widest uppercase text-xs text-zinc-400">Loading Member Portal...</p>
        </div>
      </div>
    );
  }

  // Get active membership details
  const activeMembership = memberships.find(m => m.status === "Active");
  const upcomingExpiry = activeMembership ? new Date(activeMembership.end_date) : null;
  const daysRemaining = upcomingExpiry 
    ? Math.max(0, Math.ceil((upcomingExpiry.getTime() - new Date().getTime()) / (1000 * 3600 * 24)))
    : 0;

  // Filter dues to see total outstanding balance
  const outstandingBalance = dues
    .filter(d => d.status !== "Paid")
    .reduce((sum, d) => sum + parseFloat(d.amount_due) - parseFloat(d.amount_paid), 0);

  // Group diet plan items by meal type
  const mealGroups = {
    Breakfast: dietPlanDetails?.items?.filter((i: any) => i.meal_type === "Breakfast") || [],
    Lunch: dietPlanDetails?.items?.filter((i: any) => i.meal_type === "Lunch") || [],
    "Evening Snack": dietPlanDetails?.items?.filter((i: any) => i.meal_type === "Evening Snack") || [],
    Dinner: dietPlanDetails?.items?.filter((i: any) => i.meal_type === "Dinner") || [],
  };

  return (
    <div className="min-h-screen bg-zinc-950 auth-theme text-white font-sans flex flex-col relative overflow-x-hidden pb-12">
      <Navbar />
      {/* Background neon flares */}
      <div className="absolute top-16 right-1/4 w-[450px] h-[300px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-red-600/3 rounded-full blur-[100px] pointer-events-none" />

      {/* Premium Glassmorphic Header */}
      <div className="relative border-b border-zinc-900 bg-zinc-950/40 py-8 px-4 sm:px-6 lg:px-8 z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-amber-500/5" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold tracking-[0.2em] px-2.5 py-1 rounded-full border border-amber-500/20 uppercase">
                Member Area
              </span>
              <span className="text-zinc-500 text-[10px] tracking-widest uppercase font-mono">
                Code: {member?.member_code}
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-wider text-zinc-100 uppercase mt-2">
              Welcome, {member?.first_name} {member?.last_name}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-sans flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-amber-500" /> Goal: {member?.fitness_goal || "General Conditioning"}</span>
              <span className="flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-amber-500" /> Height: {member?.height ? `${member.height} cm` : "N/A"} // Weight: {member?.weight ? `${member.weight} kg` : "N/A"}</span>
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-900/50 backdrop-blur-md border border-zinc-800/80 rounded-xl p-4">
            <div className="text-center px-4 border-r border-zinc-800">
              <span className="text-[10px] text-zinc-500 tracking-wider uppercase block">Package Expiry</span>
              <span className={`text-xl font-black block mt-1 ${daysRemaining <= 15 ? 'text-red-500 animate-pulse' : 'text-amber-500'}`}>
                {daysRemaining} Days
              </span>
              <span className="text-[9px] text-zinc-500 block font-sans">remaining</span>
            </div>
            <div className="text-center px-4">
              <span className="text-[10px] text-zinc-500 tracking-wider uppercase block">Dues Pending</span>
              <span className={`text-xl font-black block mt-1 ${outstandingBalance > 0 ? 'text-red-500' : 'text-emerald-400'}`}>
                ${outstandingBalance.toFixed(2)}
              </span>
              <span className="text-[9px] text-zinc-500 block font-sans">Total Balance</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-10">
        
        {/* EXPIRY ALERT BANNER */}
        {activeMembership && daysRemaining <= 15 && (
          <div className="mb-8 flex items-center gap-3 bg-red-950/20 border border-red-500/40 rounded-2xl p-4 shadow-[0_0_20px_rgba(239,68,68,0.1)] animate-pulse">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
            <div className="flex-1">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest">MEMBERSHIP EXPIRATION DETECTED</h3>
              <p className="text-xs text-zinc-300 font-sans mt-0.5">
                Your active package <span className="font-bold text-white uppercase">"{activeMembership.package_name || 'Prepaid Membership'}"</span> will expire in <span className="text-white font-bold">{daysRemaining} days</span> on {activeMembership.end_date}. Please contact administration to initiate a renewal.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT & CENTER COLUMNS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* ACTIVE MEMBERSHIP DETAILS CARD */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden bg-gradient-to-r from-zinc-950/50 to-zinc-900/10">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-amber-500 to-transparent" />
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                    Active Membership Details
                  </h2>
                  <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5">
                    Your enrollment package and benefits summary
                  </p>
                </div>
                <CreditCard className="w-6 h-6 text-amber-500" />
              </div>

              {activeMembership ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-4">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest block font-sans">Current Package</span>
                      <h3 className="text-base font-black text-zinc-100 uppercase tracking-wider mt-1">
                        {activeMembership.package_name || "Prepaid Subscription"}
                      </h3>
                      <p className="text-xs text-zinc-400 font-sans mt-1">
                        Start Date: {activeMembership.start_date} <br />
                        Expiry Date: {activeMembership.end_date}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                      <div className="bg-zinc-900/20 border border-zinc-900 p-3 rounded-lg text-center">
                        <span className="text-[8px] text-zinc-500 block uppercase">Price</span>
                        <span className="font-bold text-zinc-200">${parseFloat(activeMembership.custom_price || 0).toFixed(2)}</span>
                      </div>
                      <div className="bg-zinc-900/20 border border-zinc-900 p-3 rounded-lg text-center">
                        <span className="text-[8px] text-zinc-500 block uppercase">Admission Fees</span>
                        <span className="font-bold text-zinc-200">${parseFloat(activeMembership.admission_fees || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/20 border border-zinc-900 rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest block font-sans">Package Benefits</span>
                      <ul className="text-xs text-zinc-300 font-sans space-y-2 mt-3 pl-1">
                        <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Full access to cardio & weights zone</li>
                        <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Complimentary trainer diet design</li>
                        <li className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Lockers & showers access</li>
                      </ul>
                    </div>
                    <div className="text-[10px] text-zinc-500 border-t border-zinc-900/80 pt-3 mt-4">
                      STATUS: <span className="text-emerald-400 font-bold">ACTIVE CONTRACT</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500">
                  <AlertCircle className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs uppercase tracking-wider">No active membership assigned. Contact desk to enroll.</p>
                </div>
              )}
            </div>

            {/* MY WORKOUT ROUTINE CARD */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-amber-500 to-transparent" />
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                    My Workout Routine
                  </h2>
                  <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5">
                    Your assigned customized exercise schedules & routine focus
                  </p>
                </div>
                <Dumbbell className="w-6 h-6 text-amber-500" />
              </div>

              {workoutPlanDetails ? (
                <div className="space-y-6">
                  {/* Plan Info Bar */}
                  <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-4 font-sans">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-zinc-300 uppercase font-serif tracking-wider flex items-center gap-1.5">
                        <Dumbbell className="w-4 h-4 text-amber-500 animate-pulse animate-duration-1000" /> {workoutPlanDetails.name}
                      </span>
                      <div className="flex gap-2">
                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-bold uppercase border border-amber-500/20">{workoutPlanDetails.difficulty}</span>
                        <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-bold uppercase">{workoutPlanDetails.duration_weeks} Weeks</span>
                      </div>
                    </div>
                    {workoutPlanDetails.description && (
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-2">
                        {workoutPlanDetails.description}
                      </p>
                    )}
                  </div>

                  {/* Weekly Routine focus table / cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                      const daySchedule = workoutPlanDetails.schedules?.find(
                        (s: any) => s.day_of_week.toLowerCase() === day.toLowerCase()
                      );
                      const isRestDay = !daySchedule;
                      return (
                        <div key={day} className={`p-2.5 rounded-lg border text-center font-sans ${
                          isRestDay 
                            ? "bg-zinc-950/30 border-zinc-900/60 text-zinc-600" 
                            : "bg-amber-500/5 border-amber-500/20 text-zinc-200"
                        }`}>
                          <span className="text-[9px] uppercase tracking-wider font-bold block opacity-60">{day.substring(0, 3)}</span>
                          <span className="text-[10px] font-bold block mt-1 line-clamp-1 uppercase">
                            {isRestDay ? "Rest" : daySchedule.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end gap-3 mt-4">
                    <button
                      onClick={() => router.push("/workouts/today")}
                      className="bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" /> Start Today's Workout
                    </button>
                    <button
                      onClick={() => router.push("/workouts/plans")}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      View Full Plan
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500">
                  <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs uppercase tracking-wider">No active workout plan assigned. Please consult with your trainer.</p>
                </div>
              )}
            </div>

            {/* MY DIET ROUTINE CARD */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                    My Diet Routine
                  </h2>
                  <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5">
                    Your assigned customized daily meal plans & nutrition target
                  </p>
                </div>
                <Apple className="w-6 h-6 text-red-500" />
              </div>

              {dietPlanDetails ? (
                <div className="space-y-6">
                  {/* Calorie Progress Bar */}
                  <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-4 font-sans">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-zinc-300 uppercase font-serif tracking-wider flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-red-500 animate-pulse" /> {dietPlanDetails.plan_name}
                      </span>
                      <span className="text-xs font-bold text-red-500">{dietPlanDetails.calories_target} kcal</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/80">
                      <div className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full" style={{ width: "100%" }} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
                      <div className="bg-zinc-900/30 border border-zinc-900 p-2 rounded-lg">
                        <span className="text-[8px] text-zinc-500 block uppercase">Protein</span>
                        <span className="font-bold text-zinc-200">{dietPlanDetails.protein_grams}g</span>
                      </div>
                      <div className="bg-zinc-900/30 border border-zinc-900 p-2 rounded-lg">
                        <span className="text-[8px] text-zinc-500 block uppercase">Carbs</span>
                        <span className="font-bold text-zinc-200">{dietPlanDetails.carbs_grams}g</span>
                      </div>
                      <div className="bg-zinc-900/30 border border-zinc-900 p-2 rounded-lg">
                        <span className="text-[8px] text-zinc-500 block uppercase">Fats</span>
                        <span className="font-bold text-zinc-200">{dietPlanDetails.fats_grams}g</span>
                      </div>
                    </div>
                    {assignedDiet.notes && (
                      <p className="text-[10px] text-zinc-400 mt-3 border-t border-zinc-900 pt-2 font-serif italic">
                        Trainer Notes: "{assignedDiet.notes}"
                      </p>
                    )}
                  </div>

                  {/* Visual Monthly Diet Chart Table */}
                  <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <div className="overflow-x-auto p-4 bg-white">
                      <table className="w-full text-center border-collapse shadow-sm min-w-[500px]">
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
                                {dietPlanDetails.items?.filter((i: any) => i.meal_type === "Breakfast" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                  dietPlanDetails.items.filter((i: any) => i.meal_type === "Breakfast" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i: any, idx: number) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-amber-700 mt-0.5">({parseFloat(i.quantity).toFixed(0)} {i.food_unit_type || 'Serving'})</span></div>)
                                ) : <span className="text-amber-300">-</span>}
                              </td>
                              <td className="bg-emerald-50 border border-emerald-200 p-3 text-emerald-900">
                                {dietPlanDetails.items?.filter((i: any) => i.meal_type === "Lunch" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                  dietPlanDetails.items.filter((i: any) => i.meal_type === "Lunch" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i: any, idx: number) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-emerald-700 mt-0.5">({parseFloat(i.quantity).toFixed(0)} {i.food_unit_type || 'Serving'})</span></div>)
                                ) : <span className="text-emerald-300">-</span>}
                              </td>
                              <td className="bg-rose-50 border border-rose-200 p-3 text-rose-900">
                                {dietPlanDetails.items?.filter((i: any) => i.meal_type === "Evening Snack" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                  dietPlanDetails.items.filter((i: any) => i.meal_type === "Evening Snack" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i: any, idx: number) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-rose-700 mt-0.5">({parseFloat(i.quantity).toFixed(0)} {i.food_unit_type || 'Serving'})</span></div>)
                                ) : <span className="text-rose-300">-</span>}
                              </td>
                              <td className="bg-indigo-50 border border-indigo-200 p-3 text-indigo-900">
                                {dietPlanDetails.items?.filter((i: any) => i.meal_type === "Dinner" && (i.day_of_week === day || i.day_of_week === "All Days")).length ? (
                                  dietPlanDetails.items.filter((i: any) => i.meal_type === "Dinner" && (i.day_of_week === day || i.day_of_week === "All Days")).map((i: any, idx: number) => <div key={idx} className="mb-2 leading-snug flex flex-col items-center"><span className="font-bold">{i.food_name}</span><span className="text-[9px] font-medium opacity-80 text-indigo-700 mt-0.5">({parseFloat(i.quantity).toFixed(0)} {i.food_unit_type || 'Serving'})</span></div>)
                                ) : <span className="text-indigo-300">-</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500">
                  <Apple className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs uppercase tracking-wider">No active diet plan assigned for today.</p>
                </div>
              )}
            </div>

            {/* FINANCIAL DUE LEDGER */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6">
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Financial Due Ledger
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  History of payments, outstanding invoices and receipts
                </p>
              </div>

              <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {dues.map((due, idx) => (
                  <div
                    key={due.id || idx}
                    onClick={() => setSelectedDue(due)}
                    className="flex justify-between items-center p-3.5 rounded-xl border border-zinc-900 bg-zinc-950/30 text-xs font-sans cursor-pointer hover:border-zinc-800 transition-colors"
                  >
                    <div>
                      <span className="font-bold text-zinc-200 font-serif block uppercase tracking-wider">Due date: {due.due_date}</span>
                      <span className="text-[10px] text-zinc-500 block font-mono">Invoice reference: #MUFI-INV-{due.id ? due.id.toString().padStart(4, '0') : ''}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-zinc-100 block font-mono">${parseFloat(due.amount_due).toFixed(2)}</span>
                      <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full inline-block mt-1 ${
                        due.status === "Paid"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : due.status === "Overdue"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {due.status}
                      </span>
                    </div>
                  </div>
                ))}
                {dues.length === 0 && (
                  <p className="text-center py-6 text-zinc-600 text-xs uppercase tracking-wider">No payment logs available.</p>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-8">
            
            {/* BROADCAST ANNOUNCEMENTS */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-red-500 to-transparent" />
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                    Broadcast Panel
                  </h2>
                  <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5">
                    Official reminders & updates from administration
                  </p>
                </div>
                <Bell className="w-5 h-5 text-red-500 shrink-0" />
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                {announcements.map((ann, idx) => (
                  <div
                    key={ann.id || idx}
                    onClick={() => setSelectedAnnouncement(ann)}
                    className="p-4 rounded-xl border border-zinc-900 bg-zinc-950/60 font-sans space-y-2 cursor-pointer hover:border-zinc-800 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-red-500 font-serif">
                        {ann.template_name}
                      </h3>
                      <span className="text-[8px] bg-red-950/20 border border-red-950 text-red-400 rounded-full px-2 py-0.5 uppercase font-mono">
                        {ann.channel}
                      </span>
                    </div>
                    {ann.subject && (
                      <p className="text-xs text-zinc-200 font-bold uppercase tracking-wider">{ann.subject}</p>
                    )}
                    <p className="text-[11px] text-zinc-400 font-light line-clamp-2">
                      {ann.body_template}
                    </p>
                    <span className="text-[8px] text-zinc-600 block text-right mt-1 font-mono">
                      Posted: {new Date(ann.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {announcements.length === 0 && (
                  <div className="border border-dashed border-zinc-800 rounded-xl p-4 text-center text-xs text-zinc-600 uppercase tracking-widest">
                    No active notifications posted
                  </div>
                )}
              </div>
            </div>

            {/* QUERY TICKETING FORM */}
            <div className="glassmorphism rounded-2xl border border-zinc-900 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-amber-500 to-transparent" />
              <div>
                <h2 className="text-lg font-bold tracking-wider uppercase text-zinc-200">
                  Raise Query Ticket
                </h2>
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mt-0.5 mb-4">
                  Raise service tickets to trainers and support desk
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleRaiseQuery} className="space-y-3.5 border-b border-zinc-900 pb-5 mb-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Query Category
                  </label>
                  <select
                    value={queryType}
                    onChange={(e) => setQueryType(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2.5 px-3 text-zinc-300 outline-none focus:border-amber-500"
                  >
                    <option value="General Gym Services">General Gym Services</option>
                    <option value="Attendance Issues">Attendance Issues</option>
                    <option value="Biometric Access Problems">Biometric Access Problems</option>
                    <option value="Diet Plans">Diet Plans</option>
                    <option value="Training Schedules">Training Schedules</option>
                    <option value="Membership Concerns">Membership Concerns</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Assign to Trainer (Optional)
                  </label>
                  <select
                    value={queryTrainerId}
                    onChange={(e) => setQueryTrainerId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2.5 px-3 text-zinc-300 outline-none focus:border-amber-500"
                  >
                    <option value="">Admin / Unassigned</option>
                    {trainers.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.first_name} {t.last_name} ({t.specializations || 'Fitness Trainer'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    required
                    value={querySubject}
                    onChange={(e) => setQuerySubject(e.target.value)}
                    placeholder="Short summary of issue..."
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg py-2.5 px-3 text-zinc-300 outline-none focus:border-amber-500 font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold block">
                    Detailed Message
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={queryMessage}
                    onChange={(e) => setQueryMessage(e.target.value)}
                    placeholder="Type details of your request or issue..."
                    className="w-full bg-zinc-950 border border-zinc-900 text-xs rounded-lg p-2.5 text-zinc-300 outline-none focus:border-amber-500 font-sans resize-none"
                  />
                </div>

                {queryError && (
                  <p className="text-[10px] text-red-500 font-mono font-bold uppercase">Error: {queryError}</p>
                )}

                {querySuccess && (
                  <p className="text-[10px] text-emerald-400 font-mono font-bold uppercase">Ticket raised successfully!</p>
                )}

                <button
                  type="submit"
                  disabled={querySubmitting}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 active:bg-zinc-950 text-amber-500 hover:text-amber-400 rounded-lg py-2.5 font-bold text-xs uppercase tracking-[0.25em] transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {querySubmitting ? "TRANSMITTING..." : "SUBMIT TICKET"}
                </button>
              </form>

              {/* Queries request history log */}
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">Your Raised Tickets</h3>
              <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                {queries.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-3 rounded-lg border border-zinc-900 bg-zinc-950/40 text-xs font-sans space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-zinc-200 font-serif block uppercase tracking-wider">{q.subject}</span>
                      <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        q.status === "Resolved"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      }`}>
                        {q.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-light">"{q.message}"</p>
                    {q.response ? (
                      <div className="bg-zinc-900/80 border-t border-zinc-800/80 p-2 rounded mt-1.5 text-[10px] text-amber-500/90 font-serif">
                        <span className="font-bold uppercase tracking-wider text-[8px] text-zinc-500 block">Response by {q.responded_by || 'Trainer'}:</span>
                        "{q.response}"
                      </div>
                    ) : (
                      <span className="text-[8px] text-zinc-600 block italic">Awaiting response from assigned trainer...</span>
                    )}
                  </div>
                ))}
                {queries.length === 0 && (
                  <p className="text-center py-4 text-zinc-600 text-xs uppercase tracking-wider">No support tickets raised.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* FINANCIAL DETAILS MODAL */}
      <AnimatePresence>
        {selectedDue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glassmorphism w-full max-w-[420px] rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-amber-500" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-amber-500 mb-2">Invoice Transaction details</h3>
              
              <div className="space-y-3 font-sans text-xs text-zinc-300 py-3">
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Invoice Reference</span> #MUFI-INV-{selectedDue.id ? selectedDue.id.toString().padStart(4, '0') : ''}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Due Date</span> {selectedDue.due_date}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Total Amount Invoiced</span> ${parseFloat(selectedDue.amount_due).toFixed(2)}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Amount Paid to Date</span> ${parseFloat(selectedDue.amount_paid).toFixed(2)}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Outstanding Balance</span> ${Math.max(0, parseFloat(selectedDue.amount_due) - parseFloat(selectedDue.amount_paid)).toFixed(2)}</p>
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Transaction Status</span> 
                  <span className={`inline-block font-bold uppercase px-2 py-0.5 rounded-full ml-1 text-[9px] ${
                    selectedDue.status === "Paid"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : selectedDue.status === "Overdue"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
                      : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                  }`}>
                    {selectedDue.status}
                  </span>
                </p>
              </div>

              <button
                onClick={() => setSelectedDue(null)}
                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg py-2 mt-4 font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                Close Invoice View
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ANNOUNCEMENT DETAILS MODAL */}
      <AnimatePresence>
        {selectedAnnouncement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glassmorphism w-full max-w-[420px] rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-red-500" />
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-red-500 mb-2">Announcement broadcast</h3>
              
              <div className="space-y-3 font-sans text-xs text-zinc-300 py-3">
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Notice Title</span> {selectedAnnouncement.template_name}</p>
                {selectedAnnouncement.subject && (
                  <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Subject</span> {selectedAnnouncement.subject}</p>
                )}
                <p><span className="font-bold text-zinc-400 block uppercase tracking-wider text-[10px]">Message Details</span></p>
                <p className="text-xs text-zinc-200 bg-zinc-950/60 p-3 rounded-lg border border-zinc-900 font-serif leading-relaxed whitespace-pre-line">
                  {selectedAnnouncement.body_template}
                </p>
              </div>

              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg py-2 mt-4 font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                Dismiss Notice
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
