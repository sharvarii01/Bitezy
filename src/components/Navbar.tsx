'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ShoppingCart, Sun, Moon, Globe, User, LogOut, Menu, X, UtensilsCrossed } from 'lucide-react';

export default function Navbar() {
  const { language, setLanguage, theme, toggleTheme, user, setUser, cart, t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/me', { method: 'DELETE' });
      if (res.ok) {
        setUser(null);
        window.location.href = '/';
      }
    } catch (e) {
      console.error('Logout error', e);
    }
  };

  const getDashboardLink = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return '/dashboard/admin';
      case 'HOME_CHEF':
        return '/dashboard/chef';
      case 'RESTAURANT_OWNER':
        return '/dashboard/restaurant';
      case 'DELIVERY_PARTNER':
        return '/dashboard/delivery';
      default:
        return '/';
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-border/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-xl brand-gradient flex items-center justify-center text-white shadow-md">
                <UtensilsCrossed size={20} />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-gradient">
                Bitezy
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
              {t('discover')}
            </Link>

            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/80 text-sm font-medium hover:bg-muted transition-colors cursor-pointer"
              >
                <Globe size={16} />
                <span className="uppercase">{language}</span>
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-32 rounded-lg border border-border bg-card p-1 shadow-lg z-50">
                  <button
                    onClick={() => { setLanguage('en'); setLangMenuOpen(false); }}
                    className="w-full text-left px-3 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
                  >
                    English
                  </button>
                  <button
                    onClick={() => { setLanguage('hi'); setLangMenuOpen(false); }}
                    className="w-full text-left px-3 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
                  >
                    हिन्दी
                  </button>
                  <button
                    onClick={() => { setLanguage('mr'); setLangMenuOpen(false); }}
                    className="w-full text-left px-3 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
                  >
                    मराठी
                  </button>
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-border/80 hover:bg-muted text-foreground transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Cart Icon */}
            <Link href="/cart" className="relative p-2 rounded-lg border border-border/80 hover:bg-muted transition-colors">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center animate-pulse-glow">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Account Controls */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium hover:bg-primary/20 transition-colors cursor-pointer"
                >
                  <User size={16} className="text-primary" />
                  <span className="max-w-[120px] truncate text-primary">{user.name}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-card p-1 shadow-lg z-50">
                    <Link
                      href={getDashboardLink(user.role)}
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full block text-left px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors font-medium text-primary"
                    >
                      {t('dashboard')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 text-left px-3 py-2 rounded-md text-sm hover:bg-destructive/10 text-destructive transition-colors font-medium cursor-pointer"
                    >
                      <LogOut size={14} />
                      {t('logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-md transition-all duration-200"
              >
                {t('login')}
              </Link>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-4">
            <Link href="/cart" className="relative p-2 rounded-lg border border-border/80 text-foreground">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-foreground"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-border/40 p-4 space-y-4">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-muted text-sm font-medium"
            >
              {t('discover')}
            </Link>
          </div>

          <div className="border-t border-border/40 my-2 pt-2 flex items-center justify-between">
            {/* Language Selector in Mobile */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded text-xs font-bold ${language === 'en' ? 'bg-primary text-white' : 'border'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 rounded text-xs font-bold ${language === 'hi' ? 'bg-primary text-white' : 'border'}`}
              >
                HI
              </button>
              <button
                onClick={() => setLanguage('mr')}
                className={`px-2 py-1 rounded text-xs font-bold ${language === 'mr' ? 'bg-primary text-white' : 'border'}`}
              >
                MR
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-border/80 text-foreground"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>

          <div className="border-t border-border/40 my-2 pt-2">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-1.5 text-xs text-muted-foreground">
                  Logged in as <span className="font-semibold text-foreground">{user.name}</span>
                </div>
                <Link
                  href={getDashboardLink(user.role)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full block text-center px-3 py-2 rounded-md text-sm bg-primary/10 text-primary font-medium"
                >
                  {t('dashboard')}
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full block text-center px-3 py-2 rounded-md text-sm bg-destructive/10 text-destructive font-medium cursor-pointer"
                >
                  {t('logout')}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full block text-center px-3 py-2 rounded-md text-sm bg-primary text-white font-medium"
              >
                {t('login')}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
