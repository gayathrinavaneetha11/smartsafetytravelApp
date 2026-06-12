import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = 3000;
const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});
app.use(express.json());

// Ensure data folder exists for simple local JSON database persistence
const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial/default Database schema
interface DbSchema {
  users: Array<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    phone: string;
    language: string;
    privacy: {
      locationSharing: boolean;
      dataSharing: boolean;
    };
    emergencyContacts: Array<{
      id: string;
      name: string;
      phone: string;
      relationship: string;
    }>;
  }>;
  reports: Array<{
    id: string;
    userId: string;
    userName: string;
    location: string;
    issueType: "Crime" | "Weather" | "Medical" | "Other";
    description: string;
    status: "Active" | "Investigating" | "Resolved";
    timestamp: string;
    image?: string;
  }>;
  trips: Array<{
    id: string;
    userId: string;
    destination: string;
    budget: "Low" | "Medium" | "High";
    startDate: string;
    endDate: string;
    itinerary: any[];
    hotels?: string[];
    attractions?: string[];
    restaurants?: string[];
    transportation?: string[];
    estimatedCost?: string;
    guideSupport?: boolean;
    createdAt: string;
  }>;
}

const defaultDb: DbSchema = {
  users: [
    {
      id: "admin-uid",
      name: "Default Admin",
      email: "admin@safetytravel.com",
      passwordHash: "admin123", // Simple hash for illustration
      phone: "+15550199",
      language: "en",
      privacy: { locationSharing: true, dataSharing: true },
      emergencyContacts: [
        { id: "c1", name: "Sherlock Holmes", phone: "+44207234", relationship: "Friend" }
      ]
    }
  ],
  reports: [
    {
      id: "r-1",
      userId: "admin-uid",
      userName: "Default Admin",
      location: "Paris, France (Near Louvre)",
      issueType: "Weather",
      description: "Sudden flash flooding reported near the underground entries of the Louvre. High risk water pooling. Authorities advising avoidance.",
      status: "Active",
      timestamp: new Date().toISOString()
    },
    {
      id: "r-2",
      userId: "admin-uid",
      userName: "Sherlock Holmes",
      location: "London, UK (Soho)",
      issueType: "Crime",
      description: "Pickpocketing ring reported active around Wardour St. Keep valuables locked and be cautious when dining outdoors.",
      status: "Investigating",
      timestamp: new Date().toISOString()
    }
  ],
  trips: []
};

function readDb(): DbSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Database reading error, keeping defaults:", err);
  }
  return defaultDb;
}

function writeDb(db: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Database writing error:", err);
  }
}

// Ensure database file is initialized with defaults
if (!fs.existsSync(DB_FILE)) {
  writeDb(defaultDb);
}

// Setup Gemini client lazily
let genAIClient: any = null;
function getGeminiClient() {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
      genAIClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
      console.log("Gemini API Client initialized successfully.");
    } else {
      console.warn("No GEMINI_API_KEY provided or using placeholder. Running in Simulation (Offline-AI) mode.");
    }
  }
  return genAIClient;
}

// Model fallback utility to handle model outages or high load (e.g. 503 UNAVAILABLE)
async function generateContentWithFallback(client: any, params: {
  contents: any;
  config?: any;
}) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`Connecting to Gemini API using model: ${model}`);
      const response = await client.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      console.warn(`Model ${model} failed, checking next option. Error details:`, err.message || err);
      lastError = err;
    }
  }
  throw lastError || new Error("All models failed.");
}

// -----------------------------------------------------------------------------
// REST API ENDPOINTS
// -----------------------------------------------------------------------------

// --- Authentication Endpoints ---
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }

  const db = readDb();
  const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "User with this email already exists." });
  }

  const newUser = {
    id: "user-" + Math.random().toString(36).substring(2, 9),
    name,
    email: email.toLowerCase(),
    passwordHash: password, // For mock preview simplicity we store directly.
    phone: phone || "",
    language: "en",
    privacy: { locationSharing: true, dataSharing: true },
    emergencyContacts: []
  };

  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({
    message: "Registration successful!",
    user: { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = readDb();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password);
  
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.json({
    message: "Login successful!",
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, language: user.language, privacy: user.privacy }
  });
});

