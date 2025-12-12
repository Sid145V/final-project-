// --- src/types.ts (Comprehensive Definition) ---

/**
 * Core roles and credential shapes
 */
export enum UserRole {
  ADMIN = "admin",
  PATIENT = "patient",
  DOCTOR = "doctor",
  SHOP = "shop",
}

export interface Credentials {
  identifier: string; // email / phone / username
  password?: string;
}

/**
 * Address - used by Patient and Shop
 */
export interface Address {
  fullName: string;
  building: string;
  street: string;
  city: string;
  pincode: string;
  landmark?: string;
}

/* -------------------------------------------------------------------------- */
/*                                  CORE USERS                                 */
/* -------------------------------------------------------------------------- */

export interface User {
  id: string;
  role: UserRole;
  email: string;
  phone: string;
  // Common fields for all users (kept minimal to avoid breaking existing code)
}

export interface Admin extends User {
  username: string;
}

export interface Patient extends User {
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  location: string;
  address?: Address;
}

/**
 * Existing Doctor interface (kept as-is to preserve compatibility)
 */
export interface Doctor extends User {
  name: string;
  qualification: string;
  specialization: string;
  experience: number;
  license: string;
  location: string;
  image?: string;
}

/* -------------------------------------------------------------------------- */
/*                       PHASE 1: ENHANCED DOCTOR STRUCTURE                    */
/* -------------------------------------------------------------------------- */

/**
 * Small helper types for doctor structured lists
 */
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

/**
 * EnhancedDoctor extends the existing Doctor interface.
 * All new fields are optional to ensure backward compatibility.
 */
export interface EnhancedDoctor extends Doctor {
  bio?: string;
  consultationFee?: number;
  languages?: string[];
  awards?: DoctorAward[];
  education?: DoctorEducation[];
  certifications?: string[];
  availabilityStatus?: "online" | "offline" | "busy";
  responseTime?: string; // e.g., "Usually responds in 2 hours"
  patientReviews?: DoctorReview[];
  // Communication features
  chatEnabled?: boolean;
  videoConsultation?: boolean;
  offlineConsultation?: boolean;
}

/* -------------------------------------------------------------------------- */
/*                                    SHOP                                     */
/* -------------------------------------------------------------------------- */

export interface Shop extends User {
  shopName: string;
  ownerName: string;
  license: string;
  yearsActive: number;
  location: string;
  address: Address;
}

/* -------------------------------------------------------------------------- */
/*                                   DATA MODELS                               */
/* -------------------------------------------------------------------------- */

export interface ContactMessage {
  id: string;
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface Medicine {
  id: string;
  shopId: string;
  shopName: string;
  name: string;
  price: number;
  minOrderQuantity: number;
  image?: string;
  dateAdded: string;
}

/**
 * Existing Appointment interface kept (fields preserved).
 * Keep types unchanged to avoid breaking current usages.
 */
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  date: string;
  time: string;
  status:
    | "booked"
    | "accepted"
    | "rejected"
    | "completed"
    | "cancelled"
    | "pending"
    | "confirmed";
  createdAt: string;
  patientAddress?: string;
  doctorAddress?: string;
  type?: string;
}

/* -------------------------------------------------------------------------- */
/*                    PHASE 4: ENHANCED APPOINTMENT INTERFACE                  */
/* -------------------------------------------------------------------------- */

/**
 * EnhancedAppointment extends Appointment and is additive.
 * New fields are optional to preserve backward compatibility.
 */
export interface EnhancedAppointment extends Appointment {
  appointmentType?: "online" | "offline";
  symptoms?: string;
  notes?: string;
  doctorNotes?: string;
  rejectionReason?: string;
  clinicAddress?: string;
  meetingLink?: string;
  status?:
    | "pending"
    | "accepted"
    | "rejected"
    | "confirmed"
    | "completed"
    | "cancelled";
  reminderSent?: boolean;
  rescheduledFrom?: string;
}

/* -------------------------------------------------------------------------- */
/*                                 ORDERS / SLOTS                               */
/* -------------------------------------------------------------------------- */

export interface Order {
  id: string;
  patientId: string;
  patientName: string;
  shopId: string;
  shopName: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  totalPrice: number;
  address: string;
  paymentMethod: string;
  utr?: string;
  timestamp: string;
  status?: string; // optional tracking field
}

export interface Slot {
  date: string;
  time: string;
  status: "available" | "booked";
  type?: "online" | "offline";
}

export interface HistoryItem {
  id: string;
  date: string;
  time: string;
  doctorName: string;
  summary: string;
}

/* -------------------------------------------------------------------------- */
/*                           PHASE 3: CHAT / CONVERSATION                       */
/* -------------------------------------------------------------------------- */

/**
 * Chat message shape for storage in DB.
 * Fields like read/delivered are optional so older records remain valid.
 */
export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  message: string;
  type: "text" | "image" | "file" | "prescription";
  attachments?: Array<{
    id: string;
    url: string;
    type: string;
    name: string;
  }>;
  timestamp: string;
  read?: boolean;
  delivered?: boolean;
}

/**
 * Conversation meta record
 * Many fields optional to allow gradual enhancement and backward compatibility.
 */
export interface Conversation {
  id: string;
  patientId: string;
  doctorId: string;
  patientName?: string;
  doctorName?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  isActive?: boolean;
  messages?: ChatMessage[]; // optional to embed messages with conversation
}
