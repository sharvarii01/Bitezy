'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FOOD_ITEMS, VENDORS, getVendorAnalytics, CATEGORIES } from '@/lib/data';
import { FoodItem } from '@/types';
import AnalyticsChart from '@/components/AnalyticsChart';

const TABS = ['Overview', 'Analytics', 'My Menu', 'Orders'] as const;
type Tab = typeof TABS[number];

export default function ChefPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [foodsList, setFoodsList] = useState<FoodItem[]>(FOOD_ITEMS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newDish, setNewDish] = useState({
    name: '',
    category: 'Main Course',
    cuisine: 'Maharashtrian',
    price: '',
    image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop',
    description: '',
    isVeg: true,
    prepTime: '25',
  });

  useEffect(() => {
    if (!user) { router.push('/'); return; }
    if (user.role !== 'chef') { router.push('/'); return; }
  }, [user, router]);

  if (!user) return null;

  const vendor = VENDORS.find(v => v.ownerId === user.id && v.type === 'chef') || VENDORS.find(v => v.type === 'chef')!;
  const myFoods = foodsList.filter(f => f.vendorId === vendor.id);
  const analytics = getVendorAnalytics(vendor.id);

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDish.name.trim() || !newDish.price) return;
    const createdItem: FoodItem = {
      id: `f-${Date.now()}`,
      name: newDish.name.trim(),
      description: newDish.description.trim() || 'Delicious freshly prepared home dish.',
      price: Number(newDish.price) || 100,
      image: newDish.image.trim() || 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop',
      category: newDish.category,
      cuisine: newDish.cuisine,
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorType: 'chef',
      rating: 4.8,
      ratingCount: 1,
      isVeg: newDish.isVeg,
      isSpicy: false,
      prepTime: Number(newDish.prepTime) || 25,
      tags: ['homemade', 'fresh', 'new'],
      isAvailable: true,
    };
    setFoodsList(prev => [createdItem, ...prev]);
    setIsAddModalOpen(false);
    setNewDish({
      name: '',
      category: 'Main Course',
      cuisine: 'Maharashtrian',
      price: '',
      image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop',
      description: '',
      isVeg: true,
      prepTime: '25',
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
            Chef Dashboard
          </div>
        </div>

        {([
          { tab: 'Overview', icon: '📊' },
          { tab: 'Analytics', icon: '📈' },
          { tab: 'My Menu', icon: '🍲' },
          { tab: 'Orders', icon: '📦' },
        ] as { tab: Tab; icon: string }[]).map(item => (
          <button
            key={item.tab}
            id={`chef-sidebar-${item.tab.toLowerCase().replace(' ', '-')}`}
            onClick={() => setActiveTab(item.tab)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px',
              borderRadius: 10,
              border: 'none',
              background: activeTab === item.tab ? 'rgba(16,185,129,0.12)' : 'transparent',
              color: activeTab === item.tab ? '#10B981' : 'var(--text-secondary)',
              fontWeight: activeTab === item.tab ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
              marginBottom: 4,
              textAlign: 'left',
              width: '100%',
              transition: 'all 0.2s ease',
              borderLeft: activeTab === item.tab ? '3px solid #10B981' : '3px solid transparent',
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            {item.tab}
          </button>
        ))}

        {/* Earnings Badge */}
        <div style={{
          marginTop: 20,
          padding: '16px',
          background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.08) 100%)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: 14,
        }}>
          <div style={{ fontSize: 11, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
            Total Earnings
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>
            ₹{(vendor.revenue / 1000).toFixed(0)}K
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
            from {vendor.totalOrders} orders
          </div>
        </div>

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
              background: 'linear-gradient(135deg, #10B981, #059669)',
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
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Home Chef</div>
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
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid var(--border)',
          background: '#111',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>
            {activeTab === 'Overview' && '👩‍🍳 Chef Overview'}
            {activeTab === 'Analytics' && '📈 Earnings Analytics'}
            {activeTab === 'My Menu' && '🍲 My Menu'}
            {activeTab === 'Orders' && '📦 My Orders'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {vendor.name} • {vendor.address}
          </p>
        </div>

        <div style={{ padding: '32px' }}>
          {activeTab === 'Overview' && (
            <>
              {/* Welcome Card */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.08) 100%)',
                border: '1px solid rgba(16,185,129,0.25)',
                borderRadius: 20,
                padding: '28px 32px',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 24,
              }}>
                <div style={{ fontSize: 64 }}>👩‍🍳</div>
                <div>
                  <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
                    Welcome back, {user.name.split(' ')[0]}! 🎉
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                    Your kitchen is making a difference. Keep cooking with love!
                  </p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                    <span className="badge badge-green">⭐ {vendor.rating} Rating</span>
                    <span className="badge badge-gold">{vendor.ratingCount} Reviews</span>
                    <span className="badge badge-purple">Verified Chef</span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 16,
                marginBottom: 28,
              }}>
                {[
                  { label: 'Total Orders', value: vendor.totalOrders.toLocaleString(), icon: '📦', color: '#FF6B35' },
                  { label: 'Total Earnings', value: `₹${(vendor.revenue / 1000).toFixed(0)}K`, icon: '💰', color: '#10B981' },
                  { label: 'Today Orders', value: analytics.todayOrders, icon: '🔥', color: '#3B82F6' },
                  { label: 'Today Earnings', value: `₹${analytics.todayRevenue.toLocaleString()}`, icon: '📈', color: '#8B5CF6' },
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
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                      (e.currentTarget as HTMLDivElement).style.borderColor = `${stat.color}40`;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = '';
                      (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                      {stat.value}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Kitchen info */}
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                overflow: 'hidden',
              }}>
                <img
                  src={vendor.coverImage}
                  alt={vendor.name}
                  style={{ width: '100%', height: 160, objectFit: 'cover' }}
                />
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{vendor.name}</h3>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                    {vendor.description}
                  </p>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {vendor.cuisine.map(c => (
                      <span key={c} className="badge badge-green">{c}</span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'Analytics' && (
            <AnalyticsChart analytics={analytics} role="chef" />
          )}

          {activeTab === 'My Menu' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>Your Menu</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{myFoods.length} items</p>
                </div>
                <button
                  className="btn-primary"
                  onClick={() => setIsAddModalOpen(true)}
                  style={{ cursor: 'pointer' }}
                >
                  + Add New Dish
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
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop';
                        }}
                      />
                      <div style={{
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
                      </div>
                    </div>
                    <div style={{ padding: 14 }}>
                      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, color: '#fff' }}>{food.name}</h3>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                        {food.category} • {food.cuisine}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: '#10B981' }}>₹{food.price}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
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
                            {food.isAvailable ? 'Available' : 'Off'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Dish Modal */}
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
                      <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>+ Add New Dish</h3>
                      <button
                        onClick={() => setIsAddModalOpen(false)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleAddDish} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                          Dish Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newDish.name}
                          onChange={e => setNewDish({ ...newDish, name: e.target.value })}
                          placeholder="e.g. Masala Bhakri"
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
                            value={newDish.price}
                            onChange={e => setNewDish({ ...newDish, price: e.target.value })}
                            placeholder="120"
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
                            value={newDish.category}
                            onChange={e => setNewDish({ ...newDish, category: e.target.value })}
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
                          value={newDish.image}
                          onChange={e => setNewDish({ ...newDish, image: e.target.value })}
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
                          value={newDish.description}
                          onChange={e => setNewDish({ ...newDish, description: e.target.value })}
                          placeholder="Describe your homemade delicacy..."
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
                            checked={newDish.isVeg}
                            onChange={e => setNewDish({ ...newDish, isVeg: e.target.checked })}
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
                          Save Dish
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'Orders' && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Recent Orders</h2>
              {[
                { id: 'CHF-1201', customer: 'Anita R.', items: 2, total: 330, status: 'Delivered', time: '1h ago' },
                { id: 'CHF-1202', customer: 'Vivek S.', items: 1, total: 180, status: 'Preparing', time: '20 min ago' },
                { id: 'CHF-1203', customer: 'Meera K.', items: 3, total: 430, status: 'Pending', time: '8 min ago' },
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
                    background: 'rgba(16,185,129,0.1)',
                    border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, flexShrink: 0,
                  }}>🥘</div>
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
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#10B981', marginBottom: 4 }}>
                      ₹{order.total}
                    </div>
                    <span className={`badge ${
                      order.status === 'Delivered' ? 'badge-green' :
                      order.status === 'Preparing' ? 'badge-orange' : 'badge-purple'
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
