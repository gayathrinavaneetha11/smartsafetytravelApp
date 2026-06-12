import React from "react";
import { Compass, Map, ShieldAlert, MessagesSquare, CircleUser, CalendarDays, KeyRound, Radio } from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  user: any;
  onNavigate: (module: string) => void;
  stats: {
    totalUsers: number;
    totalReports: number;
    activeReports: number;
    totalTripsGenerated: number;
  };
}

export default function Dashboard({ user, onNavigate, stats }: DashboardProps) {
  const cards = [
    {
      id: "planner",
      title: "Plan Trip",
      description: "Generate customized day-wise itineraries with safety and budget filters using Gemini AI.",
      icon: <CalendarDays className="h-5 w-5" />,
      color: "bg-blue-50/55 hover:bg-blue-100/60 dark:bg-blue-950/15 dark:hover:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-100/70 dark:border-blue-900/40"
    },
    {
      id: "tracking",
      title: "Live GPS Tracking",
      description: "Visualize real-time locations on Google Maps, find hospitals, and navigate safe roads.",
      icon: <Map className="h-5 w-5" />,
      color: "bg-emerald-50/55 hover:bg-emerald-100/60 dark:bg-emerald-950/15 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100/70 dark:border-emerald-900/40"
    },
    {
      id: "safety",
      title: "Safety Alerts",
      description: "Report incidents, view live crime/weather alerts, and assess location hazards instantly.",
      icon: <ShieldAlert className="h-5 w-5" />,
      color: "bg-rose-50/55 hover:bg-rose-100/60 dark:bg-rose-950/15 dark:hover:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-100/70 dark:border-rose-900/40"
    },
    {
      id: "chat",
      title: "Intelligent AI Chat",
      description: "Chat with a virtual guide for smart recommendations, hospital routes, and offline tip vaults.",
      icon: <MessagesSquare className="h-5 w-5" />,
      color: "bg-amber-50/55 hover:bg-amber-100/60 dark:bg-amber-950/15 dark:hover:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-100/70 dark:border-amber-900/40"
    },
    {
      id: "profile",
      title: "Emergency Profile",
      description: "Add close contacts for SOS, choose multilingual interfaces, and toggle tracking privacy.",
      icon: <CircleUser className="h-5 w-5" />,
      color: "bg-purple-50/55 hover:bg-purple-100/60 dark:bg-purple-950/15 dark:hover:bg-purple-950/30 text-purple-750 dark:text-purple-400 border-purple-100/70 dark:border-purple-900/40"
    }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-1.5">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="h-7 w-7 text-blue-600 self-center" />
            Hello, {user?.name || "Traveler"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Where do you want to explore today? Check the local safety indicators before heading out.
          </p>
        </div>
        <div className="flex items-center space-x-2 mt-3 md:mt-0 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-405">Live Server Connected</span>
        </div>
      </div>

      {/* Dynamic Security Banners */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Trips Generated</p>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white" id="stat-trips-count">{stats.totalTripsGenerated}</h3>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-lg">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Active Hazard Alerts</p>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white" id="stat-alerts-count">{stats.activeReports}</h3>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm flex items-center gap-3 col-span-1 md:col-span-2">
          <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Pre-calculated Hazard Level</p>
            <h3 className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
              Secure / General Transit Safe (Verified Area)
            </h3>
          </div>
        </div>
      </div>

      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 pt-2 font-mono">
        Intelligent Safety Modules
      </h2>

      {/* Custom Material-esque Motion Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="dashboard-modules-grid">
        {cards.map((card, idx) => (
          <motion.div
            key={card.id}
            whileHover={{ y: -3, scale: 1.01 }}
            className={`cursor-pointer rounded-xl p-5 border transition-all duration-150 flex flex-col justify-between ${card.color}`}
            onClick={() => onNavigate(card.id)}
            id={`card-module-${card.id}`}
          >
            <div>
              <div className="mb-3 self-start p-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg shadow-sm inline-block">
                {card.icon}
              </div>
              <h3 className="text-sm font-bold tracking-tight mb-1 text-slate-800 dark:text-white">{card.title}</h3>
              <p className="text-[11px] leading-relaxed opacity-85">{card.description}</p>
            </div>
            <div className="mt-4 flex items-center text-[10px] font-bold tracking-wider uppercase gap-1">
              <span>Launch Controller</span>
              <span className="text-xs">→</span>
            </div>
          </motion.div>
        ))}

        {user?.email === "admin@safetytravel.com" && (
          <motion.div
            whileHover={{ y: -3, scale: 1.01 }}
            className="cursor-pointer rounded-xl p-5 border bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-950 transition-all flex flex-col justify-between dark:bg-slate-850 dark:border-slate-750"
            onClick={() => onNavigate("admin")}
            id="card-module-admin"
          >
            <div>
              <div className="mb-3 self-start p-2 bg-slate-800 dark:bg-slate-950 border border-slate-700 dark:border-slate-900 rounded-lg shadow-sm inline-block text-amber-400">
                <KeyRound className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold tracking-tight text-white mb-1">Central Admin Panel</h3>
              <p className="text-[11px] leading-relaxed text-slate-450 dark:text-slate-400">
                Unlock supervisor tools to view incident registries, manage threat alerts, clear emergency SOS requests, and audit system configurations.
              </p>
            </div>
            <span className="mt-4 text-[10px] font-bold tracking-wider uppercase text-amber-400">
              Manage Authority Dashboard →
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
