import React, { useState, useEffect } from "react";
import { User, Phone, ShieldAlert, Wifi, EyeOff, Save, Trash2, Plus, Globe, Shield, Radio } from "lucide-react";
import { User as UserType, EmergencyContact, SupportedLanguage, LANGUAGE_LABELS } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ProfileProps {
  user: any;
  onUpdateUserSession: (updatedUser: any) => void;
}

export default function Profile({ user, onUpdateUserSession }: ProfileProps) {
  // Main form details
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [language, setLanguage] = useState<SupportedLanguage>((user?.language as SupportedLanguage) || "en");
  
  // Privacy states
  const [locationSharing, setLocationSharing] = useState(user?.privacy?.locationSharing ?? true);
  const [dataSharing, setDataSharing] = useState(user?.privacy?.dataSharing ?? true);

  // New emergency contact states
  const [cName, setCName] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cRelationship, setCRelationship] = useState("Family");

  // Registry list
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sosActive, setSosActive] = useState(false);

  const fetchProfileDetails = async () => {
    try {
      const resp = await fetch(`/api/profile/${user.id}`);
      if (resp.ok) {
        const fullUser: UserType = await resp.json();
        setName(fullUser.name);
        setPhone(fullUser.phone);
        setLanguage(fullUser.language as SupportedLanguage);
        setLocationSharing(fullUser.privacy.locationSharing);
        setDataSharing(fullUser.privacy.dataSharing);
        setContacts(fullUser.emergencyContacts || []);
      }
    } catch (err) {
      console.error("Failed to fetch full user profiles:", err);
    }
  };

  useEffect(() => {
    if (user?.id) {
       fetchProfileDetails();
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const resp = await fetch(`/api/profile/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          language,
          privacy: {
            locationSharing,
            dataSharing
          }
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to update profile settings.");
      }

      setSuccess("Profile settings saved successfully!");
      onUpdateUserSession(data.user);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!cName || !cPhone) {
      setError("Please input both the contact's name and phone number.");
      return;
    }

    try {
      const resp = await fetch(`/api/profile/${user.id}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cName, phone: cPhone, relationship: cRelationship })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to submit new emergency contact.");
      }

      setSuccess("Emergency contact filed successfully!");
      setCName("");
      setCPhone("");
      await fetchProfileDetails();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    setError("");
    setSuccess("");

    try {
      const resp = await fetch(`/api/profile/${user.id}/contacts/${contactId}`, {
        method: "DELETE"
      });

      if (!resp.ok) {
        throw new Error("Failed to delete contact.");
      }

      setSuccess("Contact deleted successfully.");
      await fetchProfileDetails();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    }
  };

  const triggerSOSBeacon = () => {
    setSosActive(true);
    setTimeout(() => {
      setSosActive(false);
      setSuccess("SOS EMERGENCY BEACON SIMULATED: Family contacts and nearby responder coordinates have been alerted of your exact GPS location!");
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Settings Form & Privacy */}
      <div className="lg:col-span-5 space-y-6 animate-fadeIn">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-white mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-purple-600" />
            General Profile Details
          </h2>

          {success && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-950 text-xs text-green-700 dark:text-green-400 rounded-xl" id="profile-success-msg">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950 text-xs text-red-700 dark:text-red-400 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4" id="profile-details-form">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Your Full Traveler Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Mobile Phone Coordinates</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-purple-600" />
                Select Multilingual Interface
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="w-full px-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-xs text-stone-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
              >
                {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>{label}</option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-stone-100 dark:border-stone-850 space-y-4">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-purple-600" />
                 Privacy Control Panel
              </span>

              <div className="flex items-center justify-between pb-1">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">Continuous Location Tracking</span>
                  <span className="text-[10px] text-stone-400">Streams GPS locations to safety maps</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLocationSharing(!locationSharing)}
                  className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${
                    locationSharing ? "bg-purple-600" : "bg-stone-200 dark:bg-stone-800"
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    locationSharing ? "translate-x-5" : "translate-x-1"
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">Incident Analytics Sharing</span>
                  <span className="text-[10px] text-stone-400">Enables peer threat evaluation sharing</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDataSharing(!dataSharing)}
                  className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${
                    dataSharing ? "bg-purple-600" : "bg-stone-200 dark:bg-stone-800"
                  }`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    dataSharing ? "translate-x-5" : "translate-x-1"
                  }`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl text-xs font-semibold tracking-wide uppercase transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
            >
              <Save className="h-4 w-4" />
              <span>Save Configuration</span>
            </button>
          </form>
        </div>

        {/* SOS Emergency Button */}
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="p-3 bg-rose-500 text-white rounded-full animate-pulse shadow-md mb-3">
            <Radio className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-rose-700 dark:text-rose-450 uppercase tracking-widest">
            SOS Beacon Dispatcher
          </h3>
          <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed max-w-xs mt-1 mb-4">
             Pressing this trigger simulates continuous safety alerts to all emergency contacts registered under your traveler profile.
          </p>
          <button
            onClick={triggerSOSBeacon}
            disabled={sosActive}
            className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition shadow-lg cursor-pointer disabled:opacity-50"
          >
            {sosActive ? "Broadcasting SOS Signals..." : "Trigger Emergency Beacon"}
          </button>
        </div>
      </div>

      {/* Emergency Contacts CRUD */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm flex flex-col gap-6">
          <div>
            <h3 className="text-sm font-semibold text-stone-950 dark:text-white uppercase tracking-wider pb-3 border-b border-stone-100 dark:border-stone-850 flex items-center gap-1.5 mb-4">
              <ShieldAlert className="h-4 w-4 text-purple-600" />
               Emergency Contacts Directory (sos watch)
            </h3>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scroll" id="emergency-contacts-list">
              {contacts.length === 0 ? (
                <p className="text-xs text-stone-500 py-6 text-center">
                  You haven't setup any emergency close contacts yet. Please register at least one contact for SOS procedures!
                </p>
              ) : (
                contacts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-2xl flex items-center justify-between hover:shadow-sm transition"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-stone-850 dark:text-white flex items-center gap-1.5">
                        {c.name}
                        <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 rounded-lg text-[9px] font-bold">
                          {c.relationship}
                        </span>
                      </h4>
                      <p className="text-[11px] text-stone-500 mt-1 font-mono">{c.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteContact(c.id)}
                      className="p-2 text-stone-400 hover:text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition cursor-pointer"
                      title="Remove contact"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Create contact Form */}
          <div className="border-t border-stone-100 dark:border-stone-850 pt-4">
            <h4 className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-widest mb-3">Add Close Contact Relationship</h4>
            <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-3 gap-3" id="profile-add-contact-form">
              <input
                type="text"
                placeholder="Full Contact Name"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="px-3.5 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-250 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="tel"
                placeholder="Mobile Direct +1..."
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                className="px-3.5 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-250 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                required
              />
              <div className="flex gap-2">
                <select
                  value={cRelationship}
                  onChange={(e) => setCRelationship(e.target.value)}
                  className="flex-1 px-2.5 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-250 dark:border-stone-850 rounded-xl text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Family">Family</option>
                  <option value="Friend">Friend</option>
                  <option value="Colleague">Colleague</option>
                  <option value="Embassy Office">Embassy Office</option>
                  <option value="Other">Other</option>
                </select>
                <button
                  type="submit"
                  className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl cursor-pointer transition shadow"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Network & Online checks Card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Wifi className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-850 dark:text-white">Active Telecom Signal Check</h4>
              <p className="text-[10px] text-stone-400 mt-0.5">Connection strength: Strong (5/5). Auto backups configured.</p>
            </div>
          </div>
          <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-lg text-[10px] font-bold uppercase tracking-wide">
             Telecom Connected
          </span>
        </div>
      </div>
    </div>
  );
}
