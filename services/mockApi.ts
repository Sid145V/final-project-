// src/services/mockApi.ts
import {
  UserRole,
  User,
  Patient,
  Doctor,
  Shop,
  Admin,
  ContactMessage,
  Medicine,
  Appointment,
  Order,
  Address,
  Slot,
} from "../types";

/**
 * mockApi.ts
 * Complete, robust mock API used by the app.
 *
 * NOTE: This is intended for local dev only.
 */

// Local DB key
const DB_KEY = "ai-medical-assistant-db";

/* ----------------------------
   Exported Helper Types
   ---------------------------- */

export type Credentials = {
  identifier: string; // email | phone | username
  password?: string;
};

/* ----------------------------
   Extended Types (local to this mock file)
   ---------------------------- */

export interface EnhancedAppointment extends Appointment {
  appointmentType?: "online" | "offline";
  symptoms?: string;
  notes?: string;
  doctorNotes?: string;
  rejectionReason?: string;
}

export interface DoctorReview {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface DoctorAward {
  title: string;
  year: number;
}

export interface DoctorEducation {
  degree: string;
  institution: string;
  year: number;
}

export interface EnhancedDoctor extends Doctor {
  bio?: string;
  consultationFee?: number;
  languages?: string[];
  awards?: DoctorAward[];
  education?: DoctorEducation[];
  certifications?: string[];
  availabilityStatus?: "online" | "offline" | "busy";
  responseTime?: string;
  patientReviews?: DoctorReview[];
  chatEnabled?: boolean;
  videoConsultation?: boolean;
  offlineConsultation?: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  message: string;
  type: "text" | "image" | "file" | "prescription";
  attachments?: any[];
  timestamp: string;
  read: boolean;
  delivered: boolean;
}

/* ----------------------------
   In-memory arrays for shops and medicines (for easier access)
   ---------------------------- */

// Global access arrays (for the sync functions)
declare global {
  interface Window {
    mockShops: any[];
    mockMedicines: any[];
  }
}

// Initialize if they don't exist
if (typeof window !== "undefined") {
  if (!window.mockShops) window.mockShops = [];
  if (!window.mockMedicines) window.mockMedicines = [];
}

/* ----------------------------
   Seed data (doctors, shops, medicines)
   ---------------------------- */

/**
 * For brevity this includes doc-seed-1 .. doc-seed-10 explicitly from your snippet,
 * and placeholder generation for up to doc-seed-50. Replace or expand as you like.
 */
const originalFullDoctorList: Doctor[] = [
  {
    id: "doc-seed-1",
    role: UserRole.DOCTOR,
    name: "Dr. Arjun R Gowda",
    email: "dr.arjun.kolar@example.com",
    password: "2004",
    phone: "9876543210",
    location: "Kolar",
    qualification: "MBBS, MD (General Medicine)",
    specialization: "General Physician",
    experience: 10,
    license: "ARJU2012",
    image: "https://wallpapercave.com/wp/wp2968524.jpg",
  },
  {
    id: "doc-seed-2",
    role: UserRole.DOCTOR,
    name: "Dr. Sneha N Raj",
    email: "dr.sneha.malur@example.com",
    phone: "9876543211",
    location: "Malur",
    qualification: "MBBS, MS (Gynecology)",
    specialization: "Gynecologist",
    experience: 7,
    license: "SNEH2014",
    image: "https://picsum.photos/seed/sneha/200",
  },
  {
    id: "doc-seed-3",
    role: UserRole.DOCTOR,
    name: "Dr. Manoj B Patil",
    email: "dr.manoj.bangarpet@example.com",
    phone: "9876543212",
    location: "Bangarpet",
    qualification: "MBBS, MS (Orthopedics)",
    specialization: "Orthopedic Surgeon",
    experience: 12,
    license: "MANO2010",
    image: "https://picsum.photos/seed/manoj/200",
  },
  {
    id: "doc-seed-4",
    role: UserRole.DOCTOR,
    name: "Dr. Kavya R Shankar",
    email: "dr.kavya.srinivaspura@example.com",
    phone: "9876543213",
    location: "Srinivaspura",
    qualification: "MBBS, MD (Pediatrics)",
    specialization: "Pediatrician",
    experience: 8,
    license: "KAVY2015",
    image: "https://picsum.photos/seed/kavya/200",
  },
  {
    id: "doc-seed-5",
    role: UserRole.DOCTOR,
    name: "Dr. Rakesh M Kumar",
    email: "dr.rakesh.kolar@example.com",
    phone: "9876543214",
    location: "Kolar",
    qualification: "MBBS, MS (ENT)",
    specialization: "ENT Specialist",
    experience: 9,
    license: "RAKE2013",
    image: "https://picsum.photos/seed/rakesh/200",
  },
  {
    id: "doc-seed-6",
    role: UserRole.DOCTOR,
    name: "Dr. Priya S Nair",
    email: "dr.priya.kgf@example.com",
    phone: "9876543215",
    location: "KGF",
    qualification: "MBBS, MD (Dermatology)",
    specialization: "Dermatologist",
    experience: 6,
    license: "PRIY2017",
    image: "https://picsum.photos/seed/priya/200",
  },
  {
    id: "doc-seed-7",
    role: UserRole.DOCTOR,
    name: "Dr. Raghavendra P Hegde",
    email: "dr.raghavendra.mulbagilu@example.com",
    phone: "9876543216",
    location: "Mulbagilu",
    qualification: "MBBS, MS (General Surgery)",
    specialization: "General Surgeon",
    experience: 14,
    license: "RAGH2009",
    image: "https://picsum.photos/seed/raghavendra/200",
  },
  {
    id: "doc-seed-8",
    role: UserRole.DOCTOR,
    name: "Dr. Harini V Reddy",
    email: "dr.harini.kolar@example.com",
    phone: "9876543217",
    location: "Kolar",
    qualification: "MBBS, MS (Ophthalmology)",
    specialization: "Eye Specialist",
    experience: 9,
    license: "HARI2013",
    image: "https://picsum.photos/seed/harini/200",
  },
  {
    id: "doc-seed-9",
    role: UserRole.DOCTOR,
    name: "Dr. Naveen S R",
    email: "dr.naveen.malur@example.com",
    phone: "9876543218",
    location: "Malur",
    qualification: "MBBS, MD (Psychiatry)",
    specialization: "Psychiatrist",
    experience: 10,
    license: "NAVE2012",
    image: "https://picsum.photos/seed/naveen/200",
  },
  {
    id: "doc-seed-10",
    role: UserRole.DOCTOR,
    name: "Dr. Divya K Shetty",
    email: "dr.divya.bangarpet@example.com",
    phone: "9876543219",
    location: "Bangarpet",
    qualification: "MBBS, MD (Radiology)",
    specialization: "Radiologist",
    experience: 8,
    license: "DIVY2015",
    image: "https://picsum.photos/seed/divya/200",
  },
];

// build to 50 if needed by duplicating with new ids (for dev convenience)
for (let i = 11; i <= 50; i++) {
  originalFullDoctorList.push({
    id: `doc-seed-${i}`,
    role: UserRole.DOCTOR,
    name: `Dr. Seed ${i}`,
    email: `dr.seed${i}@example.com`,
    phone: `9000000${100 + i}`,
    location: ["Kolar", "Malur", "Bangarpet", "KGF"][i % 4],
    qualification: "MBBS",
    specialization: [
      "General Physician",
      "Dermatologist",
      "Cardiologist",
      "Pediatrician",
    ][i % 4],
    experience: 5 + (i % 12),
    license: `SEED${i}`,
    image: `https://picsum.photos/seed/doctor${i}/200`,
  } as Doctor);
}

/* ----------------------------
   Build default enhanced doctors
   ---------------------------- */

const defaultDoctors: EnhancedDoctor[] = originalFullDoctorList.map(
  (doc, index) => ({
    ...doc,
    bio: `Dr. ${doc.name.split(" ")[1] || doc.name} is an experienced ${
      doc.specialization
    } with ${doc.experience} years of practice.`,
    consultationFee: 500 + index * 10,
    languages: ["English", "Hindi", "Kannada"],
    awards: [{ title: "Best Resident Award", year: 2012 + (index % 5) }],
    education: [
      {
        degree: doc.qualification,
        institution: "Local Medical College",
        year: 2000 + (index % 10),
      },
    ],
    certifications: ["Advanced Life Support"],
    availabilityStatus:
      index % 3 === 0 ? "online" : index % 3 === 1 ? "offline" : "busy",
    responseTime:
      index % 2 === 0
        ? "Usually responds in 1 hour"
        : "Usually responds in 3 hours",
    patientReviews: [
      {
        id: `rev-1-${index}`,
        patientName: "A. Sharma",
        rating: 5,
        comment: "Excellent",
        date: "2024-11-01",
      },
    ],
    chatEnabled: true,
    videoConsultation: index % 2 === 0,
    offlineConsultation: index % 3 !== 0,
  })
);

const defaultDoctorPasswords = defaultDoctors.reduce((acc, d) => {
  acc[d.id] = "Doctor@123";
  return acc;
}, {} as Record<string, string>);

/* ----------------------------
   Default shops & medicines (minimal)
   ---------------------------- */

const defaultShops: Shop[] = [
  {
    id: "shop-1",
    role: UserRole.SHOP,
    shopName: "Kolar Medicals",
    email: "kolar@meds.example",
    phone: "9000000001",
    location: "Kolar",
  } as any,
  {
    id: "shop-2",
    role: UserRole.SHOP,
    shopName: "Malur Pharmacy",
    email: "malur@pharma.example",
    phone: "9000000002",
    location: "Malur",
  } as any,
];

const defaultShopPasswords: Record<string, string> = {
  "shop-1": "Shop@123",
  "shop-2": "Shop@123",
};

const commonMedicines: Medicine[] = [
  {
    id: "med-1",
    name: "Paracetamol 500mg",
    price: 20,
    minOrderQuantity: 1,
    image: "https://picsum.photos/seed/med1/200",
    shopId: "shop-1",
    shopName: "Kolar Medicals",
  } as any,
  {
    id: "med-2",
    name: "Cough Syrup 100ml",
    price: 85,
    minOrderQuantity: 1,
    image: "https://picsum.photos/seed/med2/200",
    shopId: "shop-2",
    shopName: "Malur Pharmacy",
  } as any,
];

const generateMedicinesForAllShops = (): Medicine[] => {
  const meds = [...commonMedicines];
  defaultShops.forEach((s) => {
    for (let i = 1; i <= 6; i++) {
      meds.push({
        id: `med-${s.id}-${i}`,
        name: `${(s as any).shopName} Medicine ${i}`,
        price: 50 + i * 10,
        minOrderQuantity: 1,
        image: `https://picsum.photos/seed/${s.id}-${i}/200`,
        shopId: s.id,
        shopName: (s as any).shopName,
      } as any);
    }
  });
  return meds;
};
const defaultMedicines = generateMedicinesForAllShops();

/* ----------------------------
   Chat & other defaults
   ---------------------------- */

interface Conversation {
  id: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isActive: boolean;
}

const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    patientId: "patient-1",
    doctorId: defaultDoctors[0]?.id || "doc-seed-1",
    patientName: "John Doe",
    doctorName: defaultDoctors[0]?.name || "Dr. Example",
    lastMessage: "Is this consultation fee correct?",
    lastMessageTime: new Date().toISOString(),
    unreadCount: 1,
    isActive: true,
  },
];

