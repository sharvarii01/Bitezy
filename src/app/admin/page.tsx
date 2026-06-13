'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { VENDORS, FOOD_ITEMS, getAdminAnalytics } from '@/lib/data';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const TABS = ['Overview', 'Analytics', 'Vendors', 'Food Items', 'Users'] as const;
type Tab = typeof TABS[number];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1A1A1A',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        padding: '12px 16px',
      }}>
        <p style={{ color: '#fff', fontWeight: 600, marginBottom: 6 }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color, fontSize: 13 }}>
            {entry.name === 'revenue' ? `Revenue: ₹${entry.value.toLocaleString()}` : `Orders: ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const analytics = getAdminAnalytics();

  useEffect(() => {
    if (!user) { router.push('/'); return; }
    if (user.role !== 'admin') { router.push('/'); return; }
  }, [user, router]);

  if (!user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
      {/* Sidebar */}
      <div style={{
        width: 240,
        background: '#0D0D0D',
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
            Admin Panel
          </div>
        </div>

        {([
          { tab: 'Overview', icon: '🏠' },
          { tab: 'Analytics', icon: '📊' },
          { tab: 'Vendors', icon: '🏪' },
          { tab: 'Food Items', icon: '🍽️' },
          { tab: 'Users', icon: '👥' },
        ] as { tab: Tab; icon: string }[]).map(item => (
          <button
            key={item.tab}
            id={`admin-sidebar-${item.tab.toLowerCase().replace(' ', '-')}`}
            onClick={() => setActiveTab(item.tab)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px',
              borderRadius: 10,
              border: 'none',
              background: activeTab === item.tab ? 'rgba(139,92,246,0.12)' : 'transparent',
              color: activeTab === item.tab ? '#8B5CF6' : 'var(--text-secondary)',
              fontWeight: activeTab === item.tab ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
              marginBottom: 4,
              textAlign: 'left',
              width: '100%',
              transition: 'all 0.2s ease',
              borderLeft: activeTab === item.tab ? '3px solid #8B5CF6' : '3px solid transparent',
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            {item.tab}
          </button>
        ))}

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
              background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Super Admin</div>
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

      {/* Main */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid var(--border)',
          background: '#0D0D0D',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>
            {activeTab === 'Overview' && '🏠 Platform Overview'}
            {activeTab === 'Analytics' && '📊 Platform Analytics'}
            {activeTab === 'Vendors' && '🏪 Vendor Management'}
            {activeTab === 'Food Items' && '🍽️ All Food Items'}
            {activeTab === 'Users' && '👥 User Management'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Bitezy Platform Administration</p>
        </div>

        <div style={{ padding: '32px' }}>
          {/* ── OVERVIEW ── */}
          {activeTab === 'Overview' && (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 16,
                marginBottom: 32,
              }}>
                {[
                  { label: 'Total Orders', value: analytics.totalOrders.toLocaleString(), icon: '📦', color: '#FF6B35' },
                  { label: 'Platform Revenue', value: `₹${(analytics.totalRevenue / 10000000).toFixed(1)}Cr`, icon: '💰', color: '#10B981' },
                  { label: 'Active Vendors', value: analytics.totalVendors, icon: '🏪', color: '#3B82F6' },
                  { label: 'Total Customers', value: `${(analytics.totalCustomers / 1000).toFixed(1)}K`, icon: '👥', color: '#8B5CF6' },
                  { label: 'Today Orders', value: analytics.todayOrders, icon: '🔥', color: '#FFB347' },
                  { label: 'Today Revenue', value: `₹${(analytics.todayRevenue / 1000).toFixed(0)}K`, icon: '📈', color: '#F43F5E' },
                ].map(stat => (
                  <div
                    key={stat.label}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 16,
                      padding: 20,
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                      (e.currentTarget as HTMLDivElement).style.borderColor = `${stat.color}40`;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = '';
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
                    }}
                  >
                    <div style={{
                      position: 'absolute', top: -20, right: -20,
                      fontSize: 64, opacity: 0.05,
                    }}>{stat.icon}</div>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                      {stat.value}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Top Vendors */}
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 24,
                marginBottom: 24,
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🏆 Top Performing Vendors</h3>
                {VENDORS.slice(0, 5).map((vendor, i) => (
                  <div key={vendor.id} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '12px 0',
                    borderBottom: i < 4 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  }}>
                    <div style={{
                      width: 32, height: 32,
                      background: i < 3 ? ['linear-gradient(135deg,#FFB347,#FF6B35)', 'linear-gradient(135deg,#9CA3AF,#6B7280)', 'linear-gradient(135deg,#CD7F32,#A0522D)'][i] : 'rgba(255,255,255,0.1)',
                      borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0,
                    }}>
                      {i + 1}
                    </div>
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{vendor.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {vendor.type === 'chef' ? '👩‍🍳 Home Chef' : '🏪 Restaurant'} • ⭐ {vendor.rating}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#10B981' }}>
                        ₹{(vendor.revenue / 100000).toFixed(1)}L
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {vendor.totalOrders.toLocaleString()} orders
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── ANALYTICS ── */}
          {activeTab === 'Analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16,
              }}>
                {[
                  { label: 'Total Orders', value: analytics.totalOrders.toLocaleString(), icon: '📦', color: '#FF6B35' },
                  { label: 'Platform Revenue', value: `₹${(analytics.totalRevenue / 10000000).toFixed(1)}Cr`, icon: '💰', color: '#10B981' },
                  { label: 'Today Orders', value: analytics.todayOrders, icon: '🚀', color: '#3B82F6' },
                  { label: 'Today Revenue', value: `₹${(analytics.todayRevenue / 1000).toFixed(0)}K`, icon: '📈', color: '#8B5CF6' },
                  { label: 'Customer Rating', value: `${analytics.customerSatisfaction}⭐`, icon: '😊', color: '#FFB347' },
                ].map(stat => (
                  <div key={stat.label} style={{
                    background: 'var(--bg-card)',
                    border: `1px solid ${stat.color}30`,
                    borderRadius: 14, padding: '18px 16px',
                  }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{stat.icon}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{stat.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16, padding: 24,
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>📊 Weekly Platform Orders</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={analytics.weeklyData}>
                    <defs>
                      <linearGradient id="adminOrderGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="orders" stroke="#8B5CF6" strokeWidth={2.5}
                      fill="url(#adminOrderGrad)" dot={{ fill: '#8B5CF6', r: 4 }}
                      activeDot={{ r: 6, fill: '#8B5CF6', stroke: '#fff', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16, padding: 24,
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>💰 Weekly Revenue</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={analytics.weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false}
                      tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ── VENDORS ── */}
          {activeTab === 'Vendors' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>All Vendors ({VENDORS.length})</h2>
                <button className="btn-primary">+ Add Vendor</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                {VENDORS.map(vendor => (
                  <div key={vendor.id} style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 14,
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                  }}>
                    <img src={vendor.coverImage} alt={vendor.name}
                      style={{ width: '100%', height: 120, objectFit: 'cover' }} />
                    <div style={{ padding: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <img src={vendor.image} alt={vendor.name}
                          style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{vendor.name}</div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                            <span className={`badge ${vendor.type === 'chef' ? 'badge-purple' : 'badge-blue'}`}
                              style={{ fontSize: 10 }}>
                              {vendor.type === 'chef' ? '👩‍🍳 Chef' : '🏪 Restaurant'}
                            </span>
                            <span className={`badge ${vendor.isOpen ? 'badge-green' : 'badge-red'}`}
                              style={{ fontSize: 10 }}>
                              {vendor.isOpen ? 'Open' : 'Closed'}
                            </span>
                          </div>
                        </div>
                        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: '#10B981' }}>
                            ₹{(vendor.revenue / 100000).toFixed(1)}L
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>revenue</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        ⭐ {vendor.rating} • {vendor.totalOrders.toLocaleString()} orders • {vendor.city}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── FOOD ITEMS ── */}
          {activeTab === 'Food Items' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>All Food Items ({FOOD_ITEMS.length})</h2>
              </div>
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                overflow: 'hidden',
              }}>
                {FOOD_ITEMS.map((food, i) => (
                  <div key={food.id} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 16px',
                    borderBottom: i < FOOD_ITEMS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  }}>
                    <img src={food.image} alt={food.name}
                      style={{ width: 50, height: 50, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                      onError={e => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop';
                      }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{food.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {food.cuisine} • {food.vendorName} • ⭐ {food.rating}
                      </div>
                    </div>
                    <div style={{
                      width: 14, height: 14,
                      border: `2px solid ${food.isVeg ? '#10B981' : '#EF4444'}`,
                      borderRadius: 3,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: food.isVeg ? '#10B981' : '#EF4444' }} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--orange-primary)', flexShrink: 0 }}>
                      ₹{food.price}
                    </div>
                    <span className={`badge ${food.isAvailable ? 'badge-green' : 'badge-red'}`}
                      style={{ fontSize: 11, flexShrink: 0 }}>
                      {food.isAvailable ? 'Active' : 'Off'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── USERS ── */}
          {activeTab === 'Users' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Registered Users</h2>
              {[
                { name: 'Rahul Sharma', email: 'customer@bitezy.com', role: 'Customer', orders: 24, joined: 'Jan 2025' },
                { name: 'Vikram Patel', email: 'restaurant@bitezy.com', role: 'Restaurant Owner', orders: 8420, joined: 'Mar 2024' },
                { name: 'Sunita Mehta', email: 'chef@bitezy.com', role: 'Home Chef', orders: 1850, joined: 'Jun 2024' },
                { name: 'Bitezy Admin', email: 'admin@bitezy.com', role: 'Admin', orders: 0, joined: 'Jan 2024' },
              ].map((u, i) => (
                <div key={i} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '16px 20px',
                  marginBottom: 12,
                  display: 'flex', alignItems: 'center', gap: 16,
                }}>
                  <div style={{
                    width: 44, height: 44,
                    background: ['linear-gradient(135deg,#FF6B35,#FF3B30)', 'linear-gradient(135deg,#3B82F6,#6366F1)', 'linear-gradient(135deg,#10B981,#059669)', 'linear-gradient(135deg,#8B5CF6,#7C3AED)'][i],
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, fontWeight: 700, color: '#fff', flexShrink: 0,
                  }}>
                    {u.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 3 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{u.email}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{u.orders.toLocaleString()}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>orders</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.joined}</div>
                  </div>
                  <span className={`badge ${
                    u.role === 'Customer' ? 'badge-orange' :
                    u.role === 'Restaurant Owner' ? 'badge-blue' :
                    u.role === 'Home Chef' ? 'badge-green' : 'badge-purple'
                  }`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
