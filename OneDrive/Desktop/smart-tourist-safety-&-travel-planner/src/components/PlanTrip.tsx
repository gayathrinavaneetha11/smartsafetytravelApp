import React, { useState, useEffect } from "react";
import { Send, MapPin, Calendar, DollarSign, UserCheck, Trash2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TripPlan } from "../types";

interface PlanTripProps {
  user: any;
  onRefreshStats: () => void;
}

export default function PlanTrip({ user, onRefreshStats }: PlanTripProps) {
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState<"Low" | "Medium" | "High">("Medium");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [guideSupport, setGuideSupport] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<TripPlan | null>(null);
  const [historyPlans, setHistoryPlans] = useState<TripPlan[]>([]);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      const response = await fetch(`/api/plan/list/${user?.id || "anonymous"}`);
      if (response.ok) {
        const data = await response.json();
        setHistoryPlans(data);
      }
    } catch (err) {
      console.error("Failed to load history plans:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCurrentPlan(null);

    if (!destination) {
      setError("Please input a valid destination name.");
      return;
    }
    if (!startDate || !endDate) {
      setError("Please specify both start and end travel dates.");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      setError("Your end date cannot be earlier than your start date.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || "anonymous",
          destination,
          budget,
          startDate,
          endDate,
          guideSupport
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to contact intelligent planner server.");
      }

      setCurrentPlan(data);
      await fetchHistory();
      onRefreshStats();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (id: string) => {
    try {
      const resp = await fetch(`/api/plan/${id}`, { method: "DELETE" });
      if (resp.ok) {
        setHistoryPlans(historyPlans.filter(p => p.id !== id));
        if (currentPlan?.id === id) {
          setCurrentPlan(null);
        }
        onRefreshStats();
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Parameter Selection Card */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm transition-colors duration-200">
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            Plan Your Travel
          </h2>
          {error && (
            <div id="planner-error-msg" className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/60 rounded-xl text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleGeneratePlan} className="space-y-4" id="planner-form">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Destination (Country, State, City)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. Kyoto, Japan"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-stone-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Select Budget Preference</label>
              <div className="grid grid-cols-3 gap-2">
                {(["Low", "Medium", "High"] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBudget(b)}
                    className={`py-2 px-3 text-xs font-semibold border rounded-xl transition ${
                      budget === b
                        ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                        : "bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
                    }`}
                  >
                    {b} Price
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">Certified Travel Guide</span>
                <span className="text-[10px] text-stone-400">Include pre-verified guides</span>
              </div>
              <button
                type="button"
                onClick={() => setGuideSupport(!guideSupport)}
                aria-label="Toggle certified travel guide"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  guideSupport ? "bg-emerald-500" : "bg-stone-200 dark:bg-stone-800"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    guideSupport ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Drafting Itinerary...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Generate AI Itinerary</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* History Catalog */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm flex flex-col max-h-[350px]">
          <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-3 uppercase tracking-wider">
            Your Previous Runs
          </h3>
          <div className="overflow-y-auto space-y-2 pr-1 custom-scroll" id="planner-history-list">
            {historyPlans.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">No previous designs saved yet.</p>
            ) : (
              historyPlans.map((itm) => (
                <div
                  key={itm.id}
                  className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl cursor-pointer flex items-center justify-between transition group"
                  onClick={() => setCurrentPlan(itm)}
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="font-semibold text-xs text-stone-800 dark:text-white truncate">{itm.destination}</p>
                    <p className="text-[10px] text-stone-400 mt-0.5">{new Date(itm.startDate).toLocaleDateString()} ({itm.budget})</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePlan(itm.id);
                    }}
                    aria-label="Delete trip"
                    className="p-1.5 text-stone-400 group-hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Structured Itinerary Rendering Card */}
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          {currentPlan ? (
            <motion.div
              key={currentPlan.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-3xl p-8 shadow-sm space-y-6"
              id="plan-render-container"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-150 dark:border-stone-850 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full mb-2">
                    <CheckCircle2 className="h-3 w-3" />
                     Intelligent Travel Blueprint
                  </div>
                  <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-white">
                    {currentPlan.destination}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Dates: {new Date(currentPlan.startDate).toLocaleDateString()} to {new Date(currentPlan.endDate).toLocaleDateString()} ({currentPlan.budget} Budget Strategy)
                  </p>
                </div>
                {currentPlan.estimatedCost && (
                  <div className="mt-3 sm:mt-0 px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl text-right">
                    <p className="text-[10px] uppercase tracking-wide font-bold text-emerald-600 dark:text-emerald-400">Total Price Estimate</p>
                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{currentPlan.estimatedCost}</p>
                  </div>
                )}
              </div>

              {/* Recommendations Panels Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-850 rounded-2xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Recommended Secure Hotels</h3>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
                    {currentPlan.hotels?.map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>

                <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-850 rounded-2xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Primary Landmarks & Attractions</h3>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
                    {currentPlan.attractions?.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>

                <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-850 rounded-2xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Recommended Local Restaurants</h3>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
                    {currentPlan.restaurants?.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>

                <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-850 rounded-2xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Safe Transport Suggestion</h3>
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
                    {currentPlan.transportation?.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              </div>

              {/* Day-by-Day Timeline */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900 dark:text-white border-b border-stone-100 dark:border-stone-800 pb-2">
                  Detailed Day-Wise Itinerary
                </h3>
                <div className="space-y-6">
                  {currentPlan.itinerary.map((dayPlan, index) => (
                    <div key={index} className="relative pl-6 border-l-2 border-blue-500/30 flex flex-col gap-2">
                      <div className="absolute -left-2 top-0 h-4 w-4 rounded-full bg-blue-600 border-2 border-white dark:border-stone-900 shadow-sm" />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                        <h4 className="text-sm font-bold text-stone-850 dark:text-white">
                          Day {dayPlan.day}: {dayPlan.title}
                        </h4>
                      </div>
                      
                      {dayPlan.places && dayPlan.places.length > 0 && (
                        <p className="text-[11px] text-stone-500 dark:text-stone-400">
                          <strong className="text-stone-600 dark:text-stone-300">Visited Places:</strong> {dayPlan.places.join(", ")}
                        </p>
                      )}

                      <div className="space-y-1">
                        <strong className="text-[11px] text-stone-600 dark:text-stone-300">Daily Itinerary Activities:</strong>
                        <ul className="list-disc pl-4 text-xs text-stone-700 dark:text-stone-400 leading-relaxed space-y-0.5">
                          {dayPlan.activities?.map((act: string, i: number) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 rounded-3xl p-12 h-full flex flex-col items-center justify-center text-center">
              <Calendar className="h-12 w-12 text-stone-300 dark:text-stone-700 mb-4 animate-bounce" />
              <p className="text-sm font-bold text-stone-700 dark:text-stone-350">Itinerary Display Box</p>
              <p className="text-xs text-stone-500 dark:text-stone-500 max-w-sm mt-1">
                Enter your travel parameters, budget preferences, and click generate itinerary to draft an intelligent safety-first timeline using GenAI.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
