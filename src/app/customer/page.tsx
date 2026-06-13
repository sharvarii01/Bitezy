'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { FOOD_ITEMS, CUISINES, CATEGORIES, VENDORS } from '@/lib/data';
import { FoodItem } from '@/types';
import CartSidebar from '@/components/CartSidebar';
import FoodCard from '@/components/FoodCard';

export default function CustomerPage() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [activeTab, setActiveTab] = useState<'all' | 'restaurants' | 'homechefs'>('all');

  useEffect(() => {
    if (!user) { router.push('/'); return; }
    if (user.role !== 'customer') { router.push('/'); return; }
  }, [user, router]);

  if (!user) return null;

  const filteredItems = FOOD_ITEMS.filter(item => {
    if (vegOnly && !item.isVeg) return false;
    if (selectedCuisine !== 'All' && item.cuisine !== selectedCuisine) return false;
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.cuisine.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (activeTab === 'restaurants' && item.vendorType !== 'restaurant') return false;
    if (activeTab === 'homechefs' && item.vendorType !== 'chef') return false;
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price_asc': return a.price - b.price;
      case 'price_desc': return b.price - a.price;
      case 'rating': return b.rating - a.rating;
      default: return b.ratingCount - a.ratingCount;
    }
  });

  const featuredItems = FOOD_ITEMS.filter(f => f.discount).slice(0, 4);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
      {/* Sticky Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(13,13,13,0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1400, margin: '0 auto',
          display: 'flex', alignItems: 'center',
          gap: 20, height: 64,
        }}>
          {/* Logo */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            flexShrink: 0,
          }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              borderRadius: 10, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>🍱</div>
            <span style={{
              fontSize: 22, fontWeight: 900,
              background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>Bitezy</span>
          </div>

          {/* Location */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            color: 'var(--text-secondary)', fontSize: 14,
            flexShrink: 0,
          }}>
            <span>📍</span>
            <span>Koregaon Park, Pune</span>
            <span style={{ color: 'var(--orange-primary)' }}>▼</span>
          </div>

          {/* Search */}
          <div style={{ flex: 1, position: 'relative', maxWidth: 500 }}>
            <span style={{
              position: 'absolute', left: 14, top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 16, color: 'var(--text-muted)',
            }}>🔍</span>
            <input
              id="search-food"
              type="text"
              placeholder="Search dishes, cuisines, restaurants..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px 10px 42px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border)',
                borderRadius: 100,
                color: '#fff',
                fontSize: 14,
                outline: 'none',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s ease',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--orange-primary)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
            />
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
            {/* Cart Button */}
            <button
              id="cart-button"
              onClick={() => setIsCartOpen(true)}
              style={{
                position: 'relative',
                background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
                border: 'none',
                borderRadius: 100,
                padding: '10px 20px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#fff',
                fontSize: 14,
                fontWeight: 600,
                boxShadow: '0 4px 16px rgba(255,107,53,0.3)',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = '')}
            >
              🛒 Cart
              {itemCount > 0 && (
                <span style={{
                  background: '#fff',
                  color: '#FF3B30',
                  borderRadius: 100,
                  width: 22, height: 22,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 800,
                }}>{itemCount}</span>
              )}
            </button>

            {/* User Avatar */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              borderRadius: 100,
              padding: '6px 14px 6px 6px',
              cursor: 'pointer',
            }}>
              <div style={{
                width: 32, height: 32,
                background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: '#fff',
              }}>
                {user.name.charAt(0)}
              </div>
              <span style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>
                {user.name.split(' ')[0]}
              </span>
            </div>

            <button
              id="logout-btn"
              onClick={logout}
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 100,
                padding: '8px 14px',
                cursor: 'pointer',
                color: '#EF4444',
                fontSize: 13,
                fontWeight: 500,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.2)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)';
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div style={{
        background: 'radial-gradient(ellipse at 30% 50%, rgba(255,107,53,0.18) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(255,59,48,0.1) 0%, transparent 50%), var(--bg-dark)',
        padding: '60px 24px',
        textAlign: 'center',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ animation: 'fadeIn 0.7s ease' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--orange-primary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '1px' }}>
            🔥 Fresh & Delicious
          </div>
          <h1 style={{
            fontSize: 52,
            fontWeight: 900,
            marginBottom: 16,
            lineHeight: 1.1,
          }}>
            What are you{' '}
            <span style={{
              background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>craving?</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Order from top restaurants & verified home chefs. Fast delivery across Pune.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '32px 24px' }}>
        {/* Featured Deals */}
        {featuredItems.length > 0 && (
          <section style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>🎁 Today's Deals</h2>
              <span className="badge badge-orange">Up to 20% off</span>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 20,
            }}>
              {featuredItems.map(item => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          </section>
        )}

        {/* Source Tabs */}
        <div style={{ marginBottom: 24 }}>
          <div style={{
            display: 'inline-flex',
            gap: 4,
            padding: 4,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 14,
          }}>
            {([
              { id: 'all', label: '🍽️ All Food' },
              { id: 'restaurants', label: '🏪 Restaurants' },
              { id: 'homechefs', label: '👩‍🍳 Home Chefs' },
            ] as const).map(tab => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: activeTab === tab.id
                    ? 'linear-gradient(135deg, #FF6B35, #FF3B30)'
                    : 'transparent',
                  color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cuisine Filters */}
        <div style={{
          display: 'flex', gap: 10,
          overflowX: 'auto',
          paddingBottom: 8,
          marginBottom: 20,
          scrollbarWidth: 'none',
        }}>
          {CUISINES.map(cuisine => (
            <button
              key={cuisine}
              onClick={() => setSelectedCuisine(cuisine)}
              className={`chip ${selectedCuisine === cuisine ? 'active' : ''}`}
              style={{ flexShrink: 0 }}
            >
              {cuisine}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div style={{
          display: 'flex', gap: 16,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: 28,
          padding: '16px 20px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
        }}>
          {/* Veg toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div
              onClick={() => setVegOnly(!vegOnly)}
              style={{
                width: 44, height: 24,
                background: vegOnly ? '#10B981' : 'rgba(255,255,255,0.1)',
                borderRadius: 100,
                position: 'relative',
                transition: 'background 0.2s ease',
                cursor: 'pointer',
                border: `2px solid ${vegOnly ? '#10B981' : 'rgba(255,255,255,0.15)'}`,
              }}
            >
              <div style={{
                position: 'absolute',
                width: 16, height: 16,
                background: '#fff',
                borderRadius: '50%',
                top: 2,
                left: vegOnly ? 22 : 2,
                transition: 'left 0.2s ease',
              }} />
            </div>
            <span style={{ fontSize: 14, color: vegOnly ? '#10B981' : 'var(--text-secondary)', fontWeight: 500 }}>
              🥦 Veg Only
            </span>
          </label>

          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '8px 12px',
              color: '#fff',
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {CATEGORIES.map(c => <option key={c} value={c} style={{ background: '#1a1a1a' }}>{c}</option>)}
          </select>

          {/* Sort */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sort by:</span>
            {([
              { id: 'popular', label: '🔥 Popular' },
              { id: 'rating', label: '⭐ Rating' },
              { id: 'price_asc', label: '💰 Low→High' },
              { id: 'price_desc', label: '💰 High→Low' },
            ] as const).map(s => (
              <button
                key={s.id}
                onClick={() => setSortBy(s.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 100,
                  border: '1px solid',
                  borderColor: sortBy === s.id ? 'var(--orange-primary)' : 'var(--border)',
                  background: sortBy === s.id ? 'rgba(255,107,53,0.15)' : 'transparent',
                  color: sortBy === s.id ? 'var(--orange-primary)' : 'var(--text-secondary)',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div style={{ marginBottom: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
          Showing <strong style={{ color: '#fff' }}>{filteredItems.length}</strong> items
          {selectedCuisine !== 'All' && ` in ${selectedCuisine}`}
          {searchQuery && ` for "${searchQuery}"`}
        </div>

        {/* Food Grid */}
        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🍽️</div>
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>No items found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Try removing some filters</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 24,
          }}>
            {filteredItems.map((item, i) => (
              <div key={item.id} style={{ animation: `fadeIn 0.4s ease ${i * 0.04}s both` }}>
                <FoodCard food={item} />
              </div>
            ))}
          </div>
        )}

        {/* Vendors Section */}
        <section style={{ marginTop: 60 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>
            🏪 Popular Vendors
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 20,
          }}>
            {VENDORS.filter(v => activeTab === 'all' || (activeTab === 'restaurants' && v.type === 'restaurant') || (activeTab === 'homechefs' && v.type === 'chef')).map((vendor, i) => (
              <div
                key={vendor.id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  animation: `fadeIn 0.4s ease ${i * 0.06}s both`,
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,107,53,0.3)';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
                  (e.currentTarget as HTMLDivElement).style.transform = '';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '';
                }}
              >
                <div style={{ position: 'relative', height: 140, overflow: 'hidden' }}>
                  <img
                    src={vendor.coverImage}
                    alt={vendor.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)',
                  }} />
                  <div style={{
                    position: 'absolute', top: 12, right: 12,
                  }}>
                    <span className={`badge ${vendor.isOpen ? 'badge-green' : 'badge-red'}`}>
                      {vendor.isOpen ? '● Open' : '● Closed'}
                    </span>
                  </div>
                  <div style={{
                    position: 'absolute', top: 12, left: 12,
                  }}>
                    <span className={`badge ${vendor.type === 'chef' ? 'badge-purple' : 'badge-blue'}`}>
                      {vendor.type === 'chef' ? '👩‍🍳 Home Chef' : '🏪 Restaurant'}
                    </span>
                  </div>
                </div>
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{vendor.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#FFB347', fontSize: 14 }}>
                      ⭐ {vendor.rating}
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>({vendor.ratingCount})</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 }}>
                    {vendor.description.slice(0, 80)}...
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>⏱ {vendor.deliveryTime}</span>
                    <span>📦 Min ₹{vendor.minOrder}</span>
                    <span>📍 {vendor.city}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {vendor.cuisine.slice(0, 3).map(c => (
                      <span key={c} className="badge badge-orange" style={{ fontSize: 11 }}>{c}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Cart Sidebar */}
      {isCartOpen && <CartSidebar onClose={() => setIsCartOpen(false)} />}
    </div>
  );
}
