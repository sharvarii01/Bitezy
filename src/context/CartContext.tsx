'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, FoodItem, Address } from '@/types';

interface CartContextType {
  items: CartItem[];
  addItem: (food: FoodItem) => void;
  removeItem: (foodId: string) => void;
  updateQty: (foodId: string, qty: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
  deliveryFee: number;
  gst: number;
  grandTotal: number;
  deliveryAddress: Address | null;
  setDeliveryAddress: (addr: Address) => void;
}

const CartContext = createContext<CartContextType | null>(null);

const DELIVERY_FEE = 35;
const GST_RATE = 0.05; // 5%

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState<Address | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('bitezy_cart');
      if (stored) setItems(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem('bitezy_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (food: FoodItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.food.id === food.id);
      if (existing) {
        return prev.map(i => i.food.id === food.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { food, quantity: 1 }];
    });
  };

  const removeItem = (foodId: string) => {
    setItems(prev => prev.filter(i => i.food.id !== foodId));
  };

  const updateQty = (foodId: string, qty: number) => {
    if (qty <= 0) {
      removeItem(foodId);
      return;
    }
    setItems(prev => prev.map(i => i.food.id === foodId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, i) => {
    const price = i.food.discount
      ? i.food.price * (1 - i.food.discount / 100)
      : i.food.price;
    return sum + price * i.quantity;
  }, 0);

  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const gst = Math.round(total * GST_RATE);
  const grandTotal = total + deliveryFee + gst;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQty, clearCart,
      total, itemCount, deliveryFee, gst, grandTotal,
      deliveryAddress, setDeliveryAddress,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
