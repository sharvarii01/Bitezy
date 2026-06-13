'use client';

import React from 'react';
import Link from 'next/link';
import { Star, Clock, MapPin, BadgeCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface VendorCardProps {
  vendor: {
    id: string;
    name?: string;
    kitchenName?: string;
    bio?: string;
    rating: number;
    isVerified: boolean;
    isAvailable: boolean;
    availabilityStart?: string;
    availabilityEnd?: string;
    cuisineType?: string[];
    specialties?: string[];
    kitchenPhotos?: string[];
    address?: string;
  };
  type: 'chef' | 'restaurant';
}

export default function VendorCard({ vendor, type }: VendorCardProps) {
  const isChef = type === 'chef';
  const name = isChef ? vendor.kitchenName || 'Home Kitchen' : vendor.name || 'Restaurant';
  const specialtiesList = isChef ? vendor.specialties || [] : vendor.cuisineType || [];
  const linkPath = isChef ? `/chef/${vendor.id}` : `/restaurant/${vendor.id}`;

  const image = isChef && vendor.kitchenPhotos && vendor.kitchenPhotos.length > 0
    ? vendor.kitchenPhotos[0]
    : 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400'; // fallback kitchen/restaurant photo

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-card rounded-2xl overflow-hidden border border-border/40 card-shadow premium-hover flex flex-col justify-between"
    >
      <div>
        {/* Banner image */}
        <div className="relative h-40 w-full bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />

          {/* Badges on banner */}
          <div className="absolute top-3 right-3 flex gap-1">
            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase text-white shadow ${isChef ? 'bg-amber-500' : 'bg-blue-600'}`}>
              {isChef ? 'Home Chef' : 'Restaurant'}
            </span>
          </div>

          {!vendor.isAvailable && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
              <span className="text-white text-xs font-black tracking-widest uppercase bg-red-600 px-3 py-1 rounded-full shadow-md">
                Closed Now
              </span>
            </div>
          )}
        </div>

        {/* Content details */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <h3 className="font-extrabold text-base text-foreground line-clamp-1">
              {name}
            </h3>
            {vendor.isVerified && (
              <BadgeCheck size={18} className="text-primary fill-primary/10 shrink-0" />
            )}
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px] mb-3">
            {vendor.bio || vendor.address || 'Delivering premium fresh flavors near your locality.'}
          </p>

          {/* Specialties list */}
          {specialtiesList.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {specialtiesList.slice(0, 3).map((spec, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-semibold"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer metadata */}
      <div className="p-4 pt-0">
        <div className="pt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1 font-bold text-amber-500">
            <Star size={14} className="fill-amber-500 text-amber-500" />
            {vendor.rating ? vendor.rating.toFixed(1) : '5.0'}
          </span>

          {isChef && vendor.availabilityStart && (
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {vendor.availabilityStart} - {vendor.availabilityEnd}
            </span>
          )}

          {!isChef && (
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              Fast Delivery
            </span>
          )}
        </div>

        <Link
          href={linkPath}
          className="mt-3 block text-center w-full py-2 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
        >
          View Menu
        </Link>
      </div>
    </motion.div>
  );
}
