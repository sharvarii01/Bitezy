'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChefHat, ToggleLeft, ToggleRight, Plus, CheckCircle, XCircle, ShoppingBag, Landmark } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ChefDashboard() {
  const router = useRouter();
  const { user, t } = useApp();
  const [chef, setChef] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [menu, setMenu] = useState<any[]>([]);
  
  // Menu form
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemVeg, setNewItemVeg] = useState(true);
  const [newItemHealthy, setNewItemHealthy] = useState(false);
  const [newItemCategory, setNewItemCategory] = useState('cat-1'); // default to thali

  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!user) return;
    try {
      // Load chef profile
      const chefRes = await fetch(`/api/chef?userId=${user.id}`);
      const chefData = await chefRes.json();
      setChef(chefData);

      if (chefData) {
        // Load menu
        const menuRes = await fetch(`/api/food?chefId=${chefData.id}`);
        const menuData = await menuRes.json();
        setMenu(menuData);

        // Load orders
        const ordersRes = await fetch('/api/orders');
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      }
      setLoading(false);
    } catch (e) {
      console.error('Error loading chef dashboard data', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'HOME_CHEF') {
      router.push('/login');
    } else {
      loadDashboardData();
    }
  }, [user]);

  const toggleAvailability = async () => {
    if (!chef) return;
    try {
      const res = await fetch('/api/chef', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !chef.isAvailable }),
      });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemPrice) return;

    try {
      const res = await fetch('/api/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          description: newItemDesc,
          price: newItemPrice,
          isVeg: newItemVeg,
          isHealthy: newItemHealthy,
          categoryId: newItemCategory,
        }),
      });

      if (res.ok) {
        // Reset form
        setShowAddMenu(false);
        setNewItemName('');
        setNewItemDesc('');
        setNewItemPrice('');
        setNewItemVeg(true);
        setNewItemHealthy(false);
        loadDashboardData();
      }
    } catch (e) {
      console.error('Failed to add food item', e);
    }
  };

  const handleOrderAction = async (orderId: string, nextStatus: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: nextStatus }),
      });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !chef) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  // Earnings calculations and Recharts mapping
  const chartData = [
    { name: 'Mon', earnings: 450 },
    { name: 'Tue', earnings: 780 },
    { name: 'Wed', earnings: 920 },
    { name: 'Thu', earnings: 610 },
    { name: 'Fri', earnings: 1100 },
    { name: 'Sat', earnings: 1450 },
    { name: 'Sun', earnings: 1800 },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8 flex-grow w-full space-y-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border/40 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-inner">
              <ChefHat size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-foreground">{chef.kitchenName}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wider bg-emerald-500 text-white">
                  {chef.isVerified ? 'VERIFIED CHEF' : 'PENDING APPROVAL'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Manage your home kitchen menu and housewife income logs.</p>
            </div>
          </div>

          {/* Toggle Availability Controls */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs text-muted-foreground block">Kitchen Timing Status</span>
              <span className="text-xs font-bold text-foreground">
                {chef.isAvailable ? 'Online & Open' : 'Offline & Paused'}
              </span>
            </div>
            <button
              onClick={toggleAvailability}
              className="text-primary hover:scale-105 transition-transform cursor-pointer"
            >
              {chef.isAvailable ? (
                <ToggleRight size={48} className="text-emerald-500" />
              ) : (
                <ToggleLeft size={48} className="text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Orders List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <ShoppingBag size={20} className="text-primary" />
                Active Kitchen Orders
              </h2>

              {orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground bg-muted/40 rounded-2xl">
                  No active orders at the moment.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders
                    .filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
                    .map((order) => (
                      <div key={order.id} className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <div>
                            <span className="font-extrabold text-foreground">{order.orderNumber}</span>
                            <span className="text-muted-foreground ml-2">by {order.customer?.user?.name}</span>
                          </div>
                          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 font-bold rounded">
                            {order.status}
                          </span>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-1">
                          {order.items?.map((item: any) => (
                            <div key={item.id} className="text-xs text-foreground font-semibold">
                              • {item.foodItem?.name} <span className="text-muted-foreground">(x{item.quantity})</span>
                            </div>
                          ))}
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2 pt-2 border-t border-border/40">
                          {order.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleOrderAction(order.id, 'ACCEPTED')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle size={14} /> Accept
                              </button>
                              <button
                                onClick={() => handleOrderAction(order.id, 'CANCELLED')}
                                className="px-3 py-1.5 bg-destructive hover:bg-destructive/90 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            </>
                          )}
                          {order.status === 'ACCEPTED' && (
                            <button
                              onClick={() => handleOrderAction(order.id, 'PREPARING')}
                              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              Start Cooking
                            </button>
                          )}
                          {order.status === 'PREPARING' && (
                            <button
                              onClick={() => handleOrderAction(order.id, 'OUT_FOR_DELIVERY')}
                              className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              Ready for Delivery (Dispatch)
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Recharts Analytics graphs */}
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <Landmark size={20} className="text-emerald-500" />
                Kitchen Earnings Analytics
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="earnings" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right Column: Menu Configuration Panel */}
          <div className="space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4 border-b border-border/40 pb-3">
                <h2 className="text-base font-black text-foreground">Kitchen Menu</h2>
                <button
                  onClick={() => setShowAddMenu(!showAddMenu)}
                  className="p-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors cursor-pointer"
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* Add Menu Form Drawer */}
              {showAddMenu && (
                <form onSubmit={handleAddMenuItem} className="space-y-3 mb-6 p-3 rounded-xl bg-muted/30 border border-border">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Dish Name</label>
                    <input
                      type="text"
                      required
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="e.g. Grandma's Special Puran Poli"
                      className="w-full text-xs p-2 rounded border bg-card text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                    <textarea
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="Ingredients and serving size info"
                      className="w-full text-xs p-2 rounded border bg-card text-foreground h-16 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        placeholder="120"
                        className="w-full text-xs p-2 rounded border bg-card text-foreground"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                      <select
                        value={newItemCategory}
                        onChange={(e) => setNewItemCategory(e.target.value)}
                        className="w-full text-xs p-2 rounded border bg-card text-foreground"
                      >
                        <option value="cat-1">Thali</option>
                        <option value="cat-2">Biryani & Rice</option>
                        <option value="cat-3">Healthy Salads</option>
                        <option value="cat-4">Regional Breads</option>
                        <option value="cat-5">Tiffin Packs</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-4 py-1 text-xs font-bold text-foreground">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newItemVeg}
                        onChange={(e) => setNewItemVeg(e.target.checked)}
                      />
                      Is Veg
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newItemHealthy}
                        onChange={(e) => setNewItemHealthy(e.target.checked)}
                      />
                      Is Healthy
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg cursor-pointer shadow"
                  >
                    Add to Menu
                  </button>
                </form>
              )}

              {/* Menu Items List */}
              <div className="space-y-3">
                {menu.map((food) => (
                  <div key={food.id} className="flex gap-3 items-center py-2 border-b border-border/40 last:border-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={food.image}
                      alt={food.name}
                      className="h-10 w-10 rounded-lg object-cover bg-muted shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-foreground truncate">{food.name}</h4>
                      <p className="text-[10px] text-muted-foreground">₹{food.price}</p>
                    </div>
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${food.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
