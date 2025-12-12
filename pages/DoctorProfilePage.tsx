// src/pages/DoctorProfilePage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import EmptyState from "../components/EmptyState";
import { EnhancedDoctor, UserRole } from "../types";

/* ---------- small local components (kept from your original) ---------- */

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

const RatingStars: React.FC<{ rating: number; reviewCount: number }> = ({
  rating,
  reviewCount,
}) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalfStar ? 1 : 0));

  return (
    <div className="flex items-center space-x-1">
      {[...Array(fullStars)].map((_, i) => (
        <Icon
          key={`full-${i}`}
          path="M11.049 2.298c.452-.916 1.62-.916 2.072 0l1.32 2.68a1.5 1.5 0 001.127.69l2.946.427c.996.145 1.396 1.455.67 2.148l-2.13 2.078a1.5 1.5 0 00-.434 1.332l.504 2.937c.17.99-.877 1.75-1.765 1.254l-2.634-1.385a1.5 1.5 0 00-1.39 0l-2.634 1.385c-.888.467-1.935-.357-1.765-1.254l.504-2.937a1.5 1.5 0 00-.434-1.332L3.132 8.163c-.726-.693-.326-2.003.67-2.148l2.946-.427a1.5 1.5 0 001.127-.69l1.32-2.68z"
          className="h-4 w-4 text-yellow-400"
        />
      ))}
      {hasHalfStar && (
        <Icon
          path="M12 2.298c-.452.916-1.62.916-2.072 0l-1.32-2.68a1.5 1.5 0 00-1.127-.69l-2.946-.427c-.996-.145-1.396-1.455-.67-2.148l2.13-2.078a1.5 1.5 0 00.434-1.332l-.504-2.937c-.17-.99.877-1.75 1.765-1.254l2.634 1.385a1.5 1.5 0 001.39 0l2.634-1.385c.888-.467 1.935.357 1.765 1.254l-.504 2.937a1.5 1.5 0 00.434 1.332l2.13 2.078c.726.693.326 2.003-.67 2.148l-2.946.427a1.5 1.5 0 00-1.127.69l-1.32 2.68z"
          className="h-4 w-4 text-yellow-400"
        />
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <Icon
          key={`empty-${i}`}
          path="M11.049 2.298c.452-.916 1.62-.916 2.072 0l1.32 2.68a1.5 1.5 0 001.127.69l2.946.427c.996.145 1.396 1.455.67 2.148l-2.13 2.078a1.5 1.5 0 00-.434 1.332l.504 2.937c.17.99-.877 1.75-1.765 1.254l-2.634-1.385a1.5 1.5 0 00-1.39 0l-2.634 1.385c-.888.467-1.935-.357-1.765-1.254l.504-2.937a1.5 1.5 0 00-.434-1.332L3.132 8.163c-.726-.693-.326-2.003.67-2.148l2.946-.427a1.5 1.5 0 001.127-.69l1.32-2.68z"
          className="h-4 w-4 text-gray-300 dark:text-gray-600"
        />
      ))}
      <span className="text-sm font-semibold text-text-muted-light dark:text-text-muted-dark ml-2">
        ({reviewCount} reviews)
      </span>
    </div>
  );
};

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <h2 className="text-2xl font-bold font-display text-primary border-b border-[var(--border-color)] pb-2 mb-4 mt-6">
    {title}
  </h2>
);

/* ------------------------- helper utilities ------------------------- */

/**
 * Safely format a fee value which might be number | string | undefined
 */
function getFeeDisplay(value: any): string {
  if (value === undefined || value === null || value === "") return "N/A";
  // if it's a number, format
  if (typeof value === "number") return `${value.toFixed(0)}`;
  // if numeric-string
  const n = Number(value);
  if (!Number.isNaN(n)) return `${n.toFixed(0)}`;
  // default string fallback
  return String(value);
}

/* ----------------------- DoctorProfilePage ----------------------- */

