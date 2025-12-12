import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../context/ToastContext";

const LoginPage: React.FC = () => {
  const { role } = useParams<{ role: UserRole }>();
  const navigate = useNavigate();
  const { login, signup, loading, error } = useAuth();
  const { showToast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState<any>({});

  // NEW STATE for complex fields
  const [languages, setLanguages] = useState<string[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [awards, setAwards] = useState<any[]>([]);

  if (!role || !Object.values(UserRole).includes(role)) {
    navigate("/get-started");
    return null;
  }

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type, checked } = e.target;

    // Handle checkboxes correctly for boolean values
    if (type === "checkbox") {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // CRITICAL FIX: Handle local file image upload and convert to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        // Store the Base64 data string in the 'image' field
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await login(
          { identifier: formData.identifier, password: formData.password },
          role
        );
      } else {
        // --- STEP 1: Consolidate Enhanced Doctor Data ---
        const finalDoctorData = {
          ...formData,
          languages,
          education,
          awards,
          // Mock default values for complex fields not handled in form
          certifications: [
            "Board Certified - " + formData.specialization,
            "Advanced Life Support",
          ],
          chatEnabled: true, // Defaulting chat to true
          // Ensure videoConsultation and offlineConsultation are explicitly set, defaulting to true if form didn't capture (shouldn't happen with new checkboxes)
          videoConsultation:
            formData.videoConsultation !== undefined
              ? formData.videoConsultation
              : true,
          offlineConsultation:
            formData.offlineConsultation !== undefined
              ? formData.offlineConsultation
              : true,
          // Mock reviews for initial appearance
          patientReviews: [],
          availabilityStatus: "online",
          responseTime: "Usually responds in 1 hour",
        };

        // 2. First, perform signup
        await signup(finalDoctorData, role);

        // 3. Extract credentials needed for immediate login
        const identifier =
          formData.email || formData.phone || formData.username;
        const password = formData.password;

        if (identifier && password) {
          // 4. Automatically log the user in
          await login({ identifier, password }, role);
          showToast(
            "✅ Account created and logged in successfully!",
            "success"
          );
        } else {
          showToast(
            "✅ Account created successfully! Please log in manually.",
            "success"
          );
          setIsLogin(true);
          setFormData({});
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  const inputClasses =
    "w-full p-3 border-0 rounded-lg focus:ring-2 focus:ring-primary/40 outline-none bg-black/5 dark:bg-black/20 text-text-light dark:text-text-dark shadow-inner placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark";
  const sectionClasses = "p-5 glass-card shadow-inner space-y-4 rounded-xl";

  const renderArrayInputs = (
    title: string,
    arrayState: any[],
    setter: React.Dispatch<React.SetStateAction<any[]>>,
    fields: {
      name: string;
      type: string;
      placeholder: string;
      optional?: boolean;
    }[]
  ) => (
    <div className={sectionClasses}>
      <h3 className="font-bold text-lg border-b pb-2 text-primary">{title}</h3>
      {arrayState.map((item, index) => (
        <div
          key={index}
          className="space-y-2 p-3 bg-black/5 dark:bg-white/5 rounded-lg border border-[var(--border-color)]"
        >
          {fields.map((field) => (
            <input
              key={field.name}
              name={field.name}
              type={field.type}
              placeholder={`${field.placeholder}${
                field.optional ? " (Optional)" : ""
              }`}
              value={item[field.name] || ""}
              onChange={(e) => {
                const newArray = [...arrayState];
                newArray[index] = {
                  ...newArray[index],
                  [field.name]: e.target.value,
                };
                setter(newArray);
              }}
              className={inputClasses}
              // FIX: Only required fields should have the 'required' attribute
              required={!field.optional}
            />
          ))}
          <motion.button
            type="button"
            onClick={() => setter(arrayState.filter((_, i) => i !== index))}
            className="text-red-500 text-sm hover:text-red-700 font-semibold"
            whileHover={{ scale: 1.05 }}
          >
            Remove
          </motion.button>
        </div>
      ))}
      <motion.button
        type="button"
        onClick={() => setter([...arrayState, {}])}
        className="w-full py-2 bg-primary/10 text-primary font-semibold rounded-lg mt-2"
        whileHover={{ scale: 1.02 }}
      >
        + Add New {title.split(" ")[0]}
      </motion.button>
    </div>
  );

  const renderSignupFields = () => (
    <div className="space-y-6">
      {role === UserRole.PATIENT && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              name="firstName"
              placeholder="First Name"
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="given-name"
            />
            <input
              name="lastName"
              placeholder="Last Name"
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="family-name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              name="age"
              type="number"
              placeholder="Age"
              onChange={handleInputChange}
              required
              className={inputClasses}
              min="1"
            />
            <input
              name="gender"
              placeholder="Gender"
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="sex"
            />
          </div>
          <input
            name="location"
            placeholder="City/Location"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="address-level2"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="email"
          />
          <input
            name="phone"
            placeholder="Phone Number"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="tel"
          />
        </div>
      )}

      {role === UserRole.DOCTOR && (
        <div className="space-y-6">
          {/* PART 1: CORE CREDENTIALS & SPECIALIZATION (Initial Sign Up Fields) */}
          <div className="space-y-4">
            <input
              name="name"
              placeholder="Full Name (Dr. Example) *"
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="name"
            />
            <input
              name="qualification"
              placeholder="Qualification (e.g., MD, MBBS) *"
              onChange={handleInputChange}
              required
              className={inputClasses}
            />
            <input
              name="specialization"
              placeholder="Primary Specialization (e.g., Cardiology) *"
              onChange={handleInputChange}
              required
              className={inputClasses}
            />
            <input
              name="consultationFee"
              type="number"
              placeholder="Consultation Fee per 15 min (₹) *"
              onChange={handleInputChange}
              required
              min="100"
              className={inputClasses}
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                name="license"
                placeholder="License Number (e.g., ABCD1998) *"
                onChange={handleInputChange}
                required
                pattern="^[A-Z]{4}[0-9]{4}$"
                title="License must be 4 uppercase letters followed by 4 digits"
                className={inputClasses}
              />
              <input
                name="experience"
                type="number"
                placeholder="Years of Experience *"
                onChange={handleInputChange}
                required
                className={inputClasses}
                min="0"
              />
            </div>
            <input
              name="location"
              placeholder="Primary Clinic Location *"
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="address-level2"
            />

            <textarea
              name="bio"
              placeholder="Write a brief professional biography (max 300 chars) *"
              onChange={handleInputChange}
              maxLength={300}
              required
              className={`${inputClasses} h-24`}
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                name="email"
                type="email"
                placeholder="Email *"
                onChange={handleInputChange}
                required
                className={inputClasses}
                autoComplete="email"
              />
              <input
                name="phone"
                placeholder="Phone Number *"
                onChange={handleInputChange}
                required
                className={inputClasses}
                autoComplete="tel"
              />
            </div>

            {/* CRITICAL FIX: Enhanced Image Input (URL or File) */}
            <div className="space-y-2 p-3 bg-black/5 dark:bg-white/5 rounded-lg border border-[var(--border-color)]">
              <h3 className="font-semibold text-text-light dark:text-text-dark">
                Profile Photo (URL or Upload)
              </h3>
              <input
                name="image"
                type="text"
                placeholder="Paste Image URL (e.g., https://yourimage.com/profile.jpg)"
                value={formData.image || ""}
                onChange={handleInputChange}
                className={inputClasses}
              />
              <p className="text-sm text-text-muted-light dark:text-text-muted-dark text-center">
                OR
              </p>
              <input
                name="fileUpload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full text-sm text-text-muted-light dark:text-text-muted-dark file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
              {formData.image && (
                <div className="mt-2 text-xs text-green-500">
                  Image data captured successfully.
                </div>
              )}
            </div>
          </div>

          {/* PART 2: OPTIONAL ENHANCEMENT FIELDS */}
          {renderArrayInputs(
            "Languages Spoken",
            languages,
            setLanguages,
            // Languages are OPTIONAL
            [
              {
                name: "language",
                type: "text",
                placeholder: "Language (e.g., Hindi)",
                optional: true,
              },
            ]
          )}

          {renderArrayInputs(
            "Education History",
            education,
            setEducation,
            // Education fields are OPTIONAL
            [
              {
                name: "degree",
                type: "text",
                placeholder: "Degree (e.g., MBBS)",
                optional: true,
              },
              {
                name: "institution",
                type: "text",
                placeholder: "Institution Name",
                optional: true,
              },
              {
                name: "year",
                type: "number",
                placeholder: "Completion Year",
                optional: true,
              },
            ]
          )}

          {renderArrayInputs(
            "Awards & Recognitions",
            awards,
            setAwards,
            // Awards fields are OPTIONAL
            [
              {
                name: "title",
                type: "text",
                placeholder: "Award Title",
                optional: true,
              },
              {
                name: "year",
                type: "number",
                placeholder: "Year Won",
                optional: true,
              },
            ]
          )}

          {/* Communication Opt-Ins (FIXED to be selectable) */}
          <div className={sectionClasses}>
            <h3 className="font-bold text-lg border-b pb-2 text-primary">
              Consultation Availability
            </h3>
            <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
              Select the consultation types you are available for (required).
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="videoConsultation"
                  name="videoConsultation"
                  onChange={handleInputChange}
                  defaultChecked={true} // Default to true, but user can uncheck
                  className="h-4 w-4 text-primary rounded focus:ring-primary"
                />
                <label
                  htmlFor="videoConsultation"
                  className="text-text-light dark:text-text-dark"
                >
                  Video Consultation (Online)
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="offlineConsultation"
                  name="offlineConsultation"
                  onChange={handleInputChange}
                  defaultChecked={true} // Default to true, but user can uncheck
                  className="h-4 w-4 text-primary rounded focus:ring-primary"
                />
                <label
                  htmlFor="offlineConsultation"
                  className="text-text-light dark:text-text-dark"
                >
                  In-Clinic Visits (Offline)
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {role === UserRole.SHOP && (
        <div className="space-y-4">
          <input
            name="shopName"
            placeholder="Shop Name"
            onChange={handleInputChange}
            required
            className={inputClasses}
          />
          <input
            name="ownerName"
            placeholder="Owner Name"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="name"
          />
          <input
            name="phone"
            placeholder="Phone Number"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="tel"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="email"
          />
          <input
            name="license"
            placeholder="License No."
            onChange={handleInputChange}
            required
            className={inputClasses}
          />
          <input
            name="yearsActive"
            type="number"
            placeholder="Years Active"
            onChange={handleInputChange}
            required
            className={inputClasses}
            min="0"
          />
          <input
            name="location"
            placeholder="Location"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete="address-level2"
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-xl mx-auto mt-10 glass-card p-8 shadow-xl">
      <h2 className="text-3xl font-bold text-center text-text-light dark:text-text-dark capitalize">
        {role} {isLogin ? "Login" : "Sign Up"}
      </h2>
      <AnimatePresence mode="wait">
        <motion.form
          key={isLogin ? "login" : "signup"}
          variants={formVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onSubmit={handleSubmit}
          className="mt-8 space-y-4"
        >
          {isLogin || role === UserRole.ADMIN ? (
            <input
              name="identifier"
              placeholder={
                role === UserRole.ADMIN ? "Username" : "Email or Phone"
              }
              onChange={handleInputChange}
              required
              className={inputClasses}
              autoComplete="username"
            />
          ) : (
            renderSignupFields()
          )}

          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleInputChange}
            required
            className={inputClasses}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />

          {error && (
            <p className="text-accent text-sm text-center font-semibold">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 disabled:bg-gray-400 disabled:cursor-not-allowed"
            whileHover={{ y: loading ? 0 : -2 }}
          >
            {loading ? "Processing..." : isLogin ? "Login" : "Create Account"}
          </motion.button>
        </motion.form>
      </AnimatePresence>
      {role !== UserRole.ADMIN && (
        <p className="mt-6 text-center text-sm text-text-muted-light dark:text-text-muted-dark">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-medium text-primary hover:text-primary-dark ml-1"
          >
            {isLogin ? "Sign up" : "Login"}
          </button>
        </p>
      )}
    </div>
  );
};

export default LoginPage;
