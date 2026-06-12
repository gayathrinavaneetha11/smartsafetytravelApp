export type RiskLevel = "Safe" | "Medium Risk" | "High Risk";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  language: string;
  privacy: {
    locationSharing: boolean;
    dataSharing: boolean;
  };
  emergencyContacts: EmergencyContact[];
}

export interface ItineraryItem {
  day: number;
  title: string;
  places: string[];
  activities: string[];
}

export interface TripPlan {
  id: string;
  userId: string;
  destination: string;
  budget: "Low" | "Medium" | "High";
  startDate: string;
  endDate: string;
  itinerary: ItineraryItem[];
  hotels?: string[];
  attractions?: string[];
  restaurants?: string[];
  transportation?: string[];
  estimatedCost?: string;
  guideSupport?: boolean;
  createdAt: string;
}

export interface SafetyAlert {
  id: string;
  userId: string;
  userName: string;
  location: string;
  issueType: "Crime" | "Weather" | "Medical" | "Other";
  description: string;
  status: "Active" | "Investigating" | "Resolved";
  timestamp: string;
  image?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
}

export type SupportedLanguage = "en" | "hi" | "te" | "ta" | "kn" | "ml";

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  te: "తెలుగు (Telugu)",
  ta: "தமிழ் (Tamil)",
  kn: "ಕನ್ನಡ (Kannada)",
  ml: "മലയാളം (Malayalam)"
};
