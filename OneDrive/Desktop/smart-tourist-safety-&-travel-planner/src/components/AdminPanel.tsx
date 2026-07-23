import React, { useState, useEffect } from "react";
import { KeyRound, ShieldAlert, Server, Users, RefreshCw, BookmarkCheck, CheckCircle2 } from "lucide-react";
import { SafetyAlert } from "../types";
import { motion } from "motion/react";

interface AdminPanelProps {
  onRefreshStats: () => void;
  stats: {
    totalUsers: number;
    totalReports: number;
    activeReports: number;
    totalTripsGenerated: number;
  };
}

export default function AdminPanel({ onRefreshStats, stats }: AdminPanelProps) {
  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");

  const loadAlerts = async () => {
    try {
      const resp = await fetch("/api/safety/alerts");
      if (resp.ok) {
        const data = await resp.json();
        setAlerts(data);
      }
    } catch (err) {
      console.error("Failed to load admin threat list:", err);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleUpdateStatus = async (reportId: string, newStatus: "Active" | "Investigating" | "Resolved") => {
    setActionSuccess("");
    try {
      const resp = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to update incident.");
      }

      setActionSuccess(`Resolution status updated successfully: ${newStatus}`);
      await loadAlerts();
      onRefreshStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAlert = async (reportId: string) => {
    setActionSuccess("");
    try {
      const resp = await fetch(`/api/admin/reports/${reportId}`, {
        method: "DELETE"
      });

      if (resp.ok) {
        setActionSuccess("Safety hazard record cleared successfully.");
        await loadAlerts();
        onRefreshStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-white flex items-center gap-2">
            <KeyRound className="h-6 w-6 text-amber-500" />
            Central Admin Management Page
          </h1>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-1">
            Analyze active tourist registries, change emergency threat level flags, and resolve active hazards.
          </p>
        </div>
        <button
          onClick={async () => {
             await loadAlerts();
             onRefreshStats();
          }}
          className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-950 dark:hover:bg-stone-900 text-stone-800 dark:text-stone-300 text-xs font-semibold rounded-xl border border-stone-200 dark:border-stone-850 flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Synchronize Systems</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-400 text-xs rounded-xl font-medium" id="admin-notice-banner">
          {actionSuccess}
        </div>
      )}

      {/* Grid of central admin system figures */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-2xl">
          <div className="flex items-center justify-between pb-1 text-stone-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Total Registries</span>
            <Users className="h-4 w-4" />
          </div>
          <h3 className="text-2xl font-bold text-stone-900 dark:text-white" id="admin-user-count">{stats.totalUsers}</h3>
        </div>

        <div className="p-5 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-2xl">
          <div className="flex items-center justify-between pb-1 text-stone-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Hazard Reports</span>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </div>
          <h3 className="text-2xl font-bold text-stone-900 dark:text-white" id="admin-reports-count">{stats.totalReports}</h3>
        </div>

        <div className="p-5 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-2xl">
          <div className="flex items-center justify-between pb-1 text-stone-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Active Threats</span>
            <ShieldAlert className="h-4 w-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-stone-900 dark:text-white" id="admin-active-count">{stats.activeReports}</h3>
        </div>

        <div className="p-5 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-2xl">
          <div className="flex items-center justify-between pb-1 text-stone-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Generated Trips</span>
            <BookmarkCheck className="h-4 w-4 text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold text-stone-900 dark:text-white" id="admin-trips-count">{stats.totalTripsGenerated}</h3>
        </div>
      </div>

      {/* List / Table of community-reported hazards */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-stone-900 dark:text-white mb-4 uppercase tracking-wider pb-2 border-b border-stone-100 dark:border-stone-850">
          Emergency Incident registries & Threat moderation
        </h3>

        <div className="overflow-x-auto min-w-full" id="admin-threats-table">
          {alerts.length === 0 ? (
            <p className="text-xs text-stone-500 py-12 text-center">No community alerts recorded. Safe zones are fully tranquil.</p>
          ) : (
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-100 dark:border-stone-800 text-[10px] uppercase text-stone-400 font-bold tracking-widest">
                  <th className="py-3 px-4">Location & Class</th>
                  <th className="py-3 px-4">Report Details</th>
                  <th className="py-3 px-4">Reporter Name</th>
                  <th className="py-3 px-4">Status Flag</th>
                  <th className="py-3 px-4 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-850 text-xs">
                {alerts.map((alt) => (
                  <tr key={alt.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-950/30 transition">
                    <td className="py-4 px-4 font-semibold text-stone-900 dark:text-white">
                      <div>{alt.location}</div>
                      <span className="px-1.5 py-0.5 bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-md text-[9px] font-bold uppercase tracking-wider mt-1 inline-block text-stone-500">
                        {alt.issueType}
                      </span>
                    </td>
                    <td className="py-4 px-4 max-w-xs text-stone-600 dark:text-stone-300 leading-relaxed pr-6">
                      <div className="truncate" title={alt.description}>{alt.description}</div>
                      {alt.image && (
                        <a href={alt.image} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 underline mt-1 block">
                          View Attachment proof
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-4 text-stone-500">{alt.userName}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        alt.status === "Active" 
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-450" 
                          : alt.status === "Investigating"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                      }`}>
                        {alt.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {alt.status !== "Resolved" && (
                        <button
                          onClick={() => handleUpdateStatus(alt.id, "Resolved")}
                          className="px-2 py-1 bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 rounded-lg text-[10px] font-semibold hover:bg-green-100 transition cursor-pointer"
                        >
                          Resolve Location
                        </button>
                      )}
                      {alt.status === "Active" && (
                        <button
                          onClick={() => handleUpdateStatus(alt.id, "Investigating")}
                          className="px-2 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-lg text-[10px] font-semibold hover:bg-amber-100 transition cursor-pointer"
                        >
                          Investigate Block
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAlert(alt.id)}
                        className="px-2 py-1 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-lg text-[10px] font-semibold hover:bg-rose-100 transition cursor-pointer"
                      >
                        Delete Record
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
