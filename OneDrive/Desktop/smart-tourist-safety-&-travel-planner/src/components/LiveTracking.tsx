import React, { useState, useEffect } from "react";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { LocateFixed, Navigation, Milestone, Footprints, AlertTriangle, RefreshCw, Layers, MapPin } from "lucide-react";
import { motion } from "motion/react";

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || "";
const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY" && API_KEY.trim() !== "";

// Pre-configured tourist hotspots for interactive demo simulation
interface LandmarkPreset {
  name: string;
  lat: number;
  lng: number;
  safety: "Safe" | "Medium Risk";
}

const PRESET_LANDMARKS: Record<string, LandmarkPreset[]> = {
  tokyo: [
    { name: "Shibuya Crossing", lat: 35.6595, lng: 139.7005, safety: "Safe" },
    { name: "Senso-ji Temple", lat: 35.7148, lng: 139.7967, safety: "Safe" },
    { name: "Kabukicho District", lat: 35.6938, lng: 139.7034, safety: "Medium Risk" }
  ],
  paris: [
    { name: "Eiffel Tower", lat: 48.8584, lng: 2.2945, safety: "Safe" },
    { name: "Louvre Museum", lat: 48.8606, lng: 2.3376, safety: "Safe" },
    { name: "Barbes-Rochechouart", lat: 48.8842, lng: 2.3497, safety: "Medium Risk" }
  ],
  london: [
    { name: "Tower Bridge", lat: 51.5055, lng: -0.0754, safety: "Safe" },
    { name: "British Museum", lat: 51.5194, lng: -0.1270, safety: "Safe" },
    { name: "Soho Alleyways", lat: 51.5136, lng: -0.1321, safety: "Medium Risk" }
  ]
};

