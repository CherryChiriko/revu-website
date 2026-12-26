// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import AuthModal from "../components/modals/AuthModal";
import { supabase } from "../lib/supabase";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("signup");
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  const openLogin = () => {
    setMode("login");
    setIsOpen(true);
  };

  const openSignup = () => {
    setMode("signup");
    setIsOpen(true);
  };

  const closeModal = () => setIsOpen(false);

  // "local" keeps the user signed in on their other devices and in the app
  const logout = () => supabase.auth.signOut({ scope: "local" });

  return (
    <AuthContext.Provider
      value={{
        user,
        isOpen,
        mode,
        openLogin,
        openSignup,
        closeModal,
        logout,
      }}
    >
      {children}
      {/* Modal renders globally here so no parent needs to render it manually */}
      <AuthModal isOpen={isOpen} onClose={closeModal} initialMode={mode} />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
