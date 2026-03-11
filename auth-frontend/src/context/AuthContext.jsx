import { createContext, useState } from "react";
import api from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (token, role) => {
    localStorage.setItem("accessToken", token);
    localStorage.setItem("role", role);
    setUser({ role });
  };

 const logout = async () => {
  // 🔒 PRODUCTION-READY: Refresh token is in HTTPOnly cookie
  // No need to send it in request body - browser sends it automatically
  try {
    await api.post("/auth/logout");
  } catch (e) {
    console.warn("Logout failed on server");
  }

  // Clear localStorage (HTTPOnly cookie cleared by backend)
  localStorage.clear();
  window.location.href = "/login";
};

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
