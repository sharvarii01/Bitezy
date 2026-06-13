'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Store, Plus, CheckCircle, XCircle, ShoppingBag, Landmark } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RestaurantDashboard() {
  const router = useRouter();
  const { user, t } = useApp();
  const [rest, setRest] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [menu, setMenu] = useState<any[]>([]);
  
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemVeg, setNewItemVeg] = useState(true);
  const [newItemCategory, setNewItemCategory] = useState('cat-2'); // default to biryani

  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!user) return;
    try {
      const restRes = await fetch(`/api/restaurant?userId=${user.id}`);
      const restData = await restRes.json();
      setRest(restData);

      if (restData) {
        const menuRes = await fetch(`/api/food?restaurantId=${restData.id}`);
        const menuData = await menuRes.json();
        setMenu(menuData);

        const ordersRes = await fetch('/api/orders');
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      }
      setLoading(false);
    } catch (e) {
      console.error('Error loading restaurant dashboard data', e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'RESTAURANT_OWNER') {
      router.push('/login');
    } else {
      loadDashboardData();
    }
  }, [user]);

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
          categoryId: newItemCategory,
        }),
      });

      if (res.ok) {
        setShowAddMenu(false);
        setNewItemName('');
        setNewItemDesc('');
        setNewItemPrice('');
        setNewItemVeg(true);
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

  if (loading || !rest) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  const chartData = [
    { name: 'Mon', revenue: 1200 },
    { name: 'Tue', revenue: 1800 },
    { name: 'Wed', revenue: 1500 },
    { name: 'Thu', revenue: 2400 },
    { name: 'Fri', revenue: 3100 },
    { name: 'Sat', revenue: 4500 },
    { name: 'Sun', revenue: 5200 },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8 flex-grow w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border/40 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shadow-inner">
              <Store size={32} />
            </div>
            <div>
              <h1 className="text-xl font-black text-foreground">{rest.name}</h1>
              <p className="text-xs text-muted-foreground mt-0.5">{rest.address}</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-muted-foreground block">Weekly Commission Rate</span>
            <span className="text-xs font-black text-primary">15% Standard Commissions</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <ShoppingBag size={20} className="text-primary" />
                Active Incoming Orders
              </h2>

              {orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground bg-muted/40 rounded-2xl">
                  No active orders.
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
                          <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 font-bold rounded">
                            {order.status}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {order.items?.map((item: any) => (
                            <div key={item.id} className="text-xs text-foreground font-semibold">
                              • {item.foodItem?.name} <span className="text-muted-foreground">(x{item.quantity})</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-border/40">
                          {order.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleOrderAction(order.id, 'ACCEPTED')}
                                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle size={14} /> Accept
                              </button>
                              <button
                                onClick={() => handleOrderAction(order.id, 'CANCELLED')}
                                className="px-3 py-1.5 bg-destructive text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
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
                              Start Preparing
                            </button>
                          )}
                          {order.status === 'PREPARING' && (
                            <button
                              onClick={() => handleOrderAction(order.id, 'OUT_FOR_DELIVERY')}
                              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              Mark Ready (Dispatch)
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-black border-b border-border/40 pb-3 mb-4 flex items-center gap-2 text-foreground">
                <Landmark size={20} className="text-emerald-500" />
                Revenue Statistics
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="revenue" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4 border-b border-border/40 pb-3">
                <h2 className="text-base font-black text-foreground">Menu Items</h2>
                <button
                  onClick={() => setShowAddMenu(!showAddMenu)}
                  className="p-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary cursor-pointer"
                >
                  <Plus size={18} />
                </button>
              </div>

              {showAddMenu && (
                <form onSubmit={handleAddMenuItem} className="space-y-3 mb-6 p-3 rounded-xl bg-muted/30 border border-border">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Dish Name</label>
                    <input
                      type="text"
                      required
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="e.g. Garlic Naan"
                      className="w-full text-xs p-2 rounded border bg-card text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                    <textarea
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="Dish detail"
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
                        placeholder="100"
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
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Add to Menu
                  </button>
                </form>
              )}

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