const defaultChatMessages: any[] = [];

/* ----------------------------
   Demo seed users and a pending enhanced appointment (for demo login & flows)
   ---------------------------- */

const demoUsers = [
  // Demo Doctor
  {
    id: "doctor-1",
    role: UserRole.DOCTOR,
    email: "alice.doctor@example.com",
    phone: "9999000011",
    name: "Dr. Alice Reddy",
    qualification: "MBBS, MD",
    specialization: "General Physician",
    experience: 8,
    license: "LIC-DR-1001",
    location: "Kolar, Karnataka",
    image: "https://picsum.photos/seed/doc1/200",
    // enhanced optional fields
    bio: "Friendly Family Physician with 8 years of clinical experience.",
    consultationFee: 300,
    availabilityStatus: "online",
    chatEnabled: true,
    videoConsultation: true,
    offlineConsultation: true,
    patientReviews: [],
  },
  // Demo Patient
  {
    id: "patient-1",
    role: UserRole.PATIENT,
    email: "john.patient@example.com",
    phone: "9999000022",
    firstName: "John",
    lastName: "Doe",
    age: 30,
    gender: "male",
    location: "Kolar",
    address: {
      fullName: "John Doe",
      building: "12/A",
      street: "MG Road",
      city: "Kolar",
      pincode: "563101",
    },
  },
  // Demo Shop
  {
    id: "shop-1",
    role: UserRole.SHOP,
    email: "pharmacy.demo@example.com",
    phone: "9999000033",
    shopName: "Demo Pharmacy",
    ownerName: "Mr. Pharmacy",
    license: "PH-12345",
    yearsActive: 5,
    location: "Kolar",
    address: {
      fullName: "Demo Pharmacy",
      building: "5/B",
      street: "Market Road",
      city: "Kolar",
      pincode: "563101",
    },
  },
  // Demo Admin (optional)
  {
    id: "admin-1",
    role: UserRole.ADMIN,
    email: "admin@example.com",
    phone: "9999000044",
    username: "admin",
  },
];

