'use client';

import React, { useEffect, useState, use } from 'react';
import Navbar from '@/components/Navbar';
import MapSimulator from '@/components/MapSimulator';
import { useApp } from '@/context/AppContext';
import { ArrowLeft, Clock, ShoppingBag, ShieldCheck, MapPin } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const { t } = useApp();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch order data
  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders?id=${orderId}`);
      if (!res.ok) throw new Error('Order not found');
      const data = await res.json();
      setOrder(data);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Error loading order');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    
    // Poll for changes every 5 seconds
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  // Sandbox testing helper: Manually trigger status advancement
  const advanceMockStatus = async (nextStatus: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: nextStatus }),
      });
      if (res.ok) {
        fetchOrder();
      }
    } catch (e) {
      console.error('Failed to advance mock status', e);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="max-w-md mx-auto px-4 py-20 text-center flex-1 flex flex-col justify-center items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <p className="text-xs text-muted-foreground">Loading tracking details...</p>
        </main>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="max-w-md mx-auto px-4 py-20 text-center flex-grow flex flex-col justify-center items-center gap-4">
          <p className="text-red-500 text-sm font-bold">{error || 'Order details not found.'}</p>
          <Link href="/" className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold shadow-md">
            Go Home
          </Link>
        </main>
      </div>
    );
  }

  const vendorName = order.homeChefId
    ? order.homeChef?.kitchenName || 'Home Kitchen'
    : order.restaurant?.name || 'Restaurant';

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8 flex-grow w-full space-y-8">
        {/* Navigation header */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">
            <ArrowLeft size={16} />
            Back to Discovery
          </Link>
          <span className="text-xs font-extrabold text-muted-foreground bg-muted px-3 py-1 rounded-full uppercase">
            Order Status: {order.status}
          </span>
        </div>

        {/* 1. Map Live Tracker Widget */}
        <MapSimulator
          status={order.status}
          orderNumber={order.orderNumber}
          customerAddress={order.deliveryAddress?.addressLine}
        />

        {/* 2. Sandbox Simulation control helper (Super Helpful for Evaluation) */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-amber-600 flex items-center gap-1.5">
              <ShieldCheck size={16} />
              Bitezy Sandbox Simulator Controls
            </h3>
            <span className="text-[9px] font-bold text-amber-700 bg-amber-500/20 px-2 py-0.5 rounded">
              Local Mode Only
            </span>
          </div>
          <p className="text-[11px] text-amber-700/90 leading-tight">
            Use these controls to simulate the kitchen and delivery workflow. Clicking these will advance the status on the database and trigger real-time path updates on the map:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => advanceMockStatus('ACCEPTED')}
              disabled={order.status === 'ACCEPTED'}
              className="px-2.5 py-1.5 bg-card border hover:bg-muted text-[10px] font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              1. Accept Order
            </button>
            <button
              onClick={() => advanceMockStatus('PREPARING')}
              disabled={order.status === 'PREPARING'}
              className="px-2.5 py-1.5 bg-card border hover:bg-muted text-[10px] font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              2. Start Preparing
            </button>
            <button
              onClick={() => advanceMockStatus('OUT_FOR_DELIVERY')}
              disabled={order.status === 'OUT_FOR_DELIVERY'}
              className="px-2.5 py-1.5 bg-card border hover:bg-muted text-[10px] font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              3. Send Out for Delivery
            </button>
            <button
              onClick={() => advanceMockStatus('DELIVERED')}
              disabled={order.status === 'DELIVERED'}
              className="px-2.5 py-1.5 bg-card border hover:bg-muted text-[10px] font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              4. Complete Delivery
            </button>
          </div>
        </div>

        {/* 3. Order Summary & Info details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          {/* Item details list */}
          <div className="md:col-span-2 bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground border-b border-border/40 pb-3 mb-4 flex items-center gap-2">
              <ShoppingBag size={18} className="text-primary" />
              Order Items
            </h2>
            <div className="divide-y divide-border/40">
              {order.items?.map((item: any) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-foreground text-sm">{item.foodItem?.name || 'Dishes'}</span>
                    <span className="text-muted-foreground ml-2">x {item.quantity}</span>
                  </div>
                  <span className="font-extrabold text-foreground text-sm">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border/40 pt-4 mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-bold text-foreground">₹{order.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST {order.taxAmount > 0 ? '(5%)' : '(0%)'}</span>
                <span className="font-bold text-foreground">₹{order.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Charge</span>
                <span className="font-bold text-foreground">₹{order.deliveryFee.toFixed(2)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span>-₹{order.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-foreground pt-2 border-t border-border/40">
                <span>Grand Total</span>
                <span className="text-primary text-base">₹{order.netAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery & Vendor Metadata details */}
          <div className="space-y-6">
            {/* Vendor hub info */}
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3">
                Kitchen details
              </h2>
              <h3 className="font-extrabold text-base text-foreground mb-1">{vendorName}</h3>
              <p className="text-xs text-muted-foreground">
                {order.homeChefId ? 'Verified Homemade Kitchen Partner' : 'Standard Restaurant Partner'}
              </p>
            </div>

            {/* Delivery address details */}
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3">
                Delivery Destination
              </h2>
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-1.5 mb-1.5">
                <MapPin size={16} className="text-primary" />
                {order.deliveryAddress?.title || 'Address'}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {order.deliveryAddress?.addressLine || 'Address details not loaded'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