const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [doctor, setDoctor] = useState<EnhancedDoctor | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!id) {
      setLoading(false);
      setDoctor(null);
      return;
    }

    (async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        // Try several possible API names so it's robust to mockApi shape
        const fetchFn =
          (api as any).getDoctorById ??
          (api as any).getDoctorDetails ??
          (await import("../services/mockApi")).getDoctorDetails;
        const d = await fetchFn(id);
        if (mounted) setDoctor(d ?? null);
      } catch (err: any) {
        console.error("Failed to load doctor profile:", err);
        const msg =
          (err && (err.message || String(err))) ||
          "Failed to load doctor profile.";
        if (mounted) setErrorMsg(msg);
        // show user-friendly toast
        try {
          showToast?.("❌ Doctor profile not found. " + msg, "error");
        } catch {
          // ignore toast type mismatches
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id, showToast]);

  const averageRating = useMemo(() => {
    const reviews = doctor?.patientReviews || [];
    if (!reviews.length) return 0;
    const total = reviews.reduce((s, r) => s + (r.rating || 0), 0);
    return Math.round((total / reviews.length) * 10) / 10;
  }, [doctor]);

  const handleBook = () => {
    // Only patients can book
    if (!user || user.role !== UserRole.PATIENT) {
      try {
        showToast?.(
          "⚠️ Please log in as a patient to book appointments.",
          "warning"
        );
      } catch {
        // ignore toast typing problems
      }
      navigate("/login/patient");
      return;
    }
    if (!doctor?.id) {
      showToast?.("Doctor information not available.", "error");
      return;
    }
    // Navigate to booking page with preselect state (non-breaking)
    navigate("/book-appointment", { state: { preselectDoctorId: doctor.id } });
  };

  const handleChat = () => {
    if (!user || user.role !== UserRole.PATIENT) {
      try {
        showToast?.(
          "⚠️ Please log in as a patient to start a chat.",
          "warning"
        );
      } catch {}
      navigate("/login/patient");
      return;
    }
    if (!doctor) {
      showToast?.("Doctor not available for chat.", "error");
      return;
    }
    if (!doctor.chatEnabled) {
      try {
        showToast?.("⚠️ This doctor does not have chat enabled.", "warning");
      } catch {}
      return;
    }
    navigate(`/chat/doctor/${doctor.id}`);
  };

  if (loading) {
    return (
      <div className="text-center p-8 text-lg">
        <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></span>{" "}
        Loading Profile...
      </div>
    );
  }

  if (errorMsg) {
    return <EmptyState title="Error loading profile" message={errorMsg} />;
  }

  if (!doctor) {
    return (
      <EmptyState
        title="Doctor Not Found"
        message="The requested doctor profile could not be loaded."
      />
    );
  }

  // Safe values with fallback
  const imgSrc = doctor.image || "https://picsum.photos/seed/doc/200";
  const feeDisplay = getFeeDisplay(doctor.consultationFee);
  const availability = doctor.availabilityStatus || "offline";
  const responseTime = doctor.responseTime || "N/A";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto space-y-8 pb-32"
    >
      {/* Hero */}
      <div className="glass-card p-6 md:p-10 shadow-xl flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
        <img
          src={imgSrc}
          alt={doctor.name || "Doctor"}
          className="w-40 h-40 object-cover rounded-full ring-4 ring-primary/20 shadow-lg"
        />
        <div className="text-center md:text-left flex-grow">
          <h1 className="text-3xl font-bold text-text-light dark:text-text-dark">
            {doctor.name || "Unnamed Doctor"}
          </h1>
          <p className="text-xl font-semibold text-primary mb-1">
            {doctor.specialization || doctor.qualification || "General"}
          </p>

          <RatingStars
            rating={averageRating}
            reviewCount={doctor.patientReviews?.length || 0}
          />

          <div className="mt-4 flex items-center justify-center md:justify-start space-x-4 text-sm">
            <span
              className={`px-3 py-1 rounded-full font-medium capitalize ${
                availability === "online"
                  ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                  : availability === "offline"
                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300"
                  : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
              }`}
            >
              {availability}
            </span>

            <p className="text-text-muted-light dark:text-text-muted-dark">
              <Icon path="M12 8v4l3 3" className="h-4 w-4 inline mr-1" />
              {responseTime}
            </p>

            <p className="text-text-muted-light dark:text-text-muted-dark font-semibold">
              Fee: ₹{feeDisplay}
            </p>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="glass-card p-6 shadow-xl space-y-6">
        <SectionHeader title="About the Doctor" />
        <p className="text-text-light dark:text-text-dark">
          {doctor.bio || "No biography provided."}
        </p>

        <h3 className="font-semibold text-lg mt-4 text-text-light dark:text-text-dark">
          Languages Spoken
        </h3>
        <div className="flex flex-wrap gap-2">
          {(doctor.languages || []).length === 0 ? (
            <span className="text-sm text-text-muted-light">Not specified</span>
          ) : (
            doctor.languages!.map((lang, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {lang}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Qualifications & Experience */}
      <div className="glass-card p-6 shadow-xl space-y-6">
        <SectionHeader title="Experience & Qualifications" />

        <h3 className="font-semibold text-lg text-text-light dark:text-text-dark">
          Education
        </h3>
        <ul className="space-y-3">
          {(doctor.education || []).map((edu, i) => (
            <li key={i} className="border-l-2 border-primary/50 pl-4">
              <p className="font-medium text-text-light dark:text-text-dark">
                {edu.degree} ({edu.year})
              </p>
              <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
                {edu.institution}
              </p>
            </li>
          ))}
          {(doctor.education || []).length === 0 && (
            <li className="text-sm text-text-muted-light">
              No education data available.
            </li>
          )}
        </ul>

        <h3 className="font-semibold text-lg pt-4 text-text-light dark:text-text-dark">
          Awards & Certifications
        </h3>
        <div className="flex flex-wrap gap-4">
          {(doctor.awards || []).map((award, i) => (
            <span
              key={`award-${i}`}
              className="flex items-center text-sm font-medium px-3 py-1 border border-yellow-500 text-yellow-500 rounded-full"
            >
              <Icon
                path="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                className="h-4 w-4 mr-1"
              />
              {award.title} ({award.year})
            </span>
          ))}
          {(doctor.certifications || []).map((cert, i) => (
            <span
              key={`cert-${i}`}
              className="flex items-center text-sm font-medium px-3 py-1 border border-blue-500 text-blue-500 rounded-full"
            >
              <Icon
                path="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                className="h-4 w-4 mr-1"
              />
              {cert}
            </span>
          ))}
          {(doctor.awards || doctor.certifications || []).length === 0 && (
            <div className="text-sm text-text-muted-light">
              No awards or certifications listed.
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="glass-card p-6 shadow-xl space-y-6">
        <SectionHeader
          title={`Patient Reviews (${doctor.patientReviews?.length || 0})`}
        />
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
          {(doctor.patientReviews || []).length === 0 ? (
            <EmptyState
              title="No Reviews Yet"
              message="Be the first to review this doctor!"
            />
          ) : (
            (doctor.patientReviews || []).map((review, i) => (
              <div
                key={i}
                className="border-b border-[var(--border-color)] pb-3 last:border-b-0"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-text-light dark:text-text-dark">
                    {review.patientName}
                  </h4>
                  <RatingStars rating={review.rating || 0} reviewCount={0} />
                </div>
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark mt-1">
                  {review.comment}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {review.date
                    ? new Date(review.date).toLocaleDateString()
                    : ""}
                </p>
              </div>
            ))
          )}
        </div>

        {user?.role === UserRole.PATIENT && (
          <motion.button
            onClick={() => {
              try {
                showToast?.("Review submission form conceptual.", "info");
              } catch {}
            }}
            className="btn-secondary w-full"
            whileHover={{ scale: 1.02 }}
          >
            Submit a Review
          </motion.button>
        )}
      </div>

      {/* Fixed bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-card-light/90 dark:bg-card-dark/80 backdrop-blur-md border-t border-[var(--border-color)] shadow-2xl z-40">
        <div className="max-w-4xl mx-auto p-4 flex justify-between items-center space-x-4">
          <div className="flex flex-col">
            <span className="font-bold text-lg text-primary">
              ₹{feeDisplay}
            </span>
            <span className="text-xs text-text-muted-light dark:text-text-muted-dark">
              Consultation Fee
            </span>
          </div>

          <div className="flex space-x-4">
            {doctor.chatEnabled && (
              <motion.button
                onClick={handleChat}
                className="px-6 py-2 bg-blue-500 text-white rounded-full font-semibold hover:bg-blue-600 transition-colors flex items-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon
                  path="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  className="h-5 w-5 mr-2"
                />
                Chat Now
              </motion.button>
            )}

            <motion.button
              onClick={handleBook}
              className="px-6 py-2 btn-primary flex items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon
                path="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                className="h-5 w-5 mr-2"
              />
              Book Appointment
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DoctorProfilePage;
