'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FOOD_ITEMS, VENDORS, getVendorAnalytics, CATEGORIES } from '@/lib/data';
import { FoodItem } from '@/types';
import AnalyticsChart from '@/components/AnalyticsChart';

const TABS = ['Overview', 'Analytics', 'Menu', 'Orders'] as const;
type Tab = typeof TABS[number];

export default function RestaurantPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [foodsList, setFoodsList] = useState<FoodItem[]>(FOOD_ITEMS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Main Course',
    cuisine: 'North Indian',
    price: '',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop',
    description: '',
    isVeg: true,
    prepTime: '20',
  });

  useEffect(() => {
    if (!user) { router.push('/'); return; }
    if (user.role !== 'restaurant') { router.push('/'); return; }
  }, [user, router]);

  if (!user) return null;

  const vendor = VENDORS.find(v => v.ownerId === user.id) || VENDORS[0];
  const myFoods = foodsList.filter(f => f.vendorId === vendor.id);
  const analytics = getVendorAnalytics(vendor.id);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim() || !newItem.price) return;
    const createdItem: FoodItem = {
      id: `f-${Date.now()}`,
      name: newItem.name.trim(),
      description: newItem.description.trim() || 'Signature culinary preparation.',
      price: Number(newItem.price) || 200,
      image: newItem.image.trim() || 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop',
      category: newItem.category,
      cuisine: newItem.cuisine,
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorType: 'restaurant',
      rating: 4.8,
      ratingCount: 1,
      isVeg: newItem.isVeg,
      isSpicy: false,
      prepTime: Number(newItem.prepTime) || 20,
      tags: ['restaurant special', 'fresh'],
      isAvailable: true,
    };
    setFoodsList(prev => [createdItem, ...prev]);
    setIsAddModalOpen(false);
    setNewItem({
      name: '',
      category: 'Main Course',
      cuisine: 'North Indian',
      price: '',
      image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop',
      description: '',
      isVeg: true,
      prepTime: '20',
    });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
      {/* Sidebar */}
      <div style={{
        width: 240,
        background: '#111',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        position: 'sticky',
        top: 0,
        height: '100vh',
        flexShrink: 0,
      }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8,
          }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              borderRadius: 10, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>🍱</div>
            <span style={{
              fontSize: 20, fontWeight: 900,
              background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>Bitezy</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Restaurant Panel
          </div>
        </div>

        {/* Nav Items */}
        {([
          { tab: 'Overview', icon: '📊' },
          { tab: 'Analytics', icon: '📈' },
          { tab: 'Menu', icon: '🍽️' },
          { tab: 'Orders', icon: '📦' },
        ] as { tab: Tab; icon: string }[]).map(item => (
          <button
            key={item.tab}
            id={`sidebar-${item.tab.toLowerCase()}`}
            onClick={() => setActiveTab(item.tab)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px',
              borderRadius: 10,
              border: 'none',
              background: activeTab === item.tab ? 'rgba(255,107,53,0.12)' : 'transparent',
              color: activeTab === item.tab ? 'var(--orange-primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === item.tab ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
              marginBottom: 4,
              textAlign: 'left',
              width: '100%',
              transition: 'all 0.2s ease',
              borderLeft: activeTab === item.tab ? '3px solid var(--orange-primary)' : '3px solid transparent',
            }}
            onMouseEnter={e => {
              if (activeTab !== item.tab) {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)';
                (e.currentTarget as HTMLButtonElement).style.color = '#fff';
              }
            }}
            onMouseLeave={e => {
              if (activeTab !== item.tab) {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
              }
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            {item.tab}
          </button>
        ))}

        {/* Bottom */}
        <div style={{ marginTop: 'auto' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 14px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            marginBottom: 12,
          }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#fff',
            }}>
              {user.name.charAt(0)}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Restaurant Owner</div>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              width: '100%',
              padding: '10px',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 10,
              color: '#EF4444',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Header */}
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid var(--border)',
          background: '#111',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>
            {activeTab === 'Overview' && '🏪 Restaurant Overview'}
            {activeTab === 'Analytics' && '📈 Sales Analytics'}
            {activeTab === 'Menu' && '🍽️ Menu Management'}
            {activeTab === 'Orders' && '📦 Orders'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {vendor.name} • {vendor.address}
          </p>
        </div>

        <div style={{ padding: '32px' }}>
          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'Overview' && (
            <>
              {/* Quick Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 16,
                marginBottom: 32,
              }}>
                {[
                  { label: 'Total Orders', value: analytics.totalOrders.toLocaleString(), icon: '📦', color: '#FF6B35', change: '+12%' },
                  { label: 'Total Revenue', value: `₹${(analytics.totalRevenue / 100000).toFixed(1)}L`, icon: '💰', color: '#10B981', change: '+8%' },
                  { label: 'Today Orders', value: analytics.todayOrders, icon: '🚀', color: '#3B82F6', change: '+5' },
                  { label: 'Rating', value: `${analytics.customerSatisfaction} ⭐`, icon: '⭐', color: '#FFB347', change: 'Excellent' },
                ].map(stat => (
                  <div
                    key={stat.label}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 16,
                      padding: 20,
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.borderColor = `${stat.color}40`;
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
                      (e.currentTarget as HTMLDivElement).style.transform = '';
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                      {stat.value}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stat.label}</div>
                    <div style={{ fontSize: 12, color: stat.color, marginTop: 6, fontWeight: 600 }}>
                      {stat.change}
                    </div>
                  </div>
                ))}
              </div>

              {/* Vendor Profile */}
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                overflow: 'hidden',
                marginBottom: 24,
              }}>
                <img
                  src={vendor.coverImage}
                  alt={vendor.name}
                  style={{ width: '100%', height: 180, objectFit: 'cover' }}
                />
                <div style={{ padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      style={{ width: 60, height: 60, borderRadius: 12, objectFit: 'cover', border: '3px solid var(--orange-primary)' }}
                    />
                    <div>
                      <h2 style={{ fontSize: 20, fontWeight: 700 }}>{vendor.name}</h2>
                      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                        <span className="badge badge-green">{vendor.isOpen ? '● Open' : '● Closed'}</span>
                        <span className="badge badge-blue">🏪 Restaurant</span>
                        <span style={{ color: '#FFB347', fontSize: 14 }}>⭐ {vendor.rating}</span>
                      </div>
                    </div>
                    <button
                      style={{
                        marginLeft: 'auto',
                        padding: '10px 20px',
                        background: 'rgba(255,107,53,0.1)',
                        border: '1px solid rgba(255,107,53,0.3)',
                        borderRadius: 10,
                        color: 'var(--orange-primary)',
                        cursor: 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      Edit Profile
                    </button>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
                    {vendor.description}
                  </p>
                </div>
              </div>

              {/* Today's Stats */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(255,107,53,0.12) 0%, rgba(255,59,48,0.06) 100%)',
                border: '1px solid rgba(255,107,53,0.2)',
                borderRadius: 16,
                padding: 24,
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>⚡ Today's Performance</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  {[
                    { label: 'Orders Today', value: analytics.todayOrders, icon: '📦' },
                    { label: 'Revenue Today', value: `₹${analytics.todayRevenue.toLocaleString()}`, icon: '💰' },
                    { label: 'Avg Order Value', value: `₹${Math.round(analytics.todayRevenue / analytics.todayOrders)}`, icon: '📊' },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--orange-primary)' }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── ANALYTICS TAB ── */}
          {activeTab === 'Analytics' && (
            <AnalyticsChart analytics={analytics} role="restaurant" />
          )}

          {/* ── MENU TAB ── */}
          {activeTab === 'Menu' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>Your Menu Items</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{myFoods.length} items listed</p>
                </div>
                <button
                  className="btn-primary"
                  onClick={() => setIsAddModalOpen(true)}
                  style={{ cursor: 'pointer' }}
                >
                  + Add Item
                </button>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 16,
              }}>
                {myFoods.map(food => (
                  <div
                    key={food.id}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 14,
                      overflow: 'hidden',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    <div style={{ position: 'relative', height: 160 }}>
                      <img
                        src={food.image}
                        alt={food.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop';
                        }}
                      />
                      <span style={{
                        position: 'absolute', top: 10, right: 10,
                        width: 18, height: 18,
                        border: `2px solid ${food.isVeg ? '#10B981' : '#EF4444'}`,
                        borderRadius: 3,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(0,0,0,0.6)',
                      }}>
                        <div style={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: food.isVeg ? '#10B981' : '#EF4444',
                        }} />
                      </span>
                    </div>
                    <div style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#fff', flex: 1 }}>{food.name}</h3>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 10px' }}>
                        {food.category} • {food.cuisine}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--orange-primary)' }}>₹{food.price}</span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => {
                              const newPrice = prompt(`Update price for ${food.name}:`, String(food.price));
                              if (newPrice && !isNaN(Number(newPrice))) {
                                setFoodsList(prev => prev.map(f => f.id === food.id ? { ...f, price: Number(newPrice) } : f));
                              }
                            }}
                            style={{
                              padding: '6px 12px',
                              background: 'rgba(59,130,246,0.1)',
                              border: '1px solid rgba(59,130,246,0.3)',
                              borderRadius: 8,
                              color: '#3B82F6',
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              setFoodsList(prev => prev.map(f => f.id === food.id ? { ...f, isAvailable: !f.isAvailable } : f));
                            }}
                            style={{
                              padding: '6px 12px',
                              background: food.isAvailable ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                              border: `1px solid ${food.isAvailable ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                              borderRadius: 8,
                              color: food.isAvailable ? '#10B981' : '#EF4444',
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                          >
                            {food.isAvailable ? '● On' : '● Off'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Item Modal */}
              {isAddModalOpen && (
                <div style={{
                  position: 'fixed', inset: 0,
                  background: 'rgba(0,0,0,0.75)',
                  backdropFilter: 'blur(6px)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  zIndex: 999, padding: 20,
                }}>
                  <div style={{
                    background: '#1a1a1a',
                    border: '1px solid var(--border)',
                    borderRadius: 16,
                    padding: 24,
                    width: '100%',
                    maxWidth: 480,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>+ Add Menu Item</h3>
                      <button
                        onClick={() => setIsAddModalOpen(false)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                          Item Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newItem.name}
                          onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                          placeholder="e.g. Kadai Paneer"
                          style={{
                            width: '100%', padding: '10px 12px',
                            background: '#222', border: '1px solid var(--border)',
                            borderRadius: 8, color: '#fff', fontSize: 14,
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                            Price (₹) *
                          </label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={newItem.price}
                            onChange={e => setNewItem({ ...newItem, price: e.target.value })}
                            placeholder="280"
                            style={{
                              width: '100%', padding: '10px 12px',
                              background: '#222', border: '1px solid var(--border)',
                              borderRadius: 8, color: '#fff', fontSize: 14,
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                            Category
                          </label>
                          <select
                            value={newItem.category}
                            onChange={e => setNewItem({ ...newItem, category: e.target.value })}
                            style={{
                              width: '100%', padding: '10px 12px',
                              background: '#222', border: '1px solid var(--border)',
                              borderRadius: 8, color: '#fff', fontSize: 14,
                            }}
                          >
                            {CATEGORIES.filter(c => c !== 'All').map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                          Image URL
                        </label>
                        <input
                          type="url"
                          value={newItem.image}
                          onChange={e => setNewItem({ ...newItem, image: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          style={{
                            width: '100%', padding: '10px 12px',
                            background: '#222', border: '1px solid var(--border)',
                            borderRadius: 8, color: '#fff', fontSize: 14,
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={newItem.description}
                          onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                          placeholder="Describe the dish ingredients, spices, and flavors..."
                          style={{
                            width: '100%', padding: '10px 12px',
                            background: '#222', border: '1px solid var(--border)',
                            borderRadius: 8, color: '#fff', fontSize: 14, resize: 'none',
                          }}
                        />
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <label style={{ fontSize: 13, color: '#fff', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={newItem.isVeg}
                            onChange={e => setNewItem({ ...newItem, isVeg: e.target.checked })}
                          />
                          Pure Vegetarian
                        </label>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                        <button
                          type="button"
                          onClick={() => setIsAddModalOpen(false)}
                          style={{
                            padding: '10px 16px', background: 'transparent',
                            border: '1px solid var(--border)', borderRadius: 8,
                            color: 'var(--text-secondary)', cursor: 'pointer',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn-primary"
                          style={{ cursor: 'pointer', padding: '10px 20px' }}
                        >
                          Save Item
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── ORDERS TAB ── */}
          {activeTab === 'Orders' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Recent Orders</h2>
              {[
                { id: 'ORD-2401', customer: 'Rahul S.', items: 3, total: 920, status: 'Delivered', time: '2h ago' },
                { id: 'ORD-2402', customer: 'Priya M.', items: 2, total: 560, status: 'Preparing', time: '15 min ago' },
                { id: 'ORD-2403', customer: 'Amit K.', items: 4, total: 1240, status: 'Out for Delivery', time: '25 min ago' },
                { id: 'ORD-2404', customer: 'Sneha P.', items: 1, total: 280, status: 'Pending', time: '5 min ago' },
              ].map(order => (
                <div
                  key={order.id}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 14,
                    padding: '16px 20px',
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                  }}
                >
                  <div style={{
                    width: 44, height: 44,
                    background: 'rgba(255,107,53,0.1)',
                    border: '1px solid rgba(255,107,53,0.2)',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, flexShrink: 0,
                  }}>📦</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: '#fff' }}>{order.id}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.time}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {order.customer} • {order.items} items
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--orange-primary)', marginBottom: 4 }}>
                      ₹{order.total}
                    </div>
                    <span className={`badge ${order.status === 'Delivered' ? 'badge-green' :
                        order.status === 'Preparing' ? 'badge-orange' :
                          order.status === 'Out for Delivery' ? 'badge-blue' :
                            'badge-purple'
                      }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
