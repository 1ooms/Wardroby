"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shirt, LayoutDashboard, Component, LogOut, Sun, Moon, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function AppSidebar() {
  const pathname = usePathname();
  const { user, displayUser, loading, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [loginUrl, setLoginUrl] = useState("/login");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;
    
    if (hostname.startsWith('app.')) {
      setLoginUrl(`${protocol}//${hostname.replace('app.', '')}${port}/login`);
    } else {
      setLoginUrl('/login');
    }
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Wardrobe", href: "/wardrobe", icon: Shirt },
    { name: "Outfits", href: "/outfits", icon: Component },
  ];

  return (
    <>
      {/* Mobile Top Navigation */}
      <div className="md:hidden flex items-center justify-between h-16 px-4 border-b-2 border-wardrobe-muted/20 bg-wardrobe-bg sticky top-0 z-40">
        <Link href="/" className="flex items-center group">
          <div className="w-8 h-8 bg-wardrobe-primary flex items-center justify-center text-white mr-3 group-hover:bg-wardrobe-primary-hover transition-colors">
            <Shirt size={16} />
          </div>
          <span className="font-bold text-lg tracking-tight text-wardrobe-primary uppercase tracking-widest">
            Wardroby
          </span>
        </Link>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-wardrobe-secondary hover:text-wardrobe-primary transition-colors"
          aria-label="Toggle mobile menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar (Desktop & Mobile Drawer) */}
      <aside 
        className={`fixed md:sticky top-0 left-0 z-50 h-[100dvh] w-64 border-r-2 border-wardrobe-muted/20 bg-wardrobe-bg flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 hidden md:flex items-center px-6 border-b-2 border-wardrobe-muted/20">
          <Link href="/" className="flex items-center group">
            <div className="w-8 h-8 bg-wardrobe-primary flex items-center justify-center text-white mr-3 group-hover:bg-wardrobe-primary-hover transition-colors">
              <Shirt size={16} />
            </div>
            <span className="font-bold text-lg tracking-tight text-wardrobe-primary uppercase tracking-widest">
              Wardroby
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (pathname === '/' && item.href === '/dashboard');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-md transition-colors ${
                  isActive 
                    ? "bg-wardrobe-primary text-wardrobe-bg font-medium" 
                    : "text-wardrobe-secondary hover:bg-wardrobe-muted/10 hover:text-wardrobe-primary"
                }`}
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t-2 border-wardrobe-muted/20 space-y-4 bg-wardrobe-bg">
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex w-full items-center space-x-3 px-4 py-3 rounded-md text-wardrobe-secondary hover:bg-wardrobe-muted/10 hover:text-wardrobe-primary transition-colors"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              <span>Toggle Theme</span>
            </button>
          )}
          
          {loading && !displayUser ? (
            <div className="flex items-center justify-center px-4 py-4">
              <div className="w-6 h-6 rounded-full border-2 border-wardrobe-muted/20 border-t-wardrobe-primary animate-spin"></div>
            </div>
          ) : displayUser ? (
            <div className="flex items-center justify-between px-4 py-2">
              <div className="flex items-center space-x-2 overflow-hidden">
                {displayUser.photoURL ? (
                  <img src={displayUser.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-wardrobe-muted/50 flex-shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-wardrobe-primary text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {displayUser.displayName ? displayUser.displayName.charAt(0).toUpperCase() : displayUser.email?.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-sm font-medium text-wardrobe-primary truncate">
                  {displayUser.displayName || displayUser.email?.split('@')[0]}
                </span>
              </div>
              <button 
                onClick={logout}
                className="p-2 text-wardrobe-secondary hover:text-wardrobe-primary hover:bg-wardrobe-muted/10 transition-colors rounded-md flex-shrink-0"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="px-4 py-2 text-sm text-wardrobe-secondary">
              <p className="mb-2">You are using Wardroby without an account.</p>
              <a href={loginUrl} className="text-wardrobe-primary font-semibold hover:underline">
                Log in to save your wardrobe
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
