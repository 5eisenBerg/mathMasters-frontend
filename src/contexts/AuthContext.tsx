import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import api from "../utils/axiosConfig";

interface User {
  _id: string;
  username: string;
  email: string;
  role: "child" | "parent" | "teacher";
  profile: {
    avatar: string;
    favoriteColor: string;
    accessibility: {
      highContrast: boolean;
      fontSize: "small" | "medium" | "large";
      audioEnabled: boolean;
      backgroundMusic: boolean;
    };
  };
  progress: {
    currentStreak: number;
    longestStreak: number;
    totalStars: number;
    badges: string[];
    unlockedThemes: string[];
    unlockedMascots: string[];
  };
  parentId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, parentTeacherId?: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
  clearError: () => void;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  role?: "child" | "parent" | "teacher";
  parentId?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Set up axios defaults
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const response = await api.get("/api/auth/me");
          if (response.data && response.data.success) {
            setUser(response.data.user);
          } else {
            throw new Error("Invalid response format");
          }
        } catch (error: any) {
          console.error("Auth check failed:", error);
          // Only set error for non-401 errors (401 is expected for invalid tokens)
          if (error.response?.status !== 401) {
            const errorMessage = error.response?.data?.message || error.message || "Authentication failed";
            setError(errorMessage);
          }
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [token]);

  const login = async (email: string, password: string, parentTeacherId?: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/api/auth/login", {
        email,
        password,
        parentTeacherId,
      });

      const { token: newToken, user: userData } = response.data;

      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(userData);
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Login failed";
      setError(errorMessage);
      // Don't throw the error, just set it in state
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/api/auth/register", userData);

      const { token: newToken, user: newUser } = response.data;

      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(newUser);
    } catch (error: any) {
      console.error("Registration error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Registration failed";
      setError(errorMessage);
      // Don't throw the error, just set it in state
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setError(null);
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    error,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
