import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { User, UserRole, EnhancedDoctor, Credentials } from "../types"; // Ensure EnhancedDoctor is imported
import { api } from "../services/mockApi";
import { useNavigate } from "react-router-dom";

interface AuthContextType {
  user: User | null;
  login: (credentials: Credentials, role: UserRole) => Promise<void>;
  signup: (userData: any, role: UserRole) => Promise<void>;
  logout: () => void;
  updateAuthUser: (updatedUser: User) => void;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      // FIX: Ensure stored user is cast correctly
      const parsedUser = JSON.parse(storedUser) as User;

      // If the stored user is a doctor, fetch the full enhanced profile to ensure all Phase 2 properties are present
      if (parsedUser.role === UserRole.DOCTOR) {
        api
          .getDoctorById(parsedUser.id)
          .then((enhancedDoctor) => {
            setUser(enhancedDoctor);
            localStorage.setItem("user", JSON.stringify(enhancedDoctor)); // Save enhanced data
          })
          .catch((err) => {
            console.error(
              "Failed to re-authenticate enhanced doctor data:",
              err
            );
            setUser(parsedUser); // Fallback to basic data
          })
          .finally(() => setLoading(false));
      } else {
        setUser(parsedUser);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(
    async (credentials: Credentials, role: UserRole) => {
      setLoading(true);
      setError(null);
      try {
        let loggedInUser = await api.login(credentials, role);

        // PHASE 2 FIX: If logging in as a Doctor, fetch the full enhanced details
        if (loggedInUser.role === UserRole.DOCTOR) {
          loggedInUser = await api.getDoctorById(loggedInUser.id);
        }

        setUser(loggedInUser);
        localStorage.setItem("user", JSON.stringify(loggedInUser));

        switch (loggedInUser.role) {
          case UserRole.ADMIN:
            navigate("/admin/dashboard");
            break;
          case UserRole.DOCTOR:
            navigate("/doctor/dashboard");
            break;
          case UserRole.SHOP:
            navigate("/shop/dashboard");
            break;
          case UserRole.PATIENT:
          default:
            navigate("/");
            break;
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  const signup = useCallback(
    async (userData: any, role: UserRole) => {
      setLoading(true);
      setError(null);
      try {
        await api.signup(userData, role);
        // Redirect to login page after successful signup
        navigate(`/login/${role}`);
      } catch (err) {
        setError((err as Error).message);
        throw err; // re-throw to be caught in the component
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    navigate("/");
  }, [navigate]);

  const updateAuthUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  const contextValue = {
    user,
    login,
    signup,
    logout,
    loading,
    error,
    updateAuthUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
