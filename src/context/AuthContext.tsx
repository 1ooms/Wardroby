"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { setSharedAuthCookie, getSharedAuthCookie } from "@/lib/cookieAuth";
import { syncLocalDataToFirebase } from "@/lib/services/syncService";

interface DisplayUser {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

interface AuthContextType {
  user: User | null;
  displayUser: DisplayUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  displayUser: null,
  loading: true,
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [displayUser, setDisplayUser] = useState<DisplayUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check cookie immediately for faster UI hydration
    const shared = getSharedAuthCookie();
    if (shared && !user) {
      setDisplayUser(shared);
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        const u = {
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL
        };
        setDisplayUser(u);
        setSharedAuthCookie(u);
        
        // Trigger offline-to-online sync
        syncLocalDataToFirebase(currentUser.uid).catch(console.error);
      } else {
        // If Firebase is null but cookie exists, we are likely on marketing site
        // If they explicitly logged out, the logout function handles cookie clearing
        const sharedCookie = getSharedAuthCookie();
        if (!sharedCookie) {
          setDisplayUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const logout = async () => {
    try {
      setSharedAuthCookie(null);
      setDisplayUser(null);
      await signOut(auth);
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, displayUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
