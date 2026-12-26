import { createContext, useContext, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("foodshare_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [ngo, setNgo] = useState(() => {
    const saved = localStorage.getItem("foodshare_ngo");
    return saved ? JSON.parse(saved) : null;
  });

  function saveSession(data) {
    localStorage.setItem("foodshare_token", data.token);
    localStorage.setItem("foodshare_user", JSON.stringify(data.user));
    if (data.ngo) {
      localStorage.setItem("foodshare_ngo", JSON.stringify(data.ngo));
    } else {
      localStorage.removeItem("foodshare_ngo");
    }
    setUser(data.user);
    setNgo(data.ngo || null);
  }

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    saveSession(data);
    return data;
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    saveSession(data);
    return data;
  }

  function logout() {
    localStorage.removeItem("foodshare_token");
    localStorage.removeItem("foodshare_user");
    localStorage.removeItem("foodshare_ngo");
    setUser(null);
    setNgo(null);
  }

  function updateLocalUser(updatedUser, updatedNgo) {
    if (updatedUser) {
      localStorage.setItem("foodshare_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
    if (updatedNgo !== undefined) {
      if (updatedNgo) {
        localStorage.setItem("foodshare_ngo", JSON.stringify(updatedNgo));
      } else {
        localStorage.removeItem("foodshare_ngo");
      }
      setNgo(updatedNgo);
    }
  }

  return (
    <AuthContext.Provider value={{ user, ngo, login, register, logout, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}