// Demo passwords mapping (must match login logic that checks db.passwords[user.id])
const demoPasswords = {
  "doctor-1": "password", // doctor (email alice.doctor@example.com)
  "patient-1": "password", // patient (email john.patient@example.com)
  "shop-1": "password", // shop account
  "admin-1": "admin", // admin account
};

// Demo enhanced appointment (patient → doctor) — status 'pending' so doctor can accept/reject
const demoEnhancedAppointments = [
  {
    id: "appt-demo-1",
    patientId: "patient-1",
    doctorId: "doctor-1",
    patientName: "John Doe",
    patientEmail: "john.patient@example.com",
    doctorName: "Dr. Alice Reddy",
    doctorSpecialization: "General Physician",
    date: new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0], // tomorrow date (YYYY-MM-DD)
    time: "11:00 AM",
    appointmentType: "offline",
    status: "pending",
    createdAt: new Date().toISOString(),
    patientAddress: "12/A, MG Road, Kolar",
  },
];

/* ----------------------------
   Default DB object
   ---------------------------- */

const defaultDB: any = {
  users: [
    {
      id: "admin-1",
      role: UserRole.ADMIN,
      username: "admin",
      email: "admin@test.com",
      phone: "0000000000",
    } as Admin,
    {
      id: "patient-1",
      role: UserRole.PATIENT,
      firstName: "John",
      lastName: "Doe",
      age: 35,
      gender: "male",
      location: "Kolar",
      email: "john@test.com",
      phone: "1234567890",
      address: undefined,
    } as Patient,
    ...defaultDoctors,
    ...defaultShops,
  ],
  passwords: {
    "admin-1": "admin",
    "patient-1": "password",
    ...defaultDoctorPasswords,
    ...defaultShopPasswords,
  } as Record<string, string>,
  medicines: defaultMedicines,
  appointments: [] as EnhancedAppointment[],
  orders: [] as Order[],
  messages: [] as ContactMessage[],
  conversations: mockConversations,
  chatMessages: defaultChatMessages,
  enhancedAppointments: [] as EnhancedAppointment[],
  messagesFlat: [] as ChatMessage[],
};

/* ----------------------------
   Append demo seeds to defaultDB
   ---------------------------- */

// Merge demo users
demoUsers.forEach((u: any) => {
  if (!defaultDB.users.find((x: any) => x.id === u.id)) {
    defaultDB.users.push(u);
  }
});

// Merge demo passwords
Object.keys(demoPasswords).forEach((k) => {
  if (!defaultDB.passwords[k]) {
    defaultDB.passwords[k] = demoPasswords[k];
  }
});

// Merge demo enhanced appointments
demoEnhancedAppointments.forEach((a: any) => {
  if (!defaultDB.enhancedAppointments.find((x: any) => x.id === a.id)) {
    defaultDB.enhancedAppointments.push(a);
  }
});

// Add a simple medicine for shop->patient browsing
if (!defaultDB.medicines.find((m: any) => m.id === "med-demo-1")) {
  defaultDB.medicines.push({
    id: "med-demo-1",
    shopId: "shop-1",
    shopName: "Demo Pharmacy",
    name: "Paracetamol 500mg",
    price: 40,
    minOrderQuantity: 1,
    image: "https://picsum.photos/seed/med1/200",
    dateAdded: new Date().toISOString(),
  });
}

/* ----------------------------
   Backfill medicine.shopName on module load (safe, idempotent)
   ---------------------------- */

(function syncMedicineShopNamesOnStartup() {
  try {
    const db = getDB();
    const shops = db.users.filter((u: any) => u.role === UserRole.SHOP);
    const meds = db.medicines || [];

    if (!Array.isArray(shops) || !Array.isArray(meds)) return;

    meds.forEach((m: any) => {
      if (!m.shopName || m.shopName === "Unknown Shop") {
        const s = shops.find((sh: any) => sh.id === m.shopId);
        if (s) {
          m.shopName =
            s.shopName ||
            s.shopName?.toString() ||
            m.shopName ||
            "Unknown Shop";
        }
      }
    });

    saveDB(db);
  } catch (err) {
    console.warn("Failed to sync medicine shop names on startup", err);
  }
})();

/* ----------------------------
   Helper: Create shop object when a shop registers
   ---------------------------- */

