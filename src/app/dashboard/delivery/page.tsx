'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/context/AppContext';
import { Bike, ToggleLeft, ToggleRight, Landmark, Navigation, MapPin, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DeliveryDashboard() {
  const router = useRouter();
  const { user, t } = useApp();
  const [partner, setPartner] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!user) return;
    try {
      const partnerRes = await fetch(`/api/delivery?userId=${user.id}`);
      const partnerData = await partnerRes.json();
      setPartner(partnerData);

      const ordersRes = await fetch('/api/orders');
      const ordersData = await ordersRes.json();
      setOrders(ordersData);
      setLoading(false);
    } catch (e) {
      console.error('Error loading delivery dashboard', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'DELIVERY_PARTNER') {
      router.push('/login');
    } else {
      loadDashboardData();
    }
  }, [user]);

  const toggleOnline = async () => {
    if (!partner) return;
    try {
      const res = await fetch('/api/delivery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOnline: !partner.isOnline }),
      });
      if (res.ok) loadDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const claimOrder = async (orderId: string) => {
    if (!partner) return;
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: 'PREPARING', deliveryPartnerId: partner.id }),
      });
      if (res.ok) loadDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const deliverOrder = async (orderId: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: 'DELIVERED' }),
      });
      if (res.ok) loadDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !partner) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  // Active accepted deliveries assigned to this rider
  const activeDeliveries = orders.filter((o) => o.deliveryPartnerId === partner.id && o.status !== 'DELIVERED');
  // Pending orders in the area waiting for a rider
  const availableOrders = orders.filter((o) => !o.deliveryPartnerId && o.status === 'ACCEPTED');

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-8 flex-grow w-full space-y-8">
        {/* Header card details */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border/40 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 shadow-inner animate-pulse">
              <Bike size={32} />
            </div>
            <div>
              <h1 className="text-xl font-black text-foreground">{user.name}</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Vehicle Type: {partner.vehicleType} | License: {partner.licenseNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs text-muted-foreground block">Online Delivery Status</span>
              <span className="text-xs font-bold text-foreground">
                {partner.isOnline ? 'Online & Active' : 'Offline & Paused'}
              </span>
            </div>
            <button onClick={toggleOnline} className="cursor-pointer">
              {partner.isOnline ? (
                <ToggleRight size={48} className="text-emerald-500" />
              ) : (
                <ToggleLeft size={48} className="text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Dashboard layouts grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Active Work Delivery Job */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <Navigation size={18} className="text-primary animate-bounce" />
                Active Delivery Job
              </h2>

              {activeDeliveries.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground bg-muted/40 rounded-2xl">
                  No active deliveries. Set your status to online and claim jobs below.
                </div>
              ) : (
                <div className="space-y-4">
                  {activeDeliveries.map((order) => (
                    <div key={order.id} className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-foreground">{order.orderNumber}</span>
                        <span className="px-2.5 py-0.5 bg-primary/20 text-primary rounded-full font-black text-[10px]">
                          {order.status}
                        </span>
                      </div>

                      {/* Map Pins */}
                      <div className="space-y-2 text-xs">
                        <div className="flex items-start gap-2">
                          <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-foreground block">Pickup Kitchen</span>
                            <span className="text-muted-foreground">
                              {order.homeChefId ? order.homeChef?.kitchenName : order.restaurant?.name}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-foreground block">Drop Destination</span>
                            <span className="text-muted-foreground">
                              {order.deliveryAddress?.addressLine}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border/40 flex justify-between items-center">
                        <span className="text-xs font-black text-foreground">Earnings: ₹{order.deliveryFee + 25}</span>
                        <button
                          onClick={() => deliverOrder(order.id)}
                          className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow cursor-pointer"
                        >
                          Mark as Delivered
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Available claims list */}
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 text-foreground">
                Available Delivery Jobs in Your Area
              </h2>

              {!partner.isOnline ? (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  You are currently offline. Toggle online status to search for jobs.
                </div>
              ) : availableOrders.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  No pending delivery requests in your radius.
                </div>
              ) : (
                <div className="space-y-4">
                  {availableOrders.map((order) => (
                    <div key={order.id} className="p-4 rounded-xl border border-border/80 bg-muted/30 flex justify-between items-center">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-foreground">{order.orderNumber}</h4>
                        <p className="text-[10px] text-muted-foreground">
                          From: {order.homeChefId ? order.homeChef?.kitchenName : order.restaurant?.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate max-w-[280px]">
                          To: {order.deliveryAddress?.addressLine}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-primary block">₹{order.deliveryFee + 25}</span>
                        <button
                          onClick={() => claimOrder(order.id)}
                          className="mt-2 px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-lg cursor-pointer shadow"
                        >
                          Claim Job
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column details */}
          <div className="space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <Landmark size={18} className="text-emerald-500" />
                Earnings Wallet
              </h2>
              <div className="text-center py-6 bg-muted/40 rounded-2xl">
                <span className="text-[10px] text-muted-foreground uppercase block"> RIDER BALANCE </span>
                <span className="text-3xl font-black text-foreground">₹{user.wallet?.balance || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
