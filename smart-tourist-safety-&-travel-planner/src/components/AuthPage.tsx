import React, { useState } from "react";
import { LogIn, UserPlus, ShieldCheck, Mail, Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";

interface AuthPageProps {
  onLoginSuccess: (user: any) => void;
}

export default function AuthPage({ onLoginSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration and login states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  
  // Notice and errors
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email || !password) {
      setError("Email and password fields are strictly mandatory.");
      return;
    }

    if (!isLogin) {
      if (!name) {
        setError("Please enter your complete travel name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match. Please verify.");
        return;
      }
      if (password.length < 6) {
        setError("Password should be at least 6 characters.");
        return;
      }
    }

    setLoading(true);
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin 
      ? { email, password } 
      : { name, email, password, phone };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An authentication error occurred.");
      }

      if (isLogin) {
        if (rememberMe) {
          localStorage.setItem("travel_user_session", JSON.stringify(data.user));
        }
        onLoginSuccess(data.user);
      } else {
        setSuccessMsg("Registration successful! Switching to login...");
        setTimeout(() => {
          setIsLogin(true);
          setPassword("");
          setConfirmPassword("");
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || "Failed to establish server connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      setError("Please input your email address above to receive a recovery link.");
      return;
    }
    setSuccessMsg(`A diagnostic safety recovery link has been simulated to: ${email}`);
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl transition-colors duration-200"
      >
        <div className="flex flex-col items-center mb-5 pb-3.5 border-b border-slate-100 dark:border-slate-800/60">
          <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-xl mb-2.5 shadow-sm">
            <ShieldCheck className="h-5 w-5 animate-pulse" />
          </div>
          <h1 className="text-lg font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isLogin ? "Sign In to Your Workspace" : "Register Tourist Profile"}
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 text-center leading-tight">
            {isLogin 
              ? "Access live safe zone tracking and coordinates" 
              : "Set up emergency contacts & custom travel preferences"}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs rounded-xl" id="auth-error-msg">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 text-green-600 dark:text-green-400 text-xs rounded-xl" id="auth-success-msg">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-3.5" id="auth-form-body">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Traveler Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <User className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. Jean-Luc Picard"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1.5 focus:ring-blue-500 dark:text-white"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="h-3.5 w-3.5" />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3.5 py-1.5.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1.5 focus:ring-blue-500 dark:text-white"
                required
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Phone Mobile Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <input
                  type="tel"
                  placeholder="+1 (555) 0123"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1.5 focus:ring-blue-500 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Security Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-3.5 w-3.5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-8 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1.5 focus:ring-blue-500 dark:text-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Confirm Security Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1.5 focus:ring-blue-500 dark:text-white"
                  required
                />
              </div>
            </div>
          )}

          {isLogin && (
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-blue-600 border-slate-250 dark:border-slate-800 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs tracking-wide uppercase transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2.5"
          >
            {loading ? (
              <span className="inline-block h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : isLogin ? (
              <>
                <LogIn className="h-4 w-4" />
                <span>Sign In Securely</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Create Tourist Account</span>
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-3 items-center">
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
          <span className="flex-shrink mx-3 text-[9px] text-slate-400 font-bold uppercase tracking-wider">or continue with</span>
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
        </div>

        <div className="text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setSuccessMsg("");
            }}
            className="text-xs font-semibold text-slate-500 dark:text-slate-350 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            {isLogin 
              ? "New traveler? Create a permanent account" 
              : "Already registered? Switch to login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
