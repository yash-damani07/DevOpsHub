
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether a valid login session already exists.
  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("devopshub_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("devopshub_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Register a new user.
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    const token = response.data.token;

    localStorage.setItem("devopshub_token", token);
    setUser(response.data.user);

    return response.data;
  };

  // Login an existing user.
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const token = response.data.token;

    localStorage.setItem("devopshub_token", token);
    setUser(response.data.user);

    return response.data;
  };

  // Logout the current user.
  const logout = () => {
    localStorage.removeItem("devopshub_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for accessing authentication.
export const useAuth = () => {
  return useContext(AuthContext);
};
