import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Doctor,
  Appointment,
  Slot,
  UserRole,
  Patient,
  EnhancedDoctor,
} from "../types";
import { api } from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom"; // Import useLocation
import { motion, AnimatePresence } from "framer-motion";
import EmptyState from "../components/EmptyState";
import { useToast } from "../context/ToastContext";

// Utility to generate date strings for the next 30 days
const getNext30Days = (): string[] => {
  const dates: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
};

// Icon component for visual aids
const Icon = ({
  path,
  className = "h-5 w-5",
}: {
  path: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

const DoctorCard: React.FC<{
  doctor: EnhancedDoctor; // Use EnhancedDoctor type
  onBook: (doctor: EnhancedDoctor) => void;
}> = ({ doctor, onBook }) => {
  const navigate = useNavigate();

  // Calculate Average Rating (Mock) - This works for both predefined and user-created data
  const averageRating = useMemo(() => {
    if (!doctor.patientReviews?.length) return 0;
    const total = doctor.patientReviews.reduce(
      (sum, review) => sum + review.rating,
      0
    );
    return parseFloat((total / doctor.patientReviews.length).toFixed(1));
  }, [doctor]);

  // CRITICAL FIX: Safely parse consultationFee to a number before displaying/formatting
  const fee = useMemo(() => {
    // Use parseFloat and check if the result is a valid number
    const numericFee = parseFloat(doctor.consultationFee as any);
    return isNaN(numericFee) ? "N/A" : `₹${numericFee.toFixed(0)}`;
  }, [doctor.consultationFee]);

  return (
    <motion.div
      // ENHANCEMENT: Professional look with strong shadows and clear alignment
      className="glass-card p-6 flex flex-col items-center text-center transition-all transform hover:-translate-y-2 shadow-2xl hover:shadow-primary/40 rounded-xl"
      whileHover={{ y: -5, boxShadow: "0 15px 30px rgba(15, 157, 146, 0.15)" }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative mb-4">
        <img
          src={doctor.image}
          alt={doctor.name}
          className="w-28 h-28 rounded-full object-cover border-4 border-primary/40 shadow-md"
        />
        {/* Availability Badge */}
        <span
          className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${
            doctor.availabilityStatus === "online"
              ? "bg-green-500"
              : doctor.availabilityStatus === "offline"
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
          title={`Status: ${doctor.availabilityStatus}`}
        ></span>
      </div>

      <h3 className="text-xl font-bold text-text-light dark:text-text-dark truncate max-w-full">
        {doctor.name}
      </h3>
      <p className="text-primary font-medium text-sm">
        {doctor.specialization || doctor.qualification}
      </p>

      {/* Quick Info & Alignment (Centered and Tidy) */}
      <div className="w-full space-y-1 mt-3">
        <div className="flex items-center justify-center text-sm text-text-muted-light dark:text-text-muted-dark">
          <Icon
            path="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            className="h-4 w-4 mr-1 text-accent"
          />
          {doctor.location}
        </div>
        <div className="flex justify-center space-x-3 text-xs text-text-muted-light dark:text-text-muted-dark">
          <p className="flex items-center">
            <Icon
              path="M11.049 2.298c.452-.916 1.62-.916 2.072 0l1.32 2.68a1.5 1.5 0 001.127.69l2.946.427c.996.145 1.396 1.455.67 2.148l-2.13 2.078a1.5 1.5 0 00-.434 1.332l.504 2.937c.17.99-.877 1.75-1.765 1.254l-2.634-1.385a1.5 1.5 0 00-1.39 0l-2.634 1.385c-.888.467-1.935-.357-1.765-1.254l.504-2.937a1.5 1.5 0 00-.434-1.332L3.132 8.163c-.726-.693-.326-2.003.67-2.148l2.946-.427a1.5 1.5 0 001.127-.69l1.32-2.68z"
              className="h-3 w-3 text-yellow-400 mr-1"
            />
            {averageRating} ({doctor.patientReviews?.length || 0})
          </p>
          <p> | </p>
          <p>{fee}</p> {/* Use the safely formatted fee */}
        </div>
      </div>

      <div className="flex space-x-3 mt-4 w-full justify-center">
        <motion.button
          onClick={() => onBook(doctor)}
          className="btn-primary py-2 px-3 text-sm flex-1"
          whileHover={{
            y: -1,
            boxShadow: "0 8px 15px rgba(15, 157, 146, 0.3)",
          }}
        >
          Book Slot
        </motion.button>
        {/* PHASE 2 FIX: View Profile Button */}
        <motion.button
          onClick={() => navigate(`/doctor/${doctor.id}`)}
          className="btn-secondary py-2 px-3 text-sm flex-1"
          whileHover={{ y: -1 }}
        >
          View Profile
        </motion.button>
      </div>
    </motion.div>
  );
};

const AppointmentModal: React.FC<{
  doctor: EnhancedDoctor | null;
  onClose: () => void;
  onConfirm: (details: {
    patientName: string;
    age: number;
    date: string;
    time: string;
    appointmentType: "online" | "offline";
    symptoms: string;
  }) => Promise<void>;
}> = ({ doctor, onClose, onConfirm }) => {
  const { user } = useAuth();
  const patientUser = user as Patient;
  const { showToast } = useToast();

  // CRITICAL FIX: Safe parsing for fee inside the modal
  // This resolves the Uncaught TypeError: doctor.consultationFee?.toFixed is not a function
  const feeDisplay = useMemo(() => {
    if (
      !doctor ||
      doctor.consultationFee === undefined ||
      doctor.consultationFee === null
    )
      return "N/A";
    const numericFee = parseFloat(doctor.consultationFee as any);
    return isNaN(numericFee) ? "N/A" : `₹${numericFee.toFixed(0)}`;
  }, [doctor]);

  // PHASE 4: STATE MANAGEMENT
  const [step, setStep] = useState(1); // 1: Type Selection, 2: Slot Selection/Details
  const [appointmentType, setAppointmentType] = useState<
    "online" | "offline" | null
  >(null);

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);
  const next30Days = useMemo(() => getNext30Days(), []);

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);

  const [details, setDetails] = useState({
    patientName: patientUser
      ? `${patientUser.firstName} ${patientUser.lastName}`
      : "",
    age: patientUser?.age || 0,
    date: next30Days[0], // Default to today
    time: "",
    symptoms: "",
  });
  const [error, setError] = useState<string | null>(null);

  // Reset state when doctor changes
  useEffect(() => {
    if (doctor) {
      document.body.style.overflow = "hidden";
      setStep(1);
      setAppointmentType(null);
      setDetails((prev) => ({ ...prev, date: next30Days[0], time: "" }));
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [doctor]); // eslint-disable-line react-hooks/exhaustive-deps

  // PHASE 4: Fetch slots only if type is selected
  const fetchSlots = useCallback(
    async (selectedDate: string, type: "online" | "offline") => {
      if (!doctor || !type) return;
      setLoadingSlots(true);
      setDetails((prev) => ({ ...prev, time: "" }));
      setError(null);
      try {
        // NOTE: getDoctorSlots now requires the appointmentType parameter
        const slots = await api.getDoctorSlots(doctor.id, selectedDate, type);
        setAvailableSlots(slots);
      } catch (err) {
        console.error("Failed to fetch slots:", err);
        setError("Could not load time slots for the selected type/date.");
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    },
    [doctor]
  );

  // Re-fetch slots when date or type changes (if past step 1)
  useEffect(() => {
    if (doctor && appointmentType && step === 2) {
      fetchSlots(details.date, appointmentType);
    }
  }, [details.date, appointmentType, doctor, step, fetchSlots]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!appointmentType) {
      setError("Please select an appointment type.");
      return;
    }
    if (!details.time) {
      setError("Please select an available time slot.");
      return;
    }
    if (!details.patientName.trim() || !details.age) {
      setError("Please fill in patient name and age.");
      return;
    }
    if (details.age <= 0) {
      setError("Age must be a positive number.");
      return;
    }
    if (!details.symptoms.trim()) {
      setError("Please describe your symptoms.");
      return;
    }

    try {
      await onConfirm({
        ...details,
        appointmentType: appointmentType,
        symptoms: details.symptoms,
      });
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    }
  };

  const inputClasses =
    "w-full p-3 border-0 rounded-lg focus:ring-2 focus:ring-primary/40 outline-none bg-black/5 dark:bg-black/20 text-text-light dark:text-text-dark shadow-inner placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark";

  const TypeSelectionCard: React.FC<{
    type: "online" | "offline";
    title: string;
    description: string;
    iconPath: string;
    available: boolean;
  }> = ({ type, title, description, iconPath, available }) => (
    <motion.button
      type="button"
      onClick={() => {
        if (available) {
          setAppointmentType(type);
          setStep(2);
        } else {
          showToast(
            `⚠️ ${
              doctor?.name.split(" ")[1]
            } does not offer ${type} consultation.`,
            "warning"
          );
        }
      }}
      className={`p-6 rounded-xl border-2 transition-all text-left ${
        available
          ? "border-primary hover:bg-primary/10 shadow-lg"
          : "border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-70"
      }`}
      whileHover={available ? { scale: 1.02 } : {}}
    >
      <div className="flex items-center space-x-3">
        <Icon
          path={iconPath}
          className={`h-6 w-6 ${
            available ? "text-primary" : "text-gray-500 dark:text-gray-400"
          }`}
        />
        <h3 className="text-lg font-bold text-text-light dark:text-text-dark">
          {title}
        </h3>
      </div>
      <p className="text-sm text-text-muted-light dark:text-text-muted-dark mt-2">
        {description}
      </p>
      <p className="text-xs mt-1 font-semibold">
        Fee: {feeDisplay} | Duration: 15 min
      </p>{" "}
      {/* FIX: Use safe feeDisplay */}
    </motion.button>
  );

  const renderStep1 = () => (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <h3 className="text-xl font-bold mb-4 text-text-light dark:text-text-dark">
        Step 1: Select Appointment Type
      </h3>

      <TypeSelectionCard
        type="online"
        title="Online Consultation"
        description="Video or Audio call (Requires doctor approval and meeting link will be provided)."
        iconPath="M9.879 17.29a3 3 0 105.242 0M19.5 12c0 .963-.08 1.9-.24 2.766a12 12 0 01-15.52 0C4.58 13.9 4.5 12.963 4.5 12c0-2.456 1.135-4.52 2.898-5.787a.75.75 0 011.087.054l1.378 1.378a.75.75 0 00.976.01L14.77 7.07a.75.75 0 011.05.109l2.25 3.333a.75.75 0 01-.277.947z"
        available={doctor?.videoConsultation || false}
      />
      <TypeSelectionCard
        type="offline"
        title="Offline Consultation"
        description={`In-person visit at the clinic located at ${doctor?.location}. Best for physical exams.`}
        iconPath="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        available={doctor?.offlineConsultation || false}
      />
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <h3 className="text-xl font-bold mb-4 text-text-light dark:text-text-dark">
        Step 2: Details & Slot Selection
      </h3>

      {/* Patient Details & Symptoms */}
      <div className="grid grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Patient Name"
          value={details.patientName}
          onChange={(e) =>
            setDetails({ ...details, patientName: e.target.value })
          }
          required
          className={inputClasses}
        />
        <input
          type="number"
          placeholder="Age"
          value={details.age}
          onChange={(e) =>
            setDetails({ ...details, age: parseInt(e.target.value) || 0 })
          }
          required
          min="1"
          className={inputClasses}
        />
      </div>
      <textarea
        placeholder="Describe your symptoms and reason for consultation briefly (e.g., persistent cough, joint pain)."
        value={details.symptoms}
        onChange={(e) => setDetails({ ...details, symptoms: e.target.value })}
        required
        rows={3}
        className={`${inputClasses} h-auto`}
      />

      {/* Date Selection */}
      <div className="pt-2">
        <label className="block font-semibold">Select Date</label>
        <select
          value={details.date}
          onChange={(e) =>
            setDetails({ ...details, date: e.target.value, time: "" })
          }
          required
          className={inputClasses}
        >
          {next30Days.map((d) => (
            <option key={d} value={d}>
              {d === today
                ? `Today (${d})`
                : new Date(d).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
            </option>
          ))}
        </select>
      </div>

      {/* Time Slots */}
      <div className="space-y-2">
        <label className="block font-semibold">
          Select Time Slot (Type:{" "}
          <span
            className={`capitalize font-bold ${
              appointmentType === "online" ? "text-blue-500" : "text-green-500"
            }`}
          >
            {appointmentType}
          </span>
          )
        </label>
        <div className="bg-black/5 dark:bg-black/20 p-3 rounded-lg max-h-48 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-3">
          {loadingSlots ? (
            <p className="col-span-4 text-center text-primary animate-pulse">
              Fetching slots...
            </p>
          ) : availableSlots.length > 0 ? (
            availableSlots.map((slot) => {
              const isAvailable = slot.status === "available";
              const isSelected = details.time === slot.time;
              const isOnline = appointmentType === "online";

              return (
                <motion.button
                  key={slot.time}
                  type="button"
                  onClick={() =>
                    isAvailable && setDetails({ ...details, time: slot.time })
                  }
                  className={`p-2 rounded-lg text-sm font-semibold transition-all ${
                    isAvailable
                      ? isSelected
                        ? "bg-primary text-white shadow-md"
                        : isOnline
                        ? "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 hover:bg-blue-500 hover:text-white"
                        : "bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 hover:bg-green-500 hover:text-white"
                      : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed opacity-70"
                  } ${isSelected && "bg-primary text-white shadow-md"}`}
                  whileHover={isAvailable ? { scale: 1.05 } : {}}
                  whileTap={isAvailable ? { scale: 0.95 } : {}}
                  disabled={!isAvailable}
                >
                  {slot.time}
                </motion.button>
              );
            })
          ) : (
            <EmptyState
              title="No Slots"
              message="No available slots for this date/type."
            />
          )}
        </div>
        {/* Slot Legend */}
        <div className="flex justify-end gap-3 text-xs text-text-muted-light dark:text-text-muted-dark pt-1">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-500"></span> Online
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-green-500"></span> Offline
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gray-400"></span>{" "}
            Booked/Unavailable
          </span>
        </div>
      </div>

      {error && (
        <p className="text-accent text-sm text-center font-semibold pt-2">
          {error}
        </p>
      )}
    </motion.div>
  );

  return (
    <AnimatePresence>
      {doctor && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.95, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="glass-card p-8 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto modal-scroll"
          >
            <h2 className="text-2xl font-bold mb-1 text-text-light dark:text-text-dark">
              Book with {doctor.name}
            </h2>
            <p className="text-md text-primary font-semibold mb-4">
              Fee: {feeDisplay}
            </p>{" "}
            {/* FIX: Use safe feeDisplay */}
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
              </AnimatePresence>

              <div className="flex justify-end space-x-4 pt-6 mt-auto">
                {step === 2 && (
                  <motion.button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setAppointmentType(null);
                    }}
                    className="py-2 px-6 bg-gray-200 dark:bg-gray-700 text-text-light dark:text-text-dark rounded-full font-semibold hover:bg-gray-300 dark:hover:bg-gray-600"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Back
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  onClick={onClose}
                  className="py-2 px-6 bg-gray-200 dark:bg-gray-700 text-text-light dark:text-text-dark rounded-full font-semibold hover:bg-gray-300 dark:hover:bg-gray-600"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
                {step === 2 && (
                  <motion.button
                    type="submit"
                    disabled={
                      !details.time || loadingSlots || !details.symptoms.trim()
                    }
                    className="py-2 px-6 bg-primary text-white rounded-full font-bold hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Confirm Booking
                  </motion.button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const AppointmentsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<EnhancedDoctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<EnhancedDoctor | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1); // NEW: Pagination state
  const doctorsPerPage = 20; // NEW: 20 doctors per page
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation(); // Use useLocation to check for passed state

  const allSpecializations = useMemo(() => {
    const specs = doctors
      .map((d) => d.specialization)
      .filter((s) => s && s.trim()) as string[];
    return Array.from(new Set(specs)).sort();
  }, [doctors]);

  // FIX 3: Check for preselectDoctorId state and set selectedDoctor
  useEffect(() => {
    // Step 1: Load all doctors initially
    const fetchDoctors = async () => {
      if (user?.role !== UserRole.PATIENT) {
        showToast(
          "⚠️ You must be logged in as a Patient to book appointments.",
          "warning"
        );
        // return;
      }
      setLoadingDoctors(true);
      try {
        const data = await api.getDoctors();
        setDoctors(data);
        setLoadingDoctors(false);

        // Step 2: Check for state passed from DoctorProfilePage
        // NOTE: useLocation hook returns state object directly, containing preselectDoctorId
        const preselectDoctorId = (
          location.state as { preselectDoctorId?: string }
        )?.preselectDoctorId;
        if (preselectDoctorId) {
          const preselectedDoctor = data.find(
            (d) => d.id === preselectDoctorId
          );
          if (preselectedDoctor) {
            setSelectedDoctor(preselectedDoctor); // Open the modal immediately
            // We don't clear the state immediately here to avoid navigation conflict in HashRouter
            // It will automatically disappear upon user interaction/navigation away
          }
        }
      } catch (e) {
        showToast("❌ Failed to load doctors.", "error");
        setDoctors([]);
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
    // Only include stable dependencies: user, showToast, location.state is sufficient
  }, [user, showToast, location.state]);

  const handleBookAppointment = async (details: {
    patientName: string;
    age: number;
    date: string;
    time: string;
    appointmentType: "online" | "offline";
    symptoms: string;
  }) => {
    if (user && selectedDoctor) {
      try {
        const patientData = user as Patient;

        await api.bookAppointment({
          patientId: user.id,
          doctorId: selectedDoctor.id,
          date: details.date,
          time: details.time,
          patientName: details.patientName,
          patientEmail: patientData.email,
          appointmentType: details.appointmentType, // NEW
          symptoms: details.symptoms, // NEW
        });
        showToast(
          "✅ Appointment requested successfully! Awaiting doctor approval.",
          "success"
        );
        setSelectedDoctor(null);
        navigate("/");
      } catch (error: any) {
        console.error("Booking error:", error);
        throw error;
      }
    }
  };

  const filteredDoctors = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (d.location &&
              d.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (d.specialization &&
              d.specialization
                .toLowerCase()
                .includes(searchQuery.toLowerCase()))) &&
          (specializationFilter === "all" ||
            d.specialization === specializationFilter)
      ),
    [doctors, searchQuery, specializationFilter]
  );

  // NEW: Pagination Logic
  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);
  const currentDoctors = useMemo(() => {
    const startIndex = (currentPage - 1) * doctorsPerPage;
    return filteredDoctors.slice(startIndex, startIndex + doctorsPerPage);
  }, [filteredDoctors, currentPage, doctorsPerPage]);

  const inputClasses =
    "w-full p-3 border-0 rounded-lg focus:ring-2 focus:ring-primary/40 outline-none bg-black/5 dark:bg-black/20 text-text-light dark:text-text-dark shadow-inner placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark";

  if (loadingDoctors) {
    return <div className="text-center p-8 text-lg">Loading doctors...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-center mb-4 text-text-light dark:text-text-dark">
        Available Doctors
      </h1>

      {/* Search and Filter Controls (Professional Alignment) */}
      <div className="max-w-4xl mx-auto mb-8 flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search by name, location, or specialization..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1); // Reset to first page on search
          }}
          className={`flex-grow ${inputClasses}`}
        />
        <select
          value={specializationFilter}
          onChange={(e) => {
            setSpecializationFilter(e.target.value);
            setCurrentPage(1); // Reset to first page on filter change
          }}
          className={`sm:w-56 ${inputClasses}`}
        >
          <option value="all">All Specializations</option>
          {allSpecializations.map((spec) => (
            <option key={spec} value={spec}>
              {spec}
            </option>
          ))}
        </select>
      </div>

      {/* Doctor List - REMOVED SCROLLBAR FOR FLUID PAGE SCROLL */}
      <div className="overflow-x-auto">
        {currentDoctors.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {currentDoctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                onBook={setSelectedDoctor}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Doctors Found"
            message="No matching doctors found. Try adjusting your search or filter."
          />
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-8">
          <motion.button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="btn-secondary px-4 py-2 disabled:opacity-50"
            whileHover={{ scale: 1.05 }}
          >
            Previous
          </motion.button>
          <span className="text-sm text-text-light dark:text-text-dark">
            Page {currentPage} of {totalPages}
          </span>
          <motion.button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="btn-secondary px-4 py-2 disabled:opacity-50"
            whileHover={{ scale: 1.05 }}
          >
            Next
          </motion.button>
        </div>
      )}

      {/* Appointment Modal */}
      <AppointmentModal
        doctor={selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
        onConfirm={handleBookAppointment}
      />
    </div>
  );
};

export default AppointmentsPage;
