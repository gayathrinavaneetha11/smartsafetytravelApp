import React, { useState, useEffect } from "react";
import { ShieldAlert, AlertTriangle, CloudRain, Flame, HeartHandshake, Eye, CheckCircle2, Navigation, Send } from "lucide-react";
import { SafetyAlert } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface SafetyCheckProps {
  user: any;
  onRefreshStats: () => void;
}

export default function SafetyCheck({ user, onRefreshStats }: SafetyCheckProps) {
  // Report input form state
  const [location, setLocation] = useState("");
  const [issueType, setIssueType] = useState<"Crime" | "Weather" | "Medical" | "Other">("Crime");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<string>("");
  
  // Incident registry listing
  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAlerts = async () => {
    try {
      const resp = await fetch("/api/safety/alerts");
      if (resp.ok) {
        const data = await resp.json();
        setAlerts(data);
      }
    } catch (err) {
      console.error("Failed to load safety alerts:", err);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!location || !description) {
      setError("Please specify the hazard location and provide a detailed description.");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch("/api/safety/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || "anonymous",
          userName: user?.name || "Anonymous Traveler",
          location,
          issueType,
          description,
          image: imageFile
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to catalog security alert with emergency services.");
      }

      setSuccess(data.message);
      setLocation("");
      setDescription("");
      setImageFile("");
      await loadAlerts();
      onRefreshStats();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "Weather":
        return <CloudRain className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case "Crime":
        return <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />;
      case "Medical":
        return <HeartHandshake className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      default:
        return <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Safety assessment controls */}
      <div className="lg:col-span-5 space-y-6">
        {/* Dynamic Risk Level Cockpit */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-white mb-4">
            Safety Hazard Index
          </h2>

          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-900/60 rounded-2xl flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">ZONE CODE: GREEN (Safe Area)</h4>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 leading-relaxed mt-0.5">
                  Current GPS indicators suggest default lowcrime frequency. Perfect block for sightseeing journeys. Proceed with standard travel safety checks.
                </p>
              </div>
            </div>

            {/* Simulated report entry card */}
            <div className="border border-stone-150 dark:border-stone-850 bg-stone-50 dark:bg-stone-950 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-widest flex items-center gap-1">
                <Navigation className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                Active Local Watch Indicators
              </p>
              <div className="grid grid-cols-1 gap-2 pt-1.5 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-900 pb-1.5">
                  <span>Authorized Hospitals Nearby</span>
                  <span className="font-semibold text-stone-850 dark:text-white">4 Active Facilities</span>
                </div>
                <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-900 pb-1.5">
                  <span>Emergency SOS Dispatchers</span>
                  <span className="font-semibold text-stone-850 dark:text-white">100% Operational (112)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Active Crime Patrols</span>
                  <span className="font-semibold text-stone-850 dark:text-white">Hourly Coverage</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Incident Form */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-white mb-3 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            File Safety Alert
          </h2>

          {success && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-950 text-xs text-green-700 dark:text-green-400 rounded-xl" id="report-success-msg">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950 text-xs text-red-700 dark:text-red-400 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleReportSubmit} className="space-y-4" id="safety-report-form">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Where is the Incident/Hazard? (Location)</label>
              <input
                type="text"
                placeholder="e.g. Soho Square Entrance, London"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Select Threat Classification</label>
              <div className="grid grid-cols-4 gap-2">
                {(["Crime", "Weather", "Medical", "Other"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIssueType(t)}
                    className={`py-1.5 text-xs font-bold border rounded-xl transition ${
                      issueType === t
                        ? "bg-rose-600 border-rose-600 text-white"
                        : "bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Describe What is Happening (Incident Details)</label>
              <textarea
                rows={3}
                placeholder="Provide descriptive hallmarks for responding Municipal monitors (e.g. pickpocketing circle, blocked drainage, flooding, storm advisory blockades...)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                required
              />
            </div>

            {/* Simulated Photo attachment */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Attach Incident Picture (Optional)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Insert image URL or click attachment mock"
                  value={imageFile}
                  onChange={(e) => setImageFile(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 text-stone-950 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => setImageFile("https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&w=400&q=80")}
                  className="p-2 border border-stone-200 dark:border-stone-800 rounded-xl text-[10px] whitespace-nowrap bg-stone-50 hover:bg-stone-100 dark:bg-stone-950 dark:hover:bg-stone-900 font-semibold"
                >
                  Load Mock Image
                </button>
              </div>
              {imageFile && (
                <div className="mt-2 text-[10px] text-emerald-500 flex items-center gap-1 font-mono">
                  <span>✓ Image Attached successfully:</span>
                  <span className="truncate max-w-[200px] underline">{imageFile}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5 shadow"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Publishing Broadcast...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Live Alert</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Active Incidents listing */}
      <div className="lg:col-span-7">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm h-full flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-stone-950 dark:text-white uppercase tracking-wider mb-4 pb-2 border-b border-stone-100 dark:border-stone-800 flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-rose-500" />
              Live Safety Patrol & Community Reports
            </h3>

            <div className="overflow-y-auto max-h-[500px] space-y-4 pr-1 custom-scroll" id="safety-incidents-list">
              {alerts.length === 0 ? (
                <p className="text-xs text-stone-500 py-12 text-center">No community incidents reported. High tranquility index verified by patrol officers.</p>
              ) : (
                alerts.map((alt) => (
                  <motion.div
                    key={alt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl hover:shadow-md transition duration-200 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-white dark:bg-stone-900 rounded-xl shadow-sm">
                          {getIssueIcon(alt.issueType)}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 capitalize">{alt.issueType} Report</span>
                          <h4 className="text-xs font-bold text-stone-850 dark:text-white leading-tight truncate max-w-[200px]">
                            {alt.location}
                          </h4>
                        </div>
                      </div>

                      {/* Status indicator tag */}
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                        alt.status === "Active" 
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400" 
                          : alt.status === "Investigating"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                      }`}>
                        {alt.status}
                      </span>
                    </div>

                    <p className="text-xs text-stone-750 dark:text-stone-300 leading-relaxed font-sans pl-1">
                      {alt.description}
                    </p>

                    {alt.image && (
                      <div className="h-32 w-full rounded-xl overflow-hidden bg-stone-200 border border-stone-300 dark:border-stone-800 mt-1 max-w-[250px]">
                        <img
                          src={alt.image}
                          alt="Incident proof"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-stone-400 border-t border-stone-200/50 dark:border-stone-900/60 pt-2 px-1">
                      <span>Posted by: <strong className="text-stone-600 dark:text-stone-300">{alt.userName}</strong></span>
                      <span>{new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
          
          <div className="text-[10px] text-stone-400 text-center mt-4">
             Municipal Response center coordinates synchronized dynamically across active peer tourist portals.
          </div>
        </div>
      </div>
    </div>
  );
}
