import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Map, 
  ShieldAlert, 
  MessagesSquare, 
  CircleUser, 
  CalendarDays, 
  KeyRound, 
  Moon, 
  Sun, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  ShieldCheck, 
  HeartHandshake 
} from "lucide-react";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import PlanTrip from "./components/PlanTrip";
import LiveTracking from "./components/LiveTracking";
import SafetyCheck from "./components/SafetyCheck";
import SmartChat from "./components/SmartChat";
import Profile from "./components/Profile";
import AdminPanel from "./components/AdminPanel";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Authentication states
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Layout states
  const [activeModule, setActiveModule] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // System Stats telemetry
  const [stats, setStats] = useState({
    totalUsers: 1,
    totalReports: 2,
    activeReports: 1,
    totalTripsGenerated: 0
  });

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load server stats telemetry:", err);
    }
  };

  // Mount session checks
  useEffect(() => {
    const cachedSession = localStorage.getItem("travel_user_session");
    if (cachedSession) {
      try {
        setUser(JSON.parse(cachedSession));
      } catch (err) {
        console.error("Corrupted local session clearing.", err);
        localStorage.removeItem("travel_user_session");
      }
    }
    setAuthChecked(true);

    // Default theme setting
    const savedTheme = localStorage.getItem("travel_theme_dark");
    if (savedTheme === "true") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }

    fetchStats();
  }, []);

  const handleToggleTheme = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    localStorage.setItem("travel_theme_dark", String(newVal));
    if (newVal) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    fetchStats();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("travel_user_session");
    setActiveModule("dashboard");
  };

  const handleUpdateUserSession = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem("travel_user_session", JSON.stringify(updatedUser));
  };

  // Static pre-configured notification mocks
  const systemNotifications = [
    { text: "Paris Louvre: Extreme flooding alert cleared near stations.", id: 1 },
    { text: "Safety patrol: Hourly checkpoints activated in London.", id: 2 }
  ];

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 font-sans">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200 font-sans">
        {/* Global Branding Header */}
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-600 text-white rounded-xl">
              <Compass className="h-5 w-5 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <div>
              <span className="font-display font-extrabold text-sm tracking-tight text-slate-800 dark:text-white block">SafeTravel Intelligent Core</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Tourist Safety Dashboard</span>
            </div>
          </div>
          <button
            onClick={handleToggleTheme}
            id="theme-toggler-btn"
            aria-label="Toggle theme"
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 dark:text-white cursor-pointer transition"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>
        <main className="max-w-7xl mx-auto py-12 px-4">
          <AuthPage onLoginSuccess={handleLoginSuccess} />
        </main>
      </div>
    );
  }

  // Active navigation sidebar lists
  const sidebarItems = [
    { id: "dashboard", label: "Dashboard Cockpit", icon: <Compass className="h-4 w-4" /> },
    { id: "planner", label: "AI Travel Planner", icon: <CalendarDays className="h-4 w-4" /> },
    { id: "tracking", label: "Live GPS Tracking", icon: <Map className="h-4 w-4" /> },
    { id: "safety", label: "Local Safety Alerts", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "chat", label: "Intelligent AI Chat", icon: <MessagesSquare className="h-4 w-4" /> },
    { id: "profile", label: "Emergency Profile", icon: <CircleUser className="h-4 w-4" /> }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200 font-sans">
      
      {/* Sidebar Navigation */}
      <aside 
        className={`fixed inset-y-0 left-0 z-30 flex flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 transition-all duration-200 ${
          sidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full md:translate-x-0"
        }`}
        id="side-navigation-bar"
      >
        <div className="space-y-6">
          {/* Side Title Block */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2.5 overflow-hidden truncate">
              <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-sm flex-shrink-0">
                <Compass className="h-4 w-4" />
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <span className="font-display font-bold text-xs tracking-tight text-slate-800 dark:text-white block truncate">SafeTravel Tracker</span>
                  <span className="text-[9px] font-bold text-blue-600 block tracking-widest uppercase">Intelligent Core</span>
                </div>
              )}
            </div>
            {/* Collapse Trigger on Mobile view */}
            <button 
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="p-1 text-slate-400 hover:text-slate-600 md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="space-y-1" id="nav-sidebar-items">
            {sidebarItems.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveModule(item.id);
                    // Open mobile panel helper closures
                    if (window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-150 ${
                    active 
                      ? "bg-blue-50 border-blue-200/60 dark:border-blue-900/60 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 shadow-sm" 
                      : "bg-transparent border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                  id={`nav-item-${item.id}`}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}

            {user?.email === "admin@safetytravel.com" && (
              <button
                onClick={() => {
                  setActiveModule("admin");
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all ${
                  activeModule === "admin"
                    ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-800 dark:border-slate-700"
                    : "bg-transparent border-transparent text-amber-600 hover:bg-amber-100/35 dark:hover:bg-amber-955/20"
                }`}
                id="nav-item-admin"
              >
                <KeyRound className="h-4 w-4 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">Central Admin Panel</span>}
              </button>
            )}
          </nav>
        </div>

        {/* User Footers sign-out */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {sidebarOpen && (
            <div className="px-1 overflow-hidden">
              <p className="text-[9px] font-bold text-slate-405 uppercase tracking-widest leading-none">Logged In</p>
              <p className="font-semibold text-xs text-slate-700 dark:text-slate-350 truncate mt-1">{user?.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold text-red-650 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition cursor-pointer"
            id="nav-item-logout"
          >
            <LogOut className="h-4 w-4" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Container Layout */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${
        sidebarOpen ? "md:pl-64" : "md:pl-20"
      }`}>
        
        {/* Top Header bank Bar */}
        <header className="sticky top-0 z-20 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {/* Menu overlay Toggle button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              className="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-lg text-slate-650 dark:text-slate-300 transition cursor-pointer"
              id="sidebar-toggle-btn"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-semibold text-xs hidden sm:inline-block uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">
               {activeModule.replace("-", " ")} Workspace
            </span>
          </div>

          <div className="flex items-center space-x-2.5">
            {/* Theme Toggle Button */}
            <button
              onClick={handleToggleTheme}
              aria-label="Toggle theme"
              className="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-lg text-slate-650 dark:text-slate-300 transition cursor-pointer"
              id="theme-toggler-btn"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications Panel Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
                className="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-650 dark:text-slate-300 rounded-lg relative transition cursor-pointer"
                id="notifications-bell-btn"
              >
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-blue-600 animate-ping"></span>
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                <Bell className="h-4 w-4" />
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <div 
                    className="absolute right-0 mt-3 w-72 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl p-3.5 shadow-xl z-20 space-y-2.5"
                    id="notification-bubble-dropdown"
                  >
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        Safety Feed
                      </span>
                      <button 
                        onClick={() => setShowNotifications(false)}
                        className="text-[9px] uppercase font-bold text-slate-400 hover:text-slate-600"
                      >
                        Dismiss
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      {systemNotifications.map((notif) => (
                        <div key={notif.id} className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg leading-relaxed text-slate-600 dark:text-slate-350">
                          {notif.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Micro User Avatar Card */}
            <div className="flex items-center space-x-2 pl-2.5 border-l border-slate-150 dark:border-slate-800">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-inner">
                {user?.name?.substring(0, 1).toUpperCase() || "T"}
              </div>
              <span className="text-xs font-semibold hidden md:inline-block max-w-[100px] truncate text-slate-700 dark:text-slate-200">
                {user?.name || "Traveler"}
              </span>
            </div>
          </div>
        </header>

        {/* Page Inner Container */}
        <main className="flex-1 p-5 md:p-6 max-w-7xl w-full mx-auto" id="main-content-panels">
          {activeModule === "dashboard" && (
            <Dashboard 
              user={user} 
              onNavigate={(mod) => setActiveModule(mod)} 
              stats={stats} 
            />
          )}

          {activeModule === "planner" && (
            <PlanTrip 
              user={user} 
              onRefreshStats={fetchStats} 
            />
          )}

          {activeModule === "tracking" && (
            <LiveTracking />
          )}

          {activeModule === "safety" && (
            <SafetyCheck 
              user={user} 
              onRefreshStats={fetchStats} 
            />
          )}

          {activeModule === "chat" && (
            <SmartChat />
          )}

          {activeModule === "profile" && (
            <Profile 
              user={user} 
              onUpdateUserSession={handleUpdateUserSession} 
            />
          )}

          {activeModule === "admin" && (
            <AdminPanel 
              onRefreshStats={fetchStats} 
              stats={stats} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
