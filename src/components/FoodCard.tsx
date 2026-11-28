'use client';

import React, { useState } from 'react';
import { FoodItem } from '@/types';
import { useCart } from '@/context/CartContext';

interface FoodCardProps {
  food: FoodItem;
}

export default function FoodCard({ food }: FoodCardProps) {
  const { addItem, items } = useCart();
  const [imgError, setImgError] = useState(false);

  const cartItem = items.find(i => i.food.id === food.id);
  const effectivePrice = food.discount
    ? Math.round(food.price * (1 - food.discount / 100))
    : food.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem(food);
  };

  return (
    <div
      className="food-card"
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: 200, flexShrink: 0 }}>
        <img
          src={imgError
            ? `https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop`
            : food.image}
          alt={food.name}
          className="food-card-img"
          onError={() => setImgError(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Overlay gradient */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 40%)',
          pointerEvents: 'none',
        }} />

        {/* Badges */}
        <div style={{
          position: 'absolute', top: 10, left: 10,
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          {food.discount && (
            <span className="badge badge-orange">
              🏷️ {food.discount}% OFF
            </span>
          )}
          {food.tags.includes('bestseller') && (
            <span className="badge badge-gold">
              🔥 Bestseller
            </span>
          )}
        </div>

        {/* Veg/Non-veg indicator */}
        <div style={{
          position: 'absolute', top: 10, right: 10,
          width: 22, height: 22,
          border: `2px solid ${food.isVeg ? '#10B981' : '#EF4444'}`,
          borderRadius: 4,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.6)',
        }}>
          <div style={{
            width: 10, height: 10,
            borderRadius: '50%',
            background: food.isVeg ? '#10B981' : '#EF4444',
          }} />
        </div>

        {/* Prep time */}
        <div style={{
          position: 'absolute', bottom: 10, left: 10,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          borderRadius: 100,
          padding: '4px 10px',
          fontSize: 12, color: '#fff',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          ⏱ {food.prepTime} min
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontSize: 15, fontWeight: 700, marginBottom: 4,
            color: '#fff', lineHeight: 1.3,
          }}>
            {food.name}
          </h3>
          <p style={{
            fontSize: 13, color: 'var(--text-secondary)',
            lineHeight: 1.5, marginBottom: 10,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {food.description}
          </p>

          {/* Vendor */}
          <div style={{
            fontSize: 12, color: 'var(--text-muted)',
            marginBottom: 10,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span>{food.vendorType === 'chef' ? '👩‍🍳' : '🏪'}</span>
            <span>{food.vendorName}</span>
            {food.isSpicy && <span title="Spicy">🌶️</span>}
          </div>

          {/* Rating & Cuisine */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#FFB347', fontSize: 13 }}>⭐ {food.rating}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>({food.ratingCount})</span>
            </div>
            <span className="badge badge-blue" style={{ fontSize: 11 }}>{food.cuisine}</span>
          </div>
        </div>

        {/* Price + Add */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 12,
          borderTop: '1px solid var(--border)',
        }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>
              ₹{effectivePrice}
            </div>
            {food.discount && (
              <div style={{
                fontSize: 12, color: 'var(--text-muted)',
                textDecoration: 'line-through',
              }}>
                ₹{food.price}
              </div>
            )}
          </div>

          <button
            id={`add-${food.id}`}
            onClick={handleAdd}
            style={{
              background: cartItem
                ? 'linear-gradient(135deg, #10B981, #059669)'
                : 'linear-gradient(135deg, #FF6B35, #FF3B30)',
              border: 'none',
              borderRadius: 100,
              padding: '9px 18px',
              cursor: 'pointer',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s ease',
              boxShadow: cartItem
                ? '0 4px 12px rgba(16,185,129,0.3)'
                : '0 4px 12px rgba(255,107,53,0.3)',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={e => (e.currentTarget.style.transform = '')}
          >
            {cartItem ? `✓ Added (${cartItem.quantity})` : '+ Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
