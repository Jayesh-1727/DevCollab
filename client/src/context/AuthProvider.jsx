import { useState } from "react";
import { AuthContext } from "./AuthContext";
import API from "../services/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  // ================= LOGIN =================
  const login = async (email, password) => {
    const { data } = await API.post("/auth/login", {
      email,
      password,
    });

    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  };

  // ================= REGISTER =================
  const register = async (name, email, password) => {
    await API.post("/auth/register", {
      name,
      email,
      password,
    });
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