export default function LiveTracking() {
  // Navigation variables
  const [source, setSource] = useState("Your Current Position");
  const [destination, setDestination] = useState("Tourist Haven Center");
  const [currentCity, setCurrentCity] = useState("paris");
  
  // Geolocation states
  const [lat, setLat] = useState(48.8566); // Paris Lat
  const [lng, setLng] = useState(2.3522); // Paris Lng
  const [destLat, setDestLat] = useState(48.8606); // Louvre Lat
  const [destLng, setDestLng] = useState(2.3376); // Louvre Lng
  const [gpsActive, setGpsActive] = useState(false);
  const [trackingEngine, setTrackingEngine] = useState("Simulated GPS Signal");

  // Router output
  const [distance, setDistance] = useState(1.42); // KM
  const [duration, setDuration] = useState(17); // Minutes
  const [selectedRoute, setSelectedRoute] = useState("Primary Safe Corridor");

  // Haversine formula to compute distances between two coordinates
  const recalculateDistance = (la1: number, lo1: number, la2: number, lo2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (la2 - la1) * (Math.PI / 180);
    const dLon = (lo2 - lo1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(la1 * (Math.PI / 180)) *
        Math.cos(la2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;
    setDistance(Number(dist.toFixed(2)));
    // Estimate walk/drive duration (avg 5 km/h for walking + some stops)
    setDuration(Math.max(1, Math.ceil((dist / 5) * 60)));
  };

  useEffect(() => {
    // Attempt standard browser geolocation first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLng(position.coords.longitude);
          setGpsActive(true);
          setTrackingEngine("Real Live GPS Active");
          recalculateDistance(position.coords.latitude, position.coords.longitude, destLat, destLng);
        },
        (error) => {
          console.log("Browser GPS prompt declined or offline, using simulated telemetry feed:", error.message);
        }
      );
    }
  }, []);

  const handlePresetSelect = (landmark: LandmarkPreset) => {
    setDestination(landmark.name);
    setDestLat(landmark.lat);
    setDestLng(landmark.lng);
    recalculateDistance(lat, lng, landmark.lat, landmark.lng);
  };

  const handleSimulateCustomPos = (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    recalculateDistance(newLat, newLng, destLat, destLng);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Parameters Panel */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-white mb-4 flex items-center gap-2">
            <Navigation className="h-5 w-5 text-emerald-600" />
            Route Navigation
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">GPS Starting Location (Source)</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-stone-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400">Destination Location (Target Point)</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-4 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-stone-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 animate-pulse">Switch Demo Cities</label>
              <div className="grid grid-cols-3 gap-2">
                {(["paris", "london", "tokyo"] as const).map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      setCurrentCity(city);
                      const presets = PRESET_LANDMARKS[city];
                      if (presets && presets.length > 0) {
                        // Move starting lat to city average center
                        const starter = city === "paris" ? { lat: 48.8566, lng: 2.3522 } : city === "london" ? { lat: 51.5074, lng: -0.1278 } : { lat: 35.6762, lng: 139.6503 };
                        setLat(starter.lat);
                        setLng(starter.lng);
                        handlePresetSelect(presets[0]);
                      }
                    }}
                    className={`py-1.5 px-2 text-xs font-semibold border rounded-xl capitalize transition ${
                      currentCity === city
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Presets */}
            <div className="pt-2">
              <label className="text-[11px] font-bold text-stone-400 uppercase tracking-widest block mb-2">Preset Destination Hotspots</label>
              <div className="space-y-1.5">
                {(PRESET_LANDMARKS[currentCity] || []).map((landmark, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetSelect(landmark)}
                    className="w-full text-left p-2.5 rounded-xl border border-stone-150 dark:border-stone-850 bg-stone-50 dark:bg-stone-950 hover:border-emerald-500 text-xs flex items-center justify-between transition group"
                  >
                    <span className="font-medium text-stone-800 dark:text-stone-250 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate pr-2">
                      {landmark.name}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      landmark.safety === "Safe" 
                        ? "bg-green-150 text-green-700 dark:bg-green-950/40 dark:text-green-400" 
                        : "bg-amber-150 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                    }`}>
                      {landmark.safety}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Telemetry Output */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 gap-4 mt-2 grid grid-cols-2">
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Estimated Distance</p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{distance}</span>
                  <span className="text-[10px] text-stone-500 uppercase">Km</span>
                </div>
              </div>
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">Estimated Time (Walk)</p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{duration}</span>
                  <span className="text-[10px] text-stone-500 uppercase">Min</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alternative Routes Card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
            <Milestone className="h-4 w-4 text-emerald-600" />
            Route Guidance Alternatives
          </h3>
          <div className="space-y-2">
            {[
              { id: "Primary Safe Corridor", name: "Primary Safe Corridor (Well Lit)", desc: "Tracks main wide avenues. High presence of public security monitors." },
              { id: "Alternative Boulevard Path", name: "Commercial High-Street Boulevard", desc: "Slightly longer, but contains 24/7 retail displays and pedestrians." }
            ].map((route) => (
              <div
                key={route.id}
                onClick={() => setSelectedRoute(route.id)}
                className={`p-3 border rounded-xl cursor-pointer text-left transition ${
                  selectedRoute === route.id
                    ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/10"
                    : "border-stone-200 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-950/50"
                }`}
              >
                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">{route.name}</p>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">{route.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map Display Frame */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-4 shadow-sm h-full flex flex-col min-h-[450px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-100 dark:border-stone-850 pb-3 mb-3 gap-2">
            <div>
              <h3 className="text-sm font-semibold text-stone-900 dark:text-white flex items-center gap-1.5 capitalize">
                <Layers className="h-4 w-4 text-emerald-600" />
                Live GPS Map Tracking ({trackingEngine})
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                Latitude: <strong className="font-mono text-[10px]">{lat.toFixed(5)}</strong>, Longitude: <strong className="font-mono text-[10px]">{lng.toFixed(5)}</strong>
              </p>
            </div>
            {/* Simulation controls to move pointer manually */}
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => {
                  // Simulate minor walk step towards destination
                  const stepLat = lat + (destLat - lat) * 0.15;
                  const stepLng = lng + (destLng - lng) * 0.15;
                  handleSimulateCustomPos(stepLat, stepLng);
                }}
                className="px-2.5 py-1 text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850 rounded-lg hover:bg-emerald-100 transition flex items-center gap-1"
                title="Mock walking 15% closer to destination coordinate"
              >
                <Footprints className="h-3 w-3 animate-pulse" />
                <span>Simulate Walk Step</span>
              </button>
            </div>
          </div>

          <div className="flex-1 w-full rounded-2xl overflow-hidden border border-stone-150 dark:border-stone-800 relative bg-stone-100 dark:bg-stone-950" style={{ height: "400px" }}>
            {hasValidKey ? (
              <APIProvider apiKey={API_KEY} version="weekly">
                <Map
                  defaultCenter={{ lat, lng }}
                  defaultZoom={14}
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                  style={{ width: "100%", height: "100%" }}
                >
                  <AdvancedMarker position={{ lat, lng }}>
                    <Pin background="#10B981" glyphColor="#fff" />
                  </AdvancedMarker>
                  <AdvancedMarker position={{ lat: destLat, lng: destLng }}>
                    <Pin background="#3B82F6" glyphColor="#fff" />
                  </AdvancedMarker>
                </Map>
              </APIProvider>
            ) : (
              /* Simulated high-fidelity vector SVG map workspace when no API key is provided */
              <div className="absolute inset-0 flex flex-col justify-between p-6 bg-stone-50 dark:bg-stone-950 overflow-hidden select-none">
                {/* SVG vector design representing local streets */}
                <svg className="absolute inset-0 h-full w-full opacity-30 dark:opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  {/* Diagonal and horizontal avenues */}
                  <line x1="0" y1="200" x2="1000" y2="200" stroke="currentColor" strokeWidth="4" />
                  <line x1="150" y1="0" x2="150" y2="800" stroke="currentColor" strokeWidth="6" />
                  <line x1="0" y1="100" x2="1000" y2="400" stroke="currentColor" strokeWidth="2.5" />
                  <line x1="300" y1="0" x2="800" y2="800" stroke="currentColor" strokeWidth="4" />
                </svg>

                {/* Simulated Floating Markers */}
                <div className="absolute left-1/4 top-1/2 -translate-y-1/2 flex flex-col items-center animate-pulse">
                  <div className="h-6 px-2 py-0.5 bg-emerald-600 border border-white text-[9px] font-bold text-white rounded-md whitespace-nowrap shadow-md mb-1 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                    <span>You (GPS Tracking Active)</span>
                  </div>
                  <div className="h-5 w-5 rounded-full bg-emerald-500 border-4 border-white flex items-center justify-center shadow-lg transform scale-110">
                    <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
                  </div>
                </div>

                <div className="absolute right-1/3 top-1/3 flex flex-col items-center">
                  <div className="h-6 px-2 py-0.5 bg-blue-600 border border-white text-[9px] font-bold text-white rounded-md whitespace-nowrap shadow-md mb-1 flex items-center gap-1">
                    <MapPin className="h-2 w-2" />
                    <span>{destination}</span>
                  </div>
                  <div className="h-5 w-5 rounded-full bg-blue-500 border-4 border-white flex items-center justify-center shadow-lg">
                    <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
                  </div>
                </div>

                {/* Simulated dotted route path line */}
                <svg className="absolute inset-0 h-full w-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d={`M ${0.25 * 500} ${0.5 * 400} L ${0.66 * 500} ${0.33 * 400}`}
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeDasharray="6,4"
                    fill="none"
                  />
                </svg>

                <div className="bg-white/95 dark:bg-stone-900/95 border border-stone-200 dark:border-stone-850 p-4 rounded-xl max-w-sm shadow-xl z-10 self-center mt-auto mb-auto text-center">
                  <h4 className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                    <LocateFixed className="h-3.5 w-3.5 text-blue-500 animate-spin" />
                    Interactive Map Simulator Active
                  </h4>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                    Google Maps requires an active API Key configured in your AI Studio secrets vault. We've compiled a dynamic fallback simulation layout showing vector pointers and track routes between current coordinates.
                  </p>
                  
                  {/* Copy Instructions Button */}
                  <div className="mt-2 text-[10px] text-stone-400 leading-relaxed bg-stone-50 dark:bg-stone-950 p-2 rounded-lg border border-stone-200/60 dark:border-stone-800 text-left">
                    <strong className="text-stone-600 dark:text-stone-250">Secret Hook Setup:</strong> Open Settings (top-right gear) → Secrets → Add <span className="font-mono">GOOGLE_MAPS_PLATFORM_KEY</span> with your API Credential.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
