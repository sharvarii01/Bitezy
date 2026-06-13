'use client';

import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { MapPin, Bike, Utensils, CheckCircle } from 'lucide-react';

interface MapSimulatorProps {
  chefCoordinates?: { lat: number; lng: number };
  customerAddress?: string;
  status: string;
  orderNumber: string;
}

export default function MapSimulator({ customerAddress, status, orderNumber }: MapSimulatorProps) {
  const [eta, setEta] = useState(24);
  const [distance, setDistance] = useState(2.8);
  const [deliveryStarted, setDeliveryStarted] = useState(false);
  const [progress, setProgress] = useState(0);

  // Animate delivery progress when order goes out for delivery
  useEffect(() => {
    if (status === 'OUT_FOR_DELIVERY') {
      setDeliveryStarted(true);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          // Reduce ETA and distance as progress advances
          setEta(Math.max(1, Math.round(24 - (24 * (prev + 5)) / 100)));
          setDistance(parseFloat(Math.max(0.1, 2.8 - (2.8 * (prev + 5)) / 100).toFixed(2)));
          return prev + 5;
        });
      }, 2500);

      return () => clearInterval(interval);
    } else if (status === 'DELIVERED') {
      setProgress(100);
      setEta(0);
      setDistance(0);
      setDeliveryStarted(true);
    } else {
      setProgress(0);
      setEta(24);
      setDistance(2.8);
      setDeliveryStarted(false);
    }
  }, [status]);

  // Compute animated coordinates along a bezier curve route
  // SVG coordinates:
  // Kitchen: (60, 180)
  // Customer: (340, 60)
  // Curve control point: (200, 240)
  // Quadratic bezier calculation for coordinate tracking
  const getBezierPoint = (t: number) => {
    const p0 = { x: 60, y: 180 };
    const p1 = { x: 200, y: 240 };
    const p2 = { x: 340, y: 60 };

    const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
    const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
    return { x, y };
  };

  const bikePos = getBezierPoint(progress / 100);

  return (
    <div className="bg-card rounded-2xl border border-border/40 overflow-hidden shadow-md flex flex-col md:flex-row">
      {/* 1. Map Canvas Section */}
      <div className="relative flex-1 bg-slate-100 dark:bg-slate-900 h-64 md:h-80 overflow-hidden flex items-center justify-center">
        {/* Mock Map Grid lines */}
        <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 opacity-20 pointer-events-none">
          {Array.from({ length: 64 }).map((_, i) => (
            <div key={i} className="border-t border-l border-foreground/30"></div>
          ))}
        </div>

        {/* SVG Route Visualization */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="none">
          {/* Main Delivery Route path line */}
          <path
            d="M 60,180 Q 200,240 340,60"
            fill="none"
            stroke="url(#route-gradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="8 6"
            className={status === 'OUT_FOR_DELIVERY' ? 'animate-[dash_20s_linear_infinite]' : ''}
          />
          <style>{`
            @keyframes dash {
              to {
                stroke-dashoffset: -100;
              }
            }
          `}</style>
          
          <defs>
            <linearGradient id="route-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--accent))" />
            </linearGradient>
          </defs>

          {/* Kitchen Hub Marker */}
          <g transform="translate(60, 180)">
            <circle r="14" className="fill-primary/20 stroke-primary stroke-2 animate-ping" />
            <circle r="8" className="fill-primary" />
          </g>

          {/* Customer House Marker */}
          <g transform="translate(340, 60)">
            <circle r="14" className="fill-emerald-500/20 stroke-emerald-500 stroke-2 animate-ping" />
            <circle r="8" className="fill-emerald-500" />
          </g>

          {/* Animated Delivery Rider Icon */}
          {deliveryStarted && progress < 100 && (
            <g transform={`translate(${bikePos.x}, ${bikePos.y})`}>
              <circle r="12" className="fill-amber-500 shadow-md stroke-white stroke-2" />
            </g>
          )}
        </svg>

        {/* Floating marker tags */}
        <div className="absolute top-1/2 left-[30px] -translate-y-[60px] glass px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 shadow">
          <Utensils size={10} className="text-primary" />
          Kitchen Hub
        </div>

        <div className="absolute top-[30px] right-[30px] glass px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 shadow">
          <MapPin size={10} className="text-emerald-500" />
          Dest
        </div>

        {/* Live Rider Indicator overlay */}
        {deliveryStarted && progress < 100 && (
          <div
            className="absolute glass px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 shadow transition-all duration-300"
            style={{ left: `${(bikePos.x / 400) * 100}%`, top: `${(bikePos.y / 300) * 100 - 15}%` }}
          >
            <Bike size={12} className="text-amber-500 animate-bounce" />
            Rider
          </div>
        )}
      </div>

      {/* 2. Order Metadata Info panel */}
      <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-border/40 p-5 flex flex-col justify-between">
        <div>
          <span className="text-[10px] uppercase font-black tracking-widest text-primary">
            Order #{orderNumber}
          </span>
          <h3 className="font-extrabold text-lg mt-1 text-foreground">
            {status === 'PENDING' && 'Waiting for Approval'}
            {status === 'ACCEPTED' && 'Order Confirmed'}
            {status === 'PREPARING' && 'Food is Cooking...'}
            {status === 'OUT_FOR_DELIVERY' && 'Rider on the Way!'}
            {status === 'DELIVERED' && 'Delivered successfully'}
            {status === 'CANCELLED' && 'Order Cancelled'}
          </h3>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            {status === 'PENDING' && 'The chef is reviewing your order details. Hang tight!'}
            {status === 'ACCEPTED' && 'The kitchen team has accepted your order. Prep starting shortly.'}
            {status === 'PREPARING' && 'Fresh ingredients are being chopped and cooked with love.'}
            {status === 'OUT_FOR_DELIVERY' && `The delivery partner is speeding towards ${customerAddress || 'your address'}.`}
            {status === 'DELIVERED' && 'Your hot meal has reached your doorstep. Bon appétit!'}
            {status === 'CANCELLED' && 'This order was cancelled by the vendor or platform.'}
          </p>
        </div>

        {status !== 'CANCELLED' && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-xl">
                <span className="text-[10px] text-muted-foreground block">EST. TIME</span>
                <span className="text-base font-black text-foreground">
                  {status === 'DELIVERED' ? '0 mins' : `${eta} mins`}
                </span>
              </div>
              <div className="p-3 bg-muted rounded-xl">
                <span className="text-[10px] text-muted-foreground block">DISTANCE</span>
                <span className="text-base font-black text-foreground">
                  {status === 'DELIVERED' ? '0 km' : `${distance} km`}
                </span>
              </div>
            </div>

            {/* Step Track Timeline */}
            <div className="pt-2">
              <div className="flex items-center gap-2">
                {status === 'DELIVERED' ? (
                  <CheckCircle size={16} className="text-emerald-500 fill-emerald-500/10" />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                )}
                <span className="text-xs font-semibold text-foreground">
                  {status === 'PENDING' && 'Awaiting Confirmation'}
                  {status === 'ACCEPTED' && 'Accepted'}
                  {status === 'PREPARING' && 'Preparing Meal'}
                  {status === 'OUT_FOR_DELIVERY' && `En-route (${progress}% completed)`}
                  {status === 'DELIVERED' && 'Order Received'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