function createShopFromUser(user: any) {
  if (!user || user.role !== UserRole.SHOP) return null;

  const shopObj = {
    id: user.id || `shop_${Date.now()}`,
    ownerId: user.id,
    shopName: user.shopName || user.username || `Shop-${Date.now()}`,
    ownerName: user.ownerName || user.username || user.email || "Owner",
    license: user.license || "",
    yearsActive: user.yearsActive || 0,
    location: user.location || "",
    address: user.address || {},
    createdAt: new Date().toISOString(),
    // Include all fields from user for compatibility
    ...user,
  };

  // Also add to window.mockShops for global access
  if (typeof window !== "undefined") {
    if (!Array.isArray(window.mockShops)) {
      window.mockShops = [];
    }
    window.mockShops.push(shopObj);
  }

  return shopObj;
}

/* ----------------------------
   Persistence helpers
   ---------------------------- */

const saveDB = (db: any) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.error("Failed to persist DB to localStorage:", err);
  }
};

const getDB = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      saveDB(defaultDB);
      return JSON.parse(JSON.stringify(defaultDB));
    }

    const parsed = JSON.parse(raw);

    // Ensure base containers exist
    parsed.users = parsed.users || [];
    parsed.passwords = parsed.passwords || {};
    parsed.medicines = parsed.medicines || [];
    parsed.appointments = parsed.appointments || [];
    parsed.orders = parsed.orders || [];
    parsed.messages = parsed.messages || [];
    parsed.conversations = parsed.conversations || mockConversations;
    parsed.chatMessages = parsed.chatMessages || [];
    parsed.enhancedAppointments = parsed.enhancedAppointments || [];
    parsed.messagesFlat = parsed.messagesFlat || [];

    // Doctor merging fix
    const seededDoctorIds = new Set(defaultDoctors.map((d) => d.id));

    const storedAdmins = parsed.users.filter(
      (u: any) => u.role === UserRole.ADMIN
    );
    const storedPatients = parsed.users.filter(
      (u: any) => u.role === UserRole.PATIENT
    );
    const storedShops = parsed.users.filter(
      (u: any) => u.role === UserRole.SHOP
    );

    const storedDoctors = parsed.users.filter(
      (u: any) => u.role === UserRole.DOCTOR
    );

    // 1. Merge seeded doctors
    const mergedSeededDoctors = storedDoctors
      .filter((d: any) => seededDoctorIds.has(d.id))
      .map((storedDoc: any) => {
        const defaultOne = defaultDoctors.find((dd) => dd.id === storedDoc.id);
        return defaultOne ? { ...defaultOne, ...storedDoc } : storedDoc;
      });

    // 2. Preserve newly signed-up doctors
    const runtimeCreatedDoctors = storedDoctors.filter(
      (d: any) => !seededDoctorIds.has(d.id)
    );

    // 3. Add missing seeded doctors
    const existingMergedIds = new Set(mergedSeededDoctors.map((d) => d.id));
    const missingSeededDefaults = defaultDoctors.filter(
      (d) => !existingMergedIds.has(d.id)
    );

    parsed.users = [
      ...storedAdmins,
      ...storedPatients,
      ...storedShops,
      ...mergedSeededDoctors,
      ...runtimeCreatedDoctors, // <-- THIS FIXES SIGNUP ISSUE
      ...missingSeededDefaults,
    ];

    // Ensure medicines exist
    if (parsed.medicines.length === 0) {
      parsed.medicines = defaultMedicines;
    }

    // Merge passwords
    parsed.passwords = {
      ...(defaultDB.passwords || {}),
      ...(parsed.passwords || {}),
    };

    saveDB(parsed);
    return JSON.parse(JSON.stringify(parsed));
  } catch (e) {
    console.error("Failed to load DB, resetting:", e);
    saveDB(defaultDB);
    return JSON.parse(JSON.stringify(defaultDB));
  }
};

if (!localStorage.getItem(DB_KEY)) {
  saveDB(defaultDB);
}

/* ----------------------------
   Utilities
   ---------------------------- */

const simulateDelay = (ms = 400) => new Promise((res) => setTimeout(res, ms));

const findUser = (db: any, identifier: string): User | undefined => {
  return db.users.find((u: User) => {
    if ((u as any).username && (u as any).username === identifier) return true;
    return u.email === identifier || u.phone === identifier;
  });
};

const formatAddress = (address?: Address) => {
  if (!address) return "N/A";
  return `${address.fullName}, ${address.building}, ${address.street}, ${
    address.city
  }, ${address.pincode}${address.landmark ? ", " + address.landmark : ""}`;
};

/* ----------------------------
   Slot generation (15-minute intervals)
   ---------------------------- */

const generateSlots = (
  doctorId: string,
  date: string,
  bookedAppointments: EnhancedAppointment[],
  appointmentType: "online" | "offline"
): Slot[] => {
  const slots: Slot[] = [];
  const bookedTimes = new Set(
    (bookedAppointments || [])
      .filter(
        (app) =>
          app.doctorId === doctorId &&
          app.date === date &&
          (app.status === "booked" ||
            app.status === "accepted" ||
            app.status === "confirmed") &&
          app.appointmentType === appointmentType
      )
      .map((a) => a.time)
  );

  const startMorning = 9 * 60;
  const endMorning = 12 * 60;
  const startAfternoon = 14 * 60;
  const endAfternoon = 17 * 60;
  const interval = 15;

  const pushSlots = (startMin: number, endMin: number) => {
    for (let m = startMin; m < endMin; m += interval) {
      const h = Math.floor(m / 60);
      const mm = m % 60;
      const time = `${String(h).padStart(2, "0")}:${String(mm).padStart(
        2,
        "0"
      )}`;
      const status = bookedTimes.has(time) ? "booked" : "available";

      // skip past slots for today (15 min buffer)
      const today = new Date().toISOString().split("T")[0];
      if (date === today) {
        const slotDate = new Date(`${date}T${time}:00`);
        if (slotDate.getTime() < Date.now() - 15 * 60 * 1000) continue;
      }

      slots.push({ date, time, status, type: appointmentType } as Slot);
    }
  };

  if (appointmentType === "online") pushSlots(startMorning, endMorning);
  else pushSlots(startAfternoon, endAfternoon);

  return slots;
};

