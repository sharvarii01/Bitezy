'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Star, ShieldAlert, Heart, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FoodItemProps {
  item: {
    id: string;
    name: string;
    description?: string;
    price: number;
    image?: string;
    isVeg: boolean;
    isNonVeg: boolean;
    isHealthy: boolean;
    isHomemade: boolean;
    availableQty: number;
    homeChef?: { id: string; kitchenName: string; rating: number; isVerified: boolean };
    restaurant?: { id: string; name: string; rating: number; isVerified: boolean };
  };
}

export default function FoodCard({ item }: FoodItemProps) {
  const { addToCart, t } = useApp();
  const [errorMsg, setErrorMsg] = useState('');
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);

  const vendorName = item.isHomemade
    ? item.homeChef?.kitchenName || 'Home Chef Kitchen'
    : item.restaurant?.name || 'Local Restaurant';

  const rating = item.isHomemade
    ? item.homeChef?.rating || 4.8
    : item.restaurant?.rating || 4.5;

  const isVerified = item.isHomemade
    ? item.homeChef?.isVerified
    : item.restaurant?.isVerified;

  const handleAddToCart = () => {
    setErrorMsg('');
    const res = addToCart(item);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not add to cart.');
      // Auto dismiss error after 4 seconds
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col bg-card rounded-2xl overflow-hidden border border-border/40 shadow-sm hover:shadow-md transition-all duration-300 premium-hover"
    >
      {/* Food Image Container */}
      <div className="relative h-48 w-full bg-muted overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400'}
          alt={item.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Veg / Non-Veg Indicator */}
        <div className="absolute top-3 left-3 z-10 flex gap-2">
          <span
            className={`flex items-center justify-center h-6 w-6 rounded-md border-2 font-bold text-xs ${
              item.isVeg
                ? 'border-emerald-600 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400'
                : 'border-rose-600 bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400'
            }`}
            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
          >
            ●
          </span>

          {item.isHealthy && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500 text-white flex items-center gap-1 shadow-sm">
              <Smile size={10} />
              {t('healthy')}
            </span>
          )}
        </div>

        {/* Favorite Icon */}
        <button
          onClick={() => setLiked(!liked)}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-sm shadow-sm hover:scale-110 transition-transform cursor-pointer"
        >
          <Heart
            size={16}
            className={liked ? 'fill-rose-500 text-rose-500' : 'text-muted-foreground'}
          />
        </button>

        {/* Homemade vs Restaurant Tag */}
        <div className="absolute bottom-3 left-3 z-10">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase shadow-sm ${
              item.isHomemade
                ? 'bg-amber-500 text-white'
                : 'bg-blue-600 text-white'
            }`}
          >
            {item.isHomemade ? t('homemadeBadge') : t('restaurantBadge')}
          </span>
        </div>
      </div>

      {/* Card Content details */}
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          {/* Vendor name and Rating */}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span className="font-semibold truncate max-w-[150px] flex items-center gap-1">
              {vendorName}
              {isVerified && (
                <span className="h-3 w-3 rounded-full bg-primary flex items-center justify-center text-[7px] text-white font-extrabold" title="Verified Vendor">
                  ✓
                </span>
              )}
            </span>
            <span className="flex items-center gap-1 font-bold text-amber-500">
              <Star size={12} className="fill-amber-500 text-amber-500" />
              {rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-bold text-base line-clamp-1 mb-1 text-foreground">
            {item.name}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px]">
            {item.description || 'No description provided.'}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
          <span className="text-lg font-black text-foreground">
            ₹{item.price.toFixed(2)}
          </span>

          <button
            onClick={handleAddToCart}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {added ? 'Added!' : t('addToCart')}
          </button>
        </div>
      </div>

      {/* Cart mix error overlay alert */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="absolute inset-x-0 bottom-0 z-20 bg-destructive p-3 text-destructive-foreground text-xs flex items-start gap-2 shadow-2xl"
          >
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Cart Conflict</p>
              <p className="text-[10px] leading-tight opacity-90">{errorMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
