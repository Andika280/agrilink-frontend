import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user") || localStorage.getItem("agrilink_user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("agrilink_user");
      localStorage.removeItem("token");
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post("/login", { email, password });
      const payload = res.data?.data || res.data;
      const token = payload?.token || payload?.access_token || res.data?.token;
      const userData = payload?.user || res.data?.user;

      if (token && userData) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);

        return {
          success: true,
          role: userData.role,
        };
      }

      return {
        success: false,
        message: res.data?.message || "Login gagal, struktur respon server tidak sesuai.",
      };
    } catch (err) {
      console.error(err);
      return {
        success: false,
        message: err.response?.data?.message || "Login gagal, periksa email & password.",
      };
    }
  };

  const updateUser = async (data) => {
    try {
      const payload = {
        name: data.name,
        no_wa: data.phone,
        phone: data.phone,
        alamat: data.alamat || user?.alamat || "",
      };

      const res = await api.put("/profil", payload);
      const updatedUser = res.data?.data ||
        res.data?.user || {
          ...user,
          name: data.name,
          no_wa: data.phone,
          phone: data.phone,
          alamat: data.alamat || user?.alamat || "",
        };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      return { success: true };
    } catch (err) {
      console.error(err);
      return {
        success: false,
        message: err.response?.data?.message || "Gagal memperbarui profil.",
      };
    }
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.warn("Logout API gagal, membersihkan sesi lokal:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("agrilink_user");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateUser,
        loading,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;