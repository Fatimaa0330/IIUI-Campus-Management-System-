import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Keep the login after refreshing the page.
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const data = await api("/auth/me");
          setUser(data.user);
        } catch {
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    }
    checkLogin();
  }, []);

  async function login(email, password) {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Small custom hook so components can use login information easily.
export function useAuth() {
  return useContext(AuthContext);
}
