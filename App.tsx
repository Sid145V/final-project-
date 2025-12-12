import React, { lazy, Suspense } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
// CRITICAL FIX: Import all required contexts
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import ToastProvider from "./context/ToastContext";
import { UserRole } from "./types";

// --- Components (from previous imports) ---
import Header from "./components/Header";
import Footer from "./components/Footer";
import ThemeToggle from "./components/ThemeToggle";
import ErrorPage from "./pages/ErrorPage";

// --- Pages (Lazy Imports) ---
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const GetStartedPage = lazy(() => import("./pages/GetStartedPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const ChatbotPage = lazy(() => import("./pages/ChatbotPage"));
const AppointmentsPage = lazy(() => import("./pages/AppointmentsPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const DoctorDashboard = lazy(() => import("./pages/DoctorDashboard"));
const ShopDashboard = lazy(() => import("./pages/ShopDashboard"));
const DoctorProfilePage = lazy(() => import("./pages/DoctorProfilePage"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
// PHASE 3: NEW IMPORT
const ChatWithDoctorPage = lazy(() => import("./pages/ChatWithDoctorPage"));

import { AnimatePresence, motion, Transition } from "framer-motion";

// --- Framer Motion Configuration ---
const pageVariants = {
  initial: { opacity: 0, y: 8 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -8 },
};

const pageTransition: Transition = {
  type: "tween",
  ease: "easeOut",
  duration: 0.35,
};

// --- Helper Components ---

const PrivateRoute: React.FC<{
  children: React.ReactElement;
  roles: UserRole[];
}> = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading)
    return <div className="text-center py-20">Loading authentication...</div>;

  if (!user || (roles.length > 0 && !roles.includes(user.role))) {
    return <Navigate to="/get-started" replace />;
  }

  return (
    <Suspense fallback={<div className="text-center py-20">Loading...</div>}>
      {children}
    </Suspense>
  );
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-bg-light dark:bg-bg-dark transition-colors duration-300">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/get-started" element={<GetStartedPage />} />
              <Route path="/login/:role" element={<LoginPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* PHASE 2: NEW DOCTOR PROFILE ROUTE (Public/Patient) */}
              <Route path="/doctor/:id" element={<DoctorProfilePage />} />
              {/* PHASE 3: NEW CHAT ROUTE */}
              <Route
                path="/chat/doctor/:id"
                element={
                  <PrivateRoute roles={[UserRole.PATIENT]}>
                    {" "}
                    <ChatWithDoctorPage />{" "}
                  </PrivateRoute>
                }
              />

              {/* Patient/Public Routes */}
              <Route
                path="/shops"
                element={
                  user && user.role === UserRole.PATIENT ? (
                    <ShopPage />
                  ) : (
                    <Navigate to="/get-started" />
                  )
                }
              />
              <Route
                path="/chatbot"
                element={
                  <PrivateRoute roles={[UserRole.PATIENT]}>
                    {" "}
                    <ChatbotPage />{" "}
                  </PrivateRoute>
                }
              />
              <Route
                path="/book-appointment"
                element={
                  <PrivateRoute roles={[UserRole.PATIENT]}>
                    {" "}
                    <AppointmentsPage />{" "}
                  </PrivateRoute>
                }
              />

              {/* Authenticated Routes (All Roles) */}
              <Route
                path="/profile"
                element={
                  <PrivateRoute roles={[]}>
                    {" "}
                    <ProfilePage />{" "}
                  </PrivateRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <PrivateRoute roles={[]}>
                    {" "}
                    <SettingsPage />{" "}
                  </PrivateRoute>
                }
              />

              {/* Dashboard Routes (Role Specific) */}
              <Route
                path="/admin/dashboard"
                element={
                  <PrivateRoute roles={[UserRole.ADMIN]}>
                    {" "}
                    <AdminDashboard />{" "}
                  </PrivateRoute>
                }
              />
              <Route
                path="/doctor/dashboard"
                element={
                  <PrivateRoute roles={[UserRole.DOCTOR]}>
                    {" "}
                    <DoctorDashboard />{" "}
                  </PrivateRoute>
                }
              />
              <Route
                path="/shop/dashboard"
                element={
                  <PrivateRoute roles={[UserRole.SHOP]}>
                    {" "}
                    <ShopDashboard />{" "}
                  </PrivateRoute>
                }
              />

              <Route path="*" element={<ErrorPage code={404} />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ThemeToggle />
    </div>
  );
};

// --- Root Component Wrapping Providers and Router ---

function App() {
  // Apply theme on mount
  React.useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <HashRouter>
      <AuthProvider>
        <SettingsProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </SettingsProvider>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