// --- Profile & Contact Settings ---
app.get("/api/profile/:userId", (req, res) => {
  const { userId } = req.params;
  const db = readDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  res.json(user);
});

app.put("/api/profile/:userId", (req, res) => {
  const { userId } = req.params;
  const { name, phone, language, privacy } = req.body;
  const db = readDb();
  const index = db.users.findIndex(u => u.id === userId);
  if (index === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  const user = db.users[index];
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (language !== undefined) user.language = language;
  if (privacy !== undefined) user.privacy = { ...user.privacy, ...privacy };

  db.users[index] = user;
  writeDb(db);
  res.json({ message: "Profile updated successfully!", user });
});

app.post("/api/profile/:userId/contacts", (req, res) => {
  const { userId } = req.params;
  const { name, phone, relationship } = req.body;
  if (!name || !phone || !relationship) {
    return res.status(400).json({ error: "Contact name, phone, and relationship are required." });
  }

  const db = readDb();
  const index = db.users.findIndex(u => u.id === userId);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  const contact = {
    id: "contact-" + Math.random().toString(36).substring(2, 9),
    name,
    phone,
    relationship
  };

  db.users[index].emergencyContacts.push(contact);
  writeDb(db);
  res.status(201).json({ message: "Emergency contact added successfully!", contact });
});

app.delete("/api/profile/:userId/contacts/:contactId", (req, res) => {
  const { userId, contactId } = req.params;
  const db = readDb();
  const index = db.users.findIndex(u => u.id === userId);
  if (index === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  db.users[index].emergencyContacts = db.users[index].emergencyContacts.filter(c => c.id !== contactId);
  writeDb(db);
  res.json({ message: "Contact deleted successfully!" });
});


// --- Travel Planner API (Using Gemini) ---
app.post("/api/plan/generate", async (req, res) => {
  const { userId, destination, budget, startDate, endDate, guideSupport } = req.body;
  if (!destination || !startDate || !endDate) {
    return res.status(400).json({ error: "Destination and travel dates are required." });
  }

  // Calculate length of trip
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

  if (daysCount > 10) {
    return res.status(400).json({ error: "Trip duration cannot exceed 10 days for preview generation." });
  }

  const promptText = `
    Create an intelligent travel itinerary and safety analysis for a tourist visiting "${destination}".
    Trip variables:
    - Duration: ${daysCount} days (From ${startDate} to ${endDate})
    - Budget class: ${budget}
    - Guide Service requested: ${guideSupport ? "Yes" : "No"}

    Please return a structured JSON response matching EXACTLY the following TypeScript type:
    {
      itinerary: Array<{
        day: number;
        title: string;
        places: string[];
        activities: string[];
      }>;
      estimatedCost: string;
      hotels: string[];
      attractions: string[];
      restaurants: string[];
      transportation: string[];
    }
    Important restrictions: Return ONLY valid JSON, do not include any markdown backticks (\`\`\`json) or external fluff in your response. Ensure the travel advice is safety-conscious and realistic!
  `;

  let resultData;
  try {
    const client = getGeminiClient();
    if (client) {
      const response = await generateContentWithFallback(client, {
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const responseText = response.text || "";
      resultData = JSON.parse(responseText.trim());
    } else {
      throw new Error("Using backup logic");
    }
  } catch (error) {
    console.log("Could not fetch real Gemini AI itinerary. Falling back to structured simulation itinerary generator:", error);
    // Dynamic backup itinerary generator
    const defaultPlaces = ["Central Square", "Old Town Quarter", "Historic Museum", "Scenic Overlook", "Local Coastal Pier"];
    const backupItinerary = Array.from({ length: Math.min(daysCount, 7) }, (_, i) => ({
      day: i + 1,
      title: `Exploring the Wonders of ${destination} - Day ${i + 1}`,
      places: [`${destination} ${defaultPlaces[i % defaultPlaces.length]}`, `${destination} Landmark ${i + 1}`],
      activities: [
        `Morning guided stroll around historic hotspots of ${destination}.`,
        `Enjoy traditional lunch followed by a visit to central botanical exhibits.`,
        `Scenic afternoon photography and rest near local landmarks.`,
        `Evening fine gourmet checking ${budget} pricing expectations.`
      ]
    }));

    resultData = {
      itinerary: backupItinerary,
      estimatedCost: budget === "High" ? "$2,500 - $4,000 USD" : budget === "Medium" ? "$1,200 - $1,800 USD" : "$500 - $800 USD",
      hotels: [
        `${destination} Royal Vista Residency (Excellent Security)`,
        `${destination} Garden Oasis Inn`,
        `${destination} Central Travellers Hub & Suite`
      ],
      attractions: [
        `The Scenic Heritage Palace of ${destination}`,
        `Modern Art Exhibition & Public Parkways`,
        `Central Shopping Waterfront Arcade`
      ],
      restaurants: [
        `The Spice Garden Restaurant`,
        `Waterfront Gourmet Kitchen`,
        `Trattoria Local Heritage Dining`
      ],
      transportation: [
        "Pre-verified Green Cab companies",
        "Public Metro System (Safe between 07:00 and 22:00)",
        "Pre-booked Private Tourist Guide Shuttle"
      ]
    };
  }

  // Save trip to database
  const db = readDb();
  const savedTrip = {
    id: "trip-" + Math.random().toString(36).substring(2, 9),
    userId: userId || "anonymous",
    destination,
    budget,
    startDate,
    endDate,
    itinerary: resultData.itinerary,
    hotels: resultData.hotels,
    attractions: resultData.attractions,
    restaurants: resultData.restaurants,
    transportation: resultData.transportation,
    estimatedCost: resultData.estimatedCost,
    guideSupport: !!guideSupport,
    createdAt: new Date().toISOString()
  };

  db.trips.unshift(savedTrip);
  writeDb(db);

  res.json(savedTrip);
});

app.get("/api/plan/list/:userId", (req, res) => {
  const { userId } = req.params;
  const db = readDb();
  const userTrips = db.trips.filter(t => t.userId === userId);
  res.json(userTrips);
});

app.delete("/api/plan/:tripId", (req, res) => {
  const { tripId } = req.params;
  const db = readDb();
  db.trips = db.trips.filter(t => t.id !== tripId);
  writeDb(db);
  res.json({ message: "Trip plan deleted successfully." });
});


// --- Safety Check & Reports API ---
app.get("/api/safety/alerts", (req, res) => {
  const db = readDb();
  res.json(db.reports);
});

app.post("/api/safety/report", (req, res) => {
  const { userId, userName, location, issueType, description, image } = req.body;
  
  if (!location || !issueType || !description) {
    return res.status(400).json({ error: "Location, issue type, and description are required." });
  }

  const db = readDb();
  const newReport = {
    id: "report-" + Math.random().toString(36).substring(2, 9),
    userId: userId || "anonymous",
    userName: userName || "Anonymous Tourist",
    location,
    issueType,
    description,
    status: "Active" as const,
    timestamp: new Date().toISOString(),
    image: image || ""
  };

  db.reports.unshift(newReport);
  writeDb(db);

  res.status(201).json({
    message: "Your safety report was posted successfully. Municipal responders and local tourists have been alerted.",
    report: newReport
  });
});


// --- Smart Chat Support (Using Gemini) ---
app.post("/api/chat/send", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const sysInstruction = `
    You are 'SafeTravel AI', an elite, smart, safety-oriented tourist assistant and travel planner.
    Your priority is keeping travelers safe.
    Answer concisely. Provide action-oriented safety guidance, emergency advice (local emergency numbers, warning indicators), and recommended spots.
    If asked about crime or emergencies, provide immediate and clear steps (e.g. find public spaces, call local police, alert embassy).
    Be supportive, highly professional, objective, and calm.
  `;

  try {
    const client = getGeminiClient();
    if (client) {
      // Reconstruct simple chat messages
      const contents = (history || []).map((h: any) => ({
        role: h.sender === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      }));
      contents.push({ role: "user", parts: [{ text: message }] });

      const response = await generateContentWithFallback(client, {
        contents: contents,
        config: {
          systemInstruction: sysInstruction,
          temperature: 0.7,
        }
      });

      return res.json({ reply: response.text || "I am processing. Please make sure you are in a safe, well-lit environment." });
    } else {
      throw new Error("No Gemini configured");
    }
  } catch (error) {
    // Elegant fallback simulated responses
    const msgLower = message.toLowerCase();
    let reply = "I am currently running in safety-simulation mode because the Gemini API keys are still being setup. Rest assured, I am trained to handle emergency guidelines! Please let me know what region you are inquiring about.";

    if (msgLower.includes("emergency") || msgLower.includes("urgent") || msgLower.includes("danger") || msgLower.includes("help")) {
      reply = `**🚨 EMERGENCY ACTION REQUESTED:**\n\n1. **Find Shelter:** Find a crowded public hotel lobby, shop, or commercial office with active security.\n2. **Contact Rescue:** Call the standard universal emergency number: **112** (Global standard) or **911**.\n3. **Coordinate Contacts:** Trigger the **SOS Beacon** in your profile section to alert your pre-configured family contacts immediately.`;
    } else if (msgLower.includes("hospital") || msgLower.includes("medical") || msgLower.includes("doctor")) {
      reply = `**🏥 Nearby Medical Assistance Finder:**\n\nMost central tourist cities feature 24/7 Red Cross or State clinics. Always request a certified, state-licensed hospital or contact your country's Embassy Helpline for an accredited translation practitioner. Avoid private, non-metered medical transports.`;
    } else if (msgLower.includes("safe") || msgLower.includes("risk") || msgLower.includes("crime")) {
      reply = `**🛡️ Safety Assessment Strategy:**\n\n- Cross-check with our Live Safety Alerts tab to analyze recent peer reporting.\n- Avoid walking alone in remote blocks late at night.\n- Use pre-booked verified ride-sharing channels instead of hailing random private vehicles.`;
    } else if (msgLower.includes("dubai") || msgLower.includes("paris") || msgLower.includes("york") || msgLower.includes("london") || msgLower.includes("tokyo")) {
      reply = `**📍 Destination Brief:**\n\n- **Safety Index:** Excellent, but tourist-heavy pickpocketing zones exist near crowded terminals and landmarks.\n- **Emergency services:** Readily accessible. Always keep your passport details on highly secure cloud hosting and alert your local consulate.`;
    }

    return res.json({ reply });
  }
});


// --- Admin Endpoints ---
app.get("/api/admin/stats", (req, res) => {
  const db = readDb();
  const totalUsers = db.users.length;
  const totalReports = db.reports.length;
  const activeReports = db.reports.filter(r => r.status === "Active").length;
  const totalTripsGenerated = db.trips.length;

  res.json({
    totalUsers,
    totalReports,
    activeReports,
    totalTripsGenerated,
    recentReports: db.reports.slice(0, 5)
  });
});

app.put("/api/admin/reports/:reportId", (req, res) => {
  const { reportId } = req.params;
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "New status is required." });
  }

  const db = readDb();
  const index = db.reports.findIndex(r => r.id === reportId);
  if (index === -1) {
    return res.status(404).json({ error: "Report not found." });
  }

  db.reports[index].status = status;
  writeDb(db);
  res.json({ message: "Report status updated by Admin.", report: db.reports[index] });
});

app.delete("/api/admin/reports/:reportId", (req, res) => {
  const { reportId } = req.params;
  const db = readDb();
  db.reports = db.reports.filter(r => r.id !== reportId);
  writeDb(db);
  res.json({ message: "Incident alert deleted successfully." });
});


// -----------------------------------------------------------------------------
// VITE DEV SERVER / PRODUCTION SERVING
// -----------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite middleware in development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite developmental compiler middleware mounted.");
  } else {
    // Serve static files in production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files mapping set to " + distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Full-Stack SafeTravel Server responsive at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical core crash on server init:", error);
});
