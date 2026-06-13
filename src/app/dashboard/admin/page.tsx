'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/context/AppContext';
import { ShieldAlert, Users, ShoppingBag, Percent, BadgeCheck, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, t } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');

  const loadAdminData = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/admin/verify');
      const resData = await res.json();
      setData(resData);
      setLoading(false);
    } catch (e) {
      console.error('Error loading admin dashboard data', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      router.push('/login');
    } else {
      loadAdminData();
    }
  }, [user]);

  const handleVerify = async (homeChefId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homeChefId, status, notes }),
      });
      if (res.ok) {
        setNotes('');
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  const { pending, stats } = data;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8 flex-grow w-full space-y-8">
        <div className="bg-card border border-border/40 p-6 rounded-2xl shadow-sm">
          <h1 className="text-xl font-black text-foreground">Bitezy Platform Administrator Control Panel</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Approve vendor kitchens, view platform transaction commissions, and inspect registrations.</p>
        </div>

        {/* Stats Summary Widgets Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border/40 p-4 rounded-xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Users size={20} />
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">CUSTOMERS</span>
              <span className="text-base font-black text-foreground">{stats.customers}</span>
            </div>
          </div>

          <div className="bg-card border border-border/40 p-4 rounded-xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Users size={20} />
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">HOME KITCHENS</span>
              <span className="text-base font-black text-foreground">{stats.chefs}</span>
            </div>
          </div>

          <div className="bg-card border border-border/40 p-4 rounded-xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
              <ShoppingBag size={20} />
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">TOTAL ORDERS</span>
              <span className="text-base font-black text-foreground">{stats.orders}</span>
            </div>
          </div>

          <div className="bg-card border border-border/40 p-4 rounded-xl flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Percent size={20} />
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">COMMISSIONS (INR)</span>
              <span className="text-base font-black text-foreground">₹{stats.commissions.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Pending approvals section */}
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
              <ShieldAlert size={18} className="text-amber-500" />
              Pending Housewife Kitchen Approvals
            </h2>

            {pending.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground bg-muted/40 rounded-2xl">
                No pending home chef verifications.
              </div>
            ) : (
              <div className="space-y-6">
                {pending.map((req: any) => (
                  <div key={req.id} className="p-4 rounded-xl border border-border/80 bg-muted/20 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-foreground">
                        {req.homeChef?.kitchenName}
                      </h3>
                      <p className="text-xs text-muted-foreground">Owner: {req.homeChef?.user?.name} | Email: {req.homeChef?.user?.email}</p>
                      <p className="text-xs text-muted-foreground italic mt-2">Specialties: {req.homeChef?.specialties?.join(', ') || 'General'}</p>
                      
                      {/* Notes input */}
                      <div className="pt-2">
                        <input
                          type="text"
                          placeholder="Application review notes..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full text-xs p-2 rounded border border-border/80 bg-card text-foreground"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleVerify(req.homeChefId, 'APPROVED')}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <BadgeCheck size={14} /> Approve Kitchen
                      </button>
                      <button
                        onClick={() => handleVerify(req.homeChefId, 'REJECTED')}
                        className="px-3 py-1.5 bg-destructive text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
