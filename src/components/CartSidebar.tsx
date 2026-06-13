'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Address } from '@/types';
import { useRouter } from 'next/navigation';

const SAVED_ADDRESSES: Address[] = [
  { label: 'Home', line1: '123 Koregaon Park', line2: 'Near Ruby Hall Clinic', city: 'Pune', pincode: '411001', isDefault: true },
  { label: 'Work', line1: '456 Hinjewadi Phase 1', line2: 'Tower B, InfoPark', city: 'Pune', pincode: '411057' },
  { label: 'Other', line1: '789 Baner Road', city: 'Pune', pincode: '411045' },
];

interface CartSidebarProps {
  onClose: () => void;
}

export default function CartSidebar({ onClose }: CartSidebarProps) {
  const { items, removeItem, updateQty, total, deliveryFee, gst, grandTotal, deliveryAddress, setDeliveryAddress } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<'cart' | 'address' | 'payment'>('cart');
  const [selectedAddress, setSelectedAddress] = useState<Address>(
    SAVED_ADDRESSES.find(a => a.isDefault) || SAVED_ADDRESSES[0]
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState<Partial<Address>>({});
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleAddressConfirm = () => {
    setDeliveryAddress(selectedAddress);
    setStep('payment');
  };

  const handlePlaceOrder = () => {
    // Simulate order placement
    setOrderPlaced(true);
    setTimeout(() => {
      onClose();
    }, 3000);
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(6px)',
          zIndex: 199,
        }}
      />

      {/* Sidebar */}
      <div style={{
        position: 'fixed',
        top: 0, right: 0,
        width: 420,
        height: '100vh',
        background: '#141414',
        borderLeft: '1px solid var(--border)',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
        animation: 'slideInRight 0.3s ease',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          {step !== 'cart' && (
            <button
              onClick={() => setStep(step === 'payment' ? 'address' : 'cart')}
              style={{
                background: 'none', border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer', fontSize: 20,
                padding: 0,
              }}
            >←</button>
          )}
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              {step === 'cart' ? '🛒 Your Cart' : step === 'address' ? '📍 Delivery Address' : '💳 Payment'}
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {step === 'cart' ? `${items.reduce((s, i) => s + i.quantity, 0)} items` : step === 'address' ? 'Select or add address' : 'Review & pay'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              marginLeft: 'auto',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border)',
              borderRadius: '50%',
              width: 36, height: 36,
              cursor: 'pointer',
              color: '#fff',
              fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >✕</button>
        </div>

        {/* Progress Steps */}
        <div style={{
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          borderBottom: '1px solid var(--border)',
        }}>
          {['cart', 'address', 'payment'].map((s, i) => (
            <React.Fragment key={s}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <div style={{
                  width: 24, height: 24,
                  borderRadius: '50%',
                  background: step === s
                    ? 'linear-gradient(135deg, #FF6B35, #FF3B30)'
                    : ['cart', 'address', 'payment'].indexOf(step) > i
                    ? '#10B981'
                    : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, color: '#fff',
                  transition: 'all 0.3s ease',
                }}>
                  {['cart', 'address', 'payment'].indexOf(step) > i ? '✓' : i + 1}
                </div>
                <span style={{
                  fontSize: 12,
                  color: step === s ? 'var(--orange-primary)' : 'var(--text-muted)',
                  fontWeight: step === s ? 600 : 400,
                  textTransform: 'capitalize',
                }}>{s}</span>
              </div>
              {i < 2 && <div style={{ flex: 1, height: 1, background: 'var(--border)', margin: '0 4px' }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {/* ── CART STEP ── */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', paddingTop: 60 }}>
                  <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
                  <h3 style={{ fontSize: 18, marginBottom: 8 }}>Cart is empty</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Add delicious items to your cart!
                  </p>
                  <button
                    onClick={onClose}
                    className="btn-primary"
                    style={{ marginTop: 20 }}
                  >
                    Browse Food
                  </button>
                </div>
              ) : (
                <div>
                  {items.map(item => {
                    const effectivePrice = item.food.discount
                      ? Math.round(item.food.price * (1 - item.food.discount / 100))
                      : item.food.price;
                    return (
                      <div
                        key={item.food.id}
                        style={{
                          display: 'flex',
                          gap: 12,
                          padding: '14px 0',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        <img
                          src={item.food.image}
                          alt={item.food.name}
                          style={{
                            width: 70, height: 70,
                            borderRadius: 12, objectFit: 'cover',
                            flexShrink: 0,
                          }}
                          onError={e => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop';
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, color: '#fff' }}>
                            {item.food.name}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                            {item.food.vendorName}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--orange-primary)' }}>
                              ₹{effectivePrice * item.quantity}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button
                                onClick={() => updateQty(item.food.id, item.quantity - 1)}
                                style={{
                                  width: 28, height: 28,
                                  background: 'rgba(255,107,53,0.1)',
                                  border: '1px solid rgba(255,107,53,0.3)',
                                  borderRadius: '50%',
                                  color: 'var(--orange-primary)',
                                  cursor: 'pointer',
                                  fontSize: 16, fontWeight: 700,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                              >−</button>
                              <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQty(item.food.id, item.quantity + 1)}
                                style={{
                                  width: 28, height: 28,
                                  background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
                                  border: 'none',
                                  borderRadius: '50%',
                                  color: '#fff',
                                  cursor: 'pointer',
                                  fontSize: 16, fontWeight: 700,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                              >+</button>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.food.id)}
                          style={{
                            background: 'none', border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '4px',
                            fontSize: 16,
                            alignSelf: 'flex-start',
                          }}
                        >🗑️</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── ADDRESS STEP ── */}
          {step === 'address' && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>
                  Saved Addresses
                </h3>
                {SAVED_ADDRESSES.map((addr, i) => (
                  <label
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: '14px 16px',
                      background: selectedAddress?.label === addr.label
                        ? 'rgba(255,107,53,0.08)'
                        : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${selectedAddress?.label === addr.label ? 'var(--orange-primary)' : 'var(--border)'}`,
                      borderRadius: 12,
                      marginBottom: 10,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress?.label === addr.label}
                      onChange={() => setSelectedAddress(addr)}
                      style={{ accentColor: 'var(--orange-primary)', marginTop: 3 }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        marginBottom: 4,
                      }}>
                        <span style={{
                          fontSize: 16,
                        }}>
                          {addr.label === 'Home' ? '🏠' : addr.label === 'Work' ? '🏢' : '📍'}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: 15 }}>{addr.label}</span>
                        {addr.isDefault && (
                          <span className="badge badge-green" style={{ fontSize: 10, padding: '2px 8px' }}>Default</span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {addr.line1}
                        {addr.line2 && `, ${addr.line2}`}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {addr.city} – {addr.pincode}
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              {/* Add new address */}
              <button
                onClick={() => setShowNewAddress(!showNewAddress)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255,107,53,0.05)',
                  border: '1.5px dashed rgba(255,107,53,0.3)',
                  borderRadius: 12,
                  color: 'var(--orange-primary)',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 16,
                  transition: 'all 0.2s ease',
                }}
              >
                + Add New Address
              </button>

              {showNewAddress && (
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 16,
                }}>
                  <input
                    placeholder="Label (Home, Work...)"
                    className="input-field"
                    style={{ marginBottom: 10 }}
                    onChange={e => setNewAddr(p => ({ ...p, label: e.target.value }))}
                  />
                  <input
                    placeholder="Address Line 1"
                    className="input-field"
                    style={{ marginBottom: 10 }}
                    onChange={e => setNewAddr(p => ({ ...p, line1: e.target.value }))}
                  />
                  <input
                    placeholder="City"
                    className="input-field"
                    style={{ marginBottom: 10 }}
                    onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))}
                  />
                  <input
                    placeholder="Pincode"
                    className="input-field"
                    style={{ marginBottom: 10 }}
                    onChange={e => setNewAddr(p => ({ ...p, pincode: e.target.value }))}
                  />
                  <button
                    onClick={() => {
                      if (newAddr.label && newAddr.line1 && newAddr.city && newAddr.pincode) {
                        setSelectedAddress(newAddr as Address);
                        setShowNewAddress(false);
                      }
                    }}
                    className="btn-primary"
                    style={{ width: '100%' }}
                  >
                    Save & Use This Address
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── PAYMENT STEP ── */}
          {step === 'payment' && !orderPlaced && (
            <div>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
              }}>
                <h4 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 600, textTransform: 'uppercase' }}>
                  📍 Delivery to
                </h4>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{selectedAddress?.label}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {selectedAddress?.line1}, {selectedAddress?.city} – {selectedAddress?.pincode}
                </div>
              </div>

              {/* Order summary */}
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
              }}>
                <h4 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                  Order Summary
                </h4>
                {items.map(item => {
                  const ep = item.food.discount
                    ? Math.round(item.food.price * (1 - item.food.discount / 100))
                    : item.food.price;
                  return (
                    <div key={item.food.id} style={{
                      display: 'flex', justifyContent: 'space-between',
                      fontSize: 13, marginBottom: 8,
                      color: 'var(--text-secondary)',
                    }}>
                      <span>{item.food.name} × {item.quantity}</span>
                      <span>₹{ep * item.quantity}</span>
                    </div>
                  );
                })}
              </div>

              {/* Payment methods */}
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                  Payment Method
                </h4>
                {[
                  { id: 'upi', label: 'UPI / QR', icon: '📱' },
                  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
                  { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
                ].map((m, i) => (
                  <label
                    key={m.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 16px',
                      background: i === 0 ? 'rgba(255,107,53,0.08)' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${i === 0 ? 'var(--orange-primary)' : 'var(--border)'}`,
                      borderRadius: 12,
                      marginBottom: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <input type="radio" name="payment" defaultChecked={i === 0} style={{ accentColor: 'var(--orange-primary)' }} />
                    <span style={{ fontSize: 20 }}>{m.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{m.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Order Placed Success */}
          {orderPlaced && (
            <div style={{ textAlign: 'center', paddingTop: 40 }}>
              <div style={{ fontSize: 80, marginBottom: 20, animation: 'float 2s ease-in-out infinite' }}>🎉</div>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Order Placed!</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 20 }}>
                Your food is being prepared and will arrive in 30–45 minutes.
              </p>
              <div style={{
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.3)',
                borderRadius: 12,
                padding: 16,
                display: 'inline-block',
              }}>
                <div style={{ fontSize: 28, marginBottom: 4 }}>🛵</div>
                <div style={{ fontSize: 14, color: '#10B981', fontWeight: 600 }}>Estimated delivery: 35 min</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!orderPlaced && (
          <div style={{
            padding: '20px 24px',
            borderTop: '1px solid var(--border)',
            background: '#141414',
          }}>
            {items.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                {[
                  { label: 'Subtotal', value: `₹${Math.round(total)}` },
                  { label: 'Delivery Fee', value: `₹${deliveryFee}` },
                  { label: `GST (5%)`, value: `₹${gst}` },
                ].map(row => (
                  <div key={row.label} style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: 13, marginBottom: 6,
                    color: 'var(--text-secondary)',
                  }}>
                    <span>{row.label}</span>
                    <span>{row.value}</span>
                  </div>
                ))}
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 17, fontWeight: 800,
                  borderTop: '1px solid var(--border)',
                  paddingTop: 10, marginTop: 6,
                  color: '#fff',
                }}>
                  <span>Grand Total</span>
                  <span style={{ color: 'var(--orange-primary)' }}>₹{Math.round(grandTotal)}</span>
                </div>
              </div>
            )}

            {step === 'cart' && items.length > 0 && (
              <button
                id="proceed-to-address"
                onClick={() => setStep('address')}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: 16 }}
              >
                Select Delivery Address →
              </button>
            )}

            {step === 'address' && (
              <button
                id="confirm-address"
                onClick={handleAddressConfirm}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: 16 }}
              >
                Confirm Address & Pay →
              </button>
            )}

            {step === 'payment' && (
              <button
                id="place-order"
                onClick={handlePlaceOrder}
                className="btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: 16 }}
              >
                🎉 Place Order – ₹{Math.round(grandTotal)}
              </button>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}