/* ----------------------------
   Safe, backward-compatible signup with shop creation
   ---------------------------- */

export const signup = async (role: UserRole, payload: any) => {
  await simulateDelay(250);
  const db = getDB();

  // Basic validation (email/phone must be unique)
  const exists = db.users.find(
    (u: any) =>
      (payload.email && u.email === payload.email) ||
      (payload.phone && u.phone === payload.phone)
  );
  if (exists) {
    throw new Error("User with this email or phone already exists");
  }

  // Create id
  const id = `${role}-${Date.now()}`;

  // Default common user object
  const baseUser: any = {
    id,
    role,
    email: payload.email || payload.identifier || "",
    phone: payload.phone || payload.phoneNumber || "",
  };

  // Role-specific data
  if (role === UserRole.PATIENT) {
    baseUser.firstName = payload.firstName || payload.first_name || "Patient";
    baseUser.lastName = payload.lastName || payload.last_name || "";
    baseUser.age = payload.age || 0;
    baseUser.gender = payload.gender || "unknown";
    baseUser.location = payload.location || "";
    baseUser.address = payload.address || undefined;
  } else if (role === UserRole.DOCTOR) {
    baseUser.name =
      payload.name ||
      `${payload.firstName || ""} ${payload.lastName || ""}`.trim() ||
      "Doctor";
    baseUser.qualification = payload.qualification || payload.qual || "";
    baseUser.specialization = payload.specialization || "";
    baseUser.experience = payload.experience || 0;
    baseUser.license = payload.license || "";
    baseUser.location = payload.location || "";
    baseUser.image = payload.image || undefined;
  } else if (role === UserRole.SHOP) {
    // <-- Important: ensure shopName and ownerName exist
    baseUser.shopName =
      payload.shopName ||
      payload.storeName ||
      payload.username ||
      payload.shop_name ||
      `Shop ${Date.now()}`;
    baseUser.ownerName =
      payload.ownerName ||
      `${payload.firstName || ""} ${payload.lastName || ""}`.trim() ||
      payload.owner ||
      "Owner";
    baseUser.license = payload.license || payload.shopLicense || "";
    baseUser.yearsActive = payload.yearsActive || 0;
    baseUser.location = payload.location || "";
    baseUser.address = payload.address || undefined;

    // Create shop object for the in-memory shops array
    createShopFromUser(baseUser);
  } else if (role === UserRole.ADMIN) {
    baseUser.username = payload.username || "admin";
  }

  // Insert user into DB + store password mapping
  db.users = db.users || [];
  db.users.push(baseUser);

  db.passwords = db.passwords || {};
  db.passwords[id] = payload.password || payload.pass || "password";

  saveDB(db);

  // Return created user object (without password)
  return baseUser;
};

/* ----------------------------
   Enhanced medicine creation with shopName lookup
   ---------------------------- */

const addMedicineWithShopName = async (
  medicineData: Partial<Medicine> & { shopId: string }
): Promise<Medicine> => {
  await simulateDelay();

  if (!medicineData.name || !medicineData.price || !medicineData.shopId)
    throw new Error("Missing medicine name, price, or shopId.");

  const db = getDB();

  // Try to find shop by shopId and set shopName if missing
  const shops = db.users.filter((u: any) => u.role === UserRole.SHOP);
  const shop = shops.find((s: any) => s.id === medicineData.shopId);

  const shopName =
    medicineData.shopName ||
    (shop ? shop.shopName || shop.shopName?.toString() : "Unknown Shop");

  const newMed: Medicine = {
    id:
      typeof crypto !== "undefined" && (crypto as any).randomUUID
        ? (crypto as any).randomUUID()
        : `med-${Date.now()}`,
    name: medicineData.name!,
    price: medicineData.price!,
    minOrderQuantity: medicineData.minOrderQuantity || 1,
    image: medicineData.image || "https://picsum.photos/seed/medicine/300",
    shopId: medicineData.shopId,
    shopName: shopName,
  } as Medicine;

  db.medicines.push(newMed);
  saveDB(db);

  // Also add to window.mockMedicines for global access
  if (typeof window !== "undefined") {
    if (!Array.isArray(window.mockMedicines)) {
      window.mockMedicines = [];
    }
    window.mockMedicines.push(newMed);
  }

  return newMed;
};

/* ----------------------------
   API Implementation (exported)
   ---------------------------- */

