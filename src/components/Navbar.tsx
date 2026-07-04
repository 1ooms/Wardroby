"use client";

import Link from 'next/link';
import { Shirt, User, Menu, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="border-b-2 border-wardrobe-muted/20 bg-wardrobe-bg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/" className="flex-shrink-0 flex items-center group">
              {/* Modular square logo container */}
              <div className="w-10 h-10 bg-wardrobe-primary flex items-center justify-center text-white mr-3 group-hover:bg-wardrobe-primary-hover transition-colors">
                <Shirt size={20} />
              </div>
              <span className="font-bold text-xl tracking-tight text-wardrobe-primary uppercase tracking-widest">
                Wardroby
              </span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-wardrobe-secondary hover:text-wardrobe-primary hover:bg-wardrobe-muted/10 transition-colors rounded-md"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            )}

            {loading ? (
              <div className="w-8 h-8 rounded-full border-2 border-wardrobe-muted/20 border-t-wardrobe-primary animate-spin"></div>
            ) : user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-wardrobe-muted/50" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-wardrobe-primary text-white flex items-center justify-center text-sm font-bold">
                      {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-wardrobe-primary hidden sm:block">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                </div>
                <button 
                  onClick={logout}
                  className="p-2 text-wardrobe-secondary hover:text-wardrobe-primary hover:bg-wardrobe-muted/10 transition-colors rounded-md"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link href="/login" className="flex items-center space-x-2 p-2 text-wardrobe-secondary hover:text-wardrobe-primary hover:bg-wardrobe-muted/10 transition-colors rounded-md">
                <User size={20} />
                <span className="font-medium hidden sm:block">Login</span>
              </Link>
            )}
            <button className="p-2 text-wardrobe-secondary hover:text-wardrobe-primary hover:bg-wardrobe-muted/10 transition-colors sm:hidden rounded-md">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
