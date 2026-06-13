'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from '@/lib/translations';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  isHomemade: boolean;
  homeChefId?: string;
  restaurantId?: string;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: any;
  setUser: (user: any) => void;
  cart: CartItem[];
  addToCart: (item: any) => { success: boolean; error?: string };
  removeFromCart: (itemId: string) => void;
  updateCartQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load state on mount
  useEffect(() => {
    // Language
    const savedLang = localStorage.getItem('bitezy_lang') as Language;
    if (savedLang) setLanguageState(savedLang);

    // Theme
    const savedTheme = localStorage.getItem('bitezy_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'dark') document.documentElement.classList.add('dark');
    } else {
      // Default to light
      document.documentElement.classList.remove('dark');
    }

    // Cart
    const savedCart = localStorage.getItem('bitezy_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }

    // Load active user session from API
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        }
      })
      .catch(() => {
        setUser(null);
      });
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('bitezy_lang', lang);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('bitezy_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const addToCart = (item: any) => {
    // Validate vendor consistency (cart items must belong to the same kitchen or restaurant)
    if (cart.length > 0) {
      const first = cart[0];
      const vendorId1 = first.isHomemade ? first.homeChefId : first.restaurantId;
      const vendorId2 = item.isHomemade ? item.homeChefId : item.restaurantId;

      if (vendorId1 !== vendorId2) {
        return { 
          success: false, 
          error: 'Your cart contains items from another kitchen/restaurant. Clear your cart to add this item.' 
        };
      }
    }

    const existingIndex = cart.findIndex((i) => i.id === item.id);
    let nextCart = [...cart];

    if (existingIndex > -1) {
      nextCart[existingIndex].quantity += 1;
    } else {
      nextCart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
        isHomemade: item.isHomemade,
        homeChefId: item.homeChefId,
        restaurantId: item.restaurantId,
      });
    }

    setCart(nextCart);
    localStorage.setItem('bitezy_cart', JSON.stringify(nextCart));
    return { success: true };
  };

  const removeFromCart = (itemId: string) => {
    const nextCart = cart.filter((i) => i.id !== itemId);
    setCart(nextCart);
    localStorage.setItem('bitezy_cart', JSON.stringify(nextCart));
  };

  const updateCartQty = (itemId: string, qty: number) => {
    let nextCart = cart.map((i) => {
      if (i.id === itemId) {
        return { ...i, quantity: Math.max(1, qty) };
      }
      return i;
    });
    setCart(nextCart);
    localStorage.setItem('bitezy_cart', JSON.stringify(nextCart));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('bitezy_cart');
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        user,
        setUser,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