export const api = {
  /* Authentication */
  async login(credentials: Credentials, role: UserRole): Promise<User> {
    await simulateDelay();
    const db = getDB();
    const user = findUser(db, credentials.identifier);
    if (!user || user.role !== role) {
      throw new Error(
        "Account not found. Please sign up with the correct role."
      );
    }
    if (db.passwords[user.id] !== credentials.password) {
      throw new Error("Invalid password.");
    }
    // return stored user (enhanced doctors preserved in DB)
    return user;
  },

  async signup(userData: any, role: UserRole): Promise<User> {
    // Use the new signup function above
    return signup(role, userData);
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    await simulateDelay();
    const db = getDB();
    const idx = db.users.findIndex((u: User) => u.id === userId);
    if (idx === -1) throw new Error("User not found");
    const { id, role, ...safe } = updates as any;
    db.users[idx] = { ...db.users[idx], ...safe };
    saveDB(db);
    return db.users[idx];
  },

  /* Users */
  async getPatients(): Promise<Patient[]> {
    await simulateDelay();
    const db = getDB();
    return db.users.filter(
      (u: User) => u.role === UserRole.PATIENT
    ) as Patient[];
  },

  async getDoctorById(doctorId: string): Promise<EnhancedDoctor> {
    await simulateDelay();
    const db = getDB();
    const doc = db.users.find(
      (u: User) => u.id === doctorId && u.role === UserRole.DOCTOR
    );
    if (!doc) throw new Error("Doctor not found");
    return doc as EnhancedDoctor;
  },

  async getDoctors(): Promise<EnhancedDoctor[]> {
    await simulateDelay();
    const db = getDB();
    const docs = db.users.filter(
      (u: User) => u.role === UserRole.DOCTOR
    ) as EnhancedDoctor[];
    const unique: EnhancedDoctor[] = [];
    const ids = new Set<string>();
    for (const d of docs) {
      if (!ids.has(d.id)) {
        ids.add(d.id);
        unique.push(d);
      }
    }
    return unique;
  },

  /* Shops & Medicines */
  async getShops(): Promise<Shop[]> {
    await simulateDelay();
    const db = getDB();
    return db.users.filter((u: User) => u.role === UserRole.SHOP) as Shop[];
  },

  async getMedicines(): Promise<Medicine[]> {
    await simulateDelay();
    const db = getDB();
    return db.medicines || [];
  },

  async getMedicinesByShop(shopId: string): Promise<Medicine[]> {
    await simulateDelay();
    if (!shopId) return [];
    const db = getDB();
    return (db.medicines || []).filter(
      (m: Medicine) => (m as any).shopId === shopId
    );
  },

  async addMedicine(
    medicineData: Partial<Medicine> & { shopId: string }
  ): Promise<Medicine> {
    // Use the enhanced medicine creation function
    return addMedicineWithShopName(medicineData);
  },

  /* Contact messages */
  async getContactMessages(): Promise<ContactMessage[]> {
    await simulateDelay();
    const db = getDB();
    return db.messages || [];
  },

  async submitContactForm(msg: ContactMessage): Promise<ContactMessage> {
    await simulateDelay();
    const db = getDB();
    const newMsg = {
      ...msg,
      id:
        typeof crypto !== "undefined" && (crypto as any).randomUUID
          ? (crypto as any).randomUUID()
          : `msg-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    db.messages.push(newMsg);
    saveDB(db);
    return newMsg;
  },

  /* Appointments */
  async bookAppointment(appData: {
    patientId: string;
    doctorId: string;
    date: string;
    time: string;
    patientName: string;
    patientEmail?: string;
    appointmentType: "online" | "offline";
    symptoms?: string;
  }): Promise<EnhancedAppointment> {
    await simulateDelay();
    const db = getDB();

    if (
      !appData.patientId ||
      !appData.doctorId ||
      !appData.date ||
      !appData.time ||
      !appData.appointmentType
    ) {
      throw new Error("Missing fields to book appointment.");
    }

    const patient = db.users.find(
      (u: User) => u.id === appData.patientId && u.role === UserRole.PATIENT
    ) as Patient;
    const doctor = db.users.find(
      (u: User) => u.id === appData.doctorId && u.role === UserRole.DOCTOR
    ) as Doctor;
    if (!patient || !doctor) throw new Error("Patient or Doctor not found");

    const isBooked = (db.appointments || []).some(
      (a: EnhancedAppointment) =>
        a.doctorId === appData.doctorId &&
        a.date === appData.date &&
        a.time === appData.time &&
        a.appointmentType === appData.appointmentType &&
        (a.status === "booked" ||
          a.status === "accepted" ||
          a.status === "confirmed")
    );
    if (isBooked) throw new Error("Selected slot already booked.");

    const minute = parseInt(appData.time.split(":")[1] || "0", 10);
    if (minute % 15 !== 0)
      throw new Error("Slots must be in 15-minute intervals.");

    const newAppointment: EnhancedAppointment = {
      id:
        typeof crypto !== "undefined" && (crypto as any).randomUUID
          ? (crypto as any).randomUUID()
          : `app-${Date.now()}`,
      patientId: appData.patientId,
      patientName: appData.patientName,
      patientEmail: appData.patientEmail || patient?.email,
      doctorId: appData.doctorId,
      doctorName: doctor.name,
      doctorSpecialization: doctor.specialization || doctor.qualification,
      date: appData.date,
      time: appData.time,
      status: "pending",
      createdAt: new Date().toISOString(),
      appointmentType: appData.appointmentType,
      symptoms: appData.symptoms || "",
      clinicAddress:
        appData.appointmentType === "offline"
          ? (doctor as any).location
          : undefined,
      meetingLink:
        appData.appointmentType === "online"
          ? `https://videocall.mock/room/${
              typeof crypto !== "undefined" && (crypto as any).randomUUID
                ? (crypto as any).randomUUID()
                : Date.now()
            }`
          : undefined,
    } as EnhancedAppointment;

    db.appointments = db.appointments || [];
    db.appointments.push(newAppointment);
    saveDB(db);
    return newAppointment;
  },

  async cancelAppointment(appointmentId: string): Promise<EnhancedAppointment> {
    await simulateDelay();
    const db = getDB();
    const app = (db.appointments || []).find(
      (a: EnhancedAppointment) => a.id === appointmentId
    );
    if (!app) throw new Error("Appointment not found");
    if (app.status !== "pending" && app.status !== "accepted")
      throw new Error("Cannot cancel this appointment");
    app.status = "cancelled";
    saveDB(db);
    return app;
  },

  async updateAppointmentStatus(
    appointmentId: string,
    status: EnhancedAppointment["status"],
    rejectionReason?: string
  ) {
    await simulateDelay();
    const db = getDB();
    const app = (db.appointments || []).find(
      (a: EnhancedAppointment) => a.id === appointmentId
    );
    if (!app) throw new Error("Appointment not found");
    app.status = status;
    if (rejectionReason) app.rejectionReason = rejectionReason;
    saveDB(db);
    return app;
  },

  async acceptAppointment(appointmentId: string) {
    return this.updateAppointmentStatus(appointmentId, "accepted");
  },

  async rejectAppointment(appointmentId: string, reason: string) {
    return this.updateAppointmentStatus(appointmentId, "rejected", reason);
  },

  async getAppointmentsForPatient(
    patientId: string
  ): Promise<EnhancedAppointment[]> {
    await simulateDelay();
    const db = getDB();
    return (db.appointments || []).filter(
      (a: EnhancedAppointment) => a.patientId === patientId
    );
  },

  async getAppointmentsForDoctor(
    doctorId: string
  ): Promise<EnhancedAppointment[]> {
    await simulateDelay();
    const db = getDB();
    return (db.appointments || []).filter(
      (a: EnhancedAppointment) => a.doctorId === doctorId
    );
  },

  async getDoctorSlots(
    doctorId: string,
    date: string,
    appointmentType: "online" | "offline"
  ): Promise<Slot[]> {
    await simulateDelay();
    if (!doctorId || !date || !appointmentType) {
      throw new Error("Missing parameters for slot retrieval.");
    }
    const db = getDB();
    const doc = db.users.find(
      (u: User) => u.id === doctorId && u.role === UserRole.DOCTOR
    );
    if (!doc) throw new Error("Doctor not found");
    return generateSlots(
      doctorId,
      date,
      db.appointments || [],
      appointmentType
    );
  },

  async getAllAppointments(): Promise<EnhancedAppointment[]> {
    await simulateDelay();
    const db = getDB();
    return (db.appointments || []).map((a: EnhancedAppointment) => ({
      ...a,
      patientEmail:
        a.patientEmail ||
        db.users.find((u: User) => u.id === a.patientId)?.email ||
        "N/A",
      doctorSpecialization:
        a.doctorSpecialization ||
        db.users.find((u: User) => u.id === a.doctorId)?.specialization ||
        "N/A",
      createdAt: a.createdAt || new Date().toISOString(),
    }));
  },

  /* Orders */
  async placeOrder(
    orderData: any
  ): Promise<{ order: Order; updatedPatient: Patient | null }> {
    await simulateDelay();
    const db = getDB();
    const medicine = (db.medicines || []).find(
      (m: Medicine) => m.id === orderData.medicineId
    );
    if (!medicine) throw new Error("Medicine not found");
    const patientIndex = (db.users || []).findIndex(
      (u: User) => u.id === orderData.patientId
    );
    if (patientIndex === -1) throw new Error("Patient not found");
    const patient = db.users[patientIndex] as Patient;
    if (orderData.addressObject) {
      patient.address = orderData.addressObject;
      db.users[patientIndex] = patient;
    }
    const newOrder: Order = {
      id:
        typeof crypto !== "undefined" && (crypto as any).randomUUID
          ? (crypto as any).randomUUID()
          : `order-${Date.now()}`,
      patientId: orderData.patientId,
      patientName: `${patient.firstName || ""} ${
        patient.lastName || ""
      }`.trim(),
      shopId: orderData.shopId,
      shopName: (medicine as any).shopName || "Unknown Shop",
      medicineId: orderData.medicineId,
      medicineName: medicine.name,
      quantity: orderData.quantity,
      totalPrice: medicine.price * orderData.quantity,
      address: formatAddress(patient.address as Address),
      paymentMethod: orderData.paymentMethod,
      utr: orderData.utr,
      timestamp: new Date().toISOString(),
    } as Order;
    db.orders.push(newOrder);
    saveDB(db);
    return { order: newOrder, updatedPatient: patient };
  },

  async getOrdersForPatient(patientId: string): Promise<Order[]> {
    await simulateDelay();
    const db = getDB();
    return (db.orders || []).filter((o: Order) => o.patientId === patientId);
  },

  async getOrdersForShop(shopId: string): Promise<Order[]> {
    await simulateDelay();
    const db = getDB();
    return (db.orders || []).filter((o: Order) => o.shopId === shopId);
  },

  async getAllOrders(): Promise<Order[]> {
    await simulateDelay();
    const db = getDB();
    return db.orders || [];
  },

  /* Patient history */
  async getPatientHistory(patientId: string): Promise<any[]> {
    await simulateDelay();
    const db = getDB();
    return (db.appointments || [])
      .filter((a: EnhancedAppointment) => a.patientId === patientId)
      .map((a: EnhancedAppointment) => ({
        id: a.id,
        date: a.date,
        time: a.time,
        doctorName: a.doctorName,
        summary: `Appointment (${a.appointmentType || "N/A"}) on ${
          a.date
        } - Status: ${a.status}`,
      }));
  },

  /* Chat / Conversations */
  async getConversationsForUser(userId: string): Promise<Conversation[]> {
    await simulateDelay();
    const db = getDB();
    return (db.conversations || []).filter(
      (conv: Conversation) =>
        conv.doctorId === userId || conv.patientId === userId
    );
  },

  /* Dev utilities */
  async resetDatabase(): Promise<void> {
    await simulateDelay(200);
    saveDB(defaultDB);
    // Reset global arrays too
    if (typeof window !== "undefined") {
      window.mockShops = [];
      window.mockMedicines = [];
    }
  },

  async exportDatabase(): Promise<any> {
    await simulateDelay(100);
    return getDB();
  },
};

export default api;

// ----------------- Additive helpers & endpoints (Do not remove existing code) -----------------

const generateId = (prefix = "") =>
  `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// ----- Doctor details & reviews -----
export const getDoctorDetails = async (doctorId: string) => {
  await simulateDelay(200);
  const db = getDB();
  const doc = db.users.find(
    (u: any) => u.id === doctorId && u.role === UserRole.DOCTOR
  );
  if (!doc) throw new Error("Doctor not found");
  return doc;
};

export const updateDoctorProfile = async (
  doctorId: string,
  updates: Partial<EnhancedDoctor>
) => {
  await simulateDelay(300);
  const db = getDB();
  const idx = db.users.findIndex(
    (u: any) => u.id === doctorId && u.role === UserRole.DOCTOR
  );
  if (idx === -1) throw new Error("Doctor not found");
  db.users[idx] = { ...db.users[idx], ...updates };
  saveDB(db);
  return db.users[idx];
};

export const addDoctorReview = async (
  doctorId: string,
  review: {
    patientName: string;
    rating: number;
    comment: string;
    date?: string;
  }
) => {
  await simulateDelay(200);
  const db = getDB();
  const idx = db.users.findIndex(
    (u: any) => u.id === doctorId && u.role === UserRole.DOCTOR
  );
  if (idx === -1) throw new Error("Doctor not found");
  const reviewObj = {
    id: generateId("rev-"),
    patientName: review.patientName,
    rating: review.rating,
    comment: review.comment,
    date: review.date || new Date().toISOString(),
  };
  db.users[idx].patientReviews = db.users[idx].patientReviews || [];
  db.users[idx].patientReviews.unshift(reviewObj);
  saveDB(db);
  return reviewObj;
};

export const getDoctorReviews = async (
  doctorId: string,
  page = 1,
  perPage = 10
) => {
  await simulateDelay(150);
  const db = getDB();
  const doc = db.users.find(
    (u: any) => u.id === doctorId && u.role === UserRole.DOCTOR
  );
  if (!doc) return { reviews: [], total: 0 };
  const reviews = doc.patientReviews || [];
  const start = (page - 1) * perPage;
  return {
    reviews: reviews.slice(start, start + perPage),
    total: reviews.length,
  };
};

// ----- Conversations & messages -----
export const getConversationsForUser = async (userId: string) => {
  await simulateDelay(200);
  const db = getDB();
  return (db.conversations || []).filter(
    (c: Conversation) => c.patientId === userId || c.doctorId === userId
  );
};

export const getConversationById = async (conversationId: string) => {
  await simulateDelay(120);
  const db = getDB();
  const conv = db.conversations.find(
    (c: Conversation) => c.id === conversationId
  );
  if (!conv) throw new Error("Conversation not found");
  conv.messages = (db.messagesFlat || [])
    .filter((m: ChatMessage) => m.conversationId === conv.id)
    .sort((a: any, b: any) => a.timestamp.localeCompare(b.timestamp));
  return conv;
};

export const sendMessage = async (
  conversationId: string | null,
  payload: {
    senderId: string;
    receiverId: string;
    message: string;
    type?: ChatMessage["type"];
    attachments?: any[];
    patientId?: string;
    doctorId?: string;
  }
) => {
  await simulateDelay(100);
  const db = getDB();
  let conv = null;
  if (!conversationId) {
    if (!payload.patientId || !payload.doctorId)
      throw new Error("Missing participants to create conversation");
    conv = {
      id: generateId("conv-"),
      patientId: payload.patientId,
      doctorId: payload.doctorId,
      patientName: payload.patientId,
      doctorName: payload.doctorId,
      lastMessage: payload.message,
      lastMessageTime: new Date().toISOString(),
      unreadCount: 1,
      isActive: true,
    } as Conversation;
    db.conversations = db.conversations || [];
    db.conversations.unshift(conv);
  } else {
    conv = db.conversations.find((c: Conversation) => c.id === conversationId);
    if (!conv) throw new Error("Conversation not found");
    conv.lastMessage = payload.message;
    conv.lastMessageTime = new Date().toISOString();
    conv.unreadCount = (conv.unreadCount || 0) + 1;
  }

  const msg: ChatMessage = {
    id: generateId("msg-"),
    conversationId: conv.id,
    senderId: payload.senderId,
    receiverId: payload.receiverId,
    message: payload.message,
    type: payload.type || "text",
    attachments: payload.attachments || [],
    timestamp: new Date().toISOString(),
    read: false,
    delivered: true,
  };

  db.messagesFlat = db.messagesFlat || [];
  db.messagesFlat.push(msg);
  saveDB(db);
  return { conversation: conv, message: msg };
};

export const markMessageRead = async (
  conversationId: string,
  userId: string
) => {
  await simulateDelay(80);
  const db = getDB();
  db.messagesFlat = (db.messagesFlat || []).map((m: ChatMessage) => {
    if (m.conversationId === conversationId && m.receiverId === userId) {
      return { ...m, read: true };
    }
    return m;
  });
  const conv = db.conversations.find(
    (c: Conversation) => c.id === conversationId
  );
  if (conv) conv.unreadCount = 0;
  saveDB(db);
  return true;
};

// ----- Enhanced appointment requests -----
export const requestAppointment = async (
  details: Partial<EnhancedAppointment> & {
    patientId: string;
    doctorId: string;
    date: string;
    time: string;
    appointmentType?: "online" | "offline";
  }
) => {
  await simulateDelay(200);
  const db = getDB();
  const newAppt: EnhancedAppointment = {
    ...details,
    id: generateId("appt-"),
    patientId: details.patientId,
    doctorId: details.doctorId,
    date: details.date,
    time: details.time,
    appointmentType: details.appointmentType || "offline",
    status: "pending",
    createdAt: new Date().toISOString(),
  } as EnhancedAppointment;
  db.enhancedAppointments = db.enhancedAppointments || [];
  db.enhancedAppointments.push(newAppt);
  saveDB(db);
  return newAppt;
};

export const getPendingAppointmentsForDoctor = async (doctorId: string) => {
  await simulateDelay(150);
  const db = getDB();
  return (db.enhancedAppointments || []).filter(
    (a: EnhancedAppointment) =>
      a.doctorId === doctorId && a.status === "pending"
  );
};

export const updateAppointmentStatus = async (
  appointmentId: string,
  updates: Partial<EnhancedAppointment>
) => {
  await simulateDelay(120);
  const db = getDB();
  const idx = (db.enhancedAppointments || []).findIndex(
    (a: EnhancedAppointment) => a.id === appointmentId
  );
  if (idx === -1) throw new Error("Appointment not found");
  db.enhancedAppointments[idx] = {
    ...db.enhancedAppointments[idx],
    ...updates,
  };
  saveDB(db);
  return db.enhancedAppointments[idx];
};

// ----- Helper function to resolve shop name from medicine -----
export const resolveShopName = (
  medicine: Medicine,
  shops: Shop[] = []
): string => {
  if (medicine.shopName && medicine.shopName !== "Unknown Shop") {
    return medicine.shopName;
  }

  const shop = shops.find((s) => s.id === (medicine as any).shopId);
  if (shop) {
    return (
      (shop as any).shopName || shop.shopName?.toString() || "Unknown Shop"
    );
  }

  return "Unknown Shop";
};
