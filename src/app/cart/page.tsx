'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useApp } from '@/context/AppContext';
import { Trash2, ShoppingBag, Plus, Minus, Tag, Wallet, Ticket } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, clearCart, user, t } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Addresses & coupons lists
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'WALLET' | 'RAZORPAY'>('COD');

  // Load addresses on mount
  useEffect(() => {
    if (user && (user.role === 'CUSTOMER' || user.customer)) {
      setAddresses([
        { id: 'addr-1', title: 'Home', addressLine: 'Apt 402, Sunshine Heights, Bandra West, Mumbai, MH - 400050' },
        { id: 'addr-2', title: 'Office', addressLine: 'Floor 12, Maker Chambers, Nariman Point, Mumbai, MH - 400021' }
      ]);
      setSelectedAddress('addr-1');
    }
  }, [user]);

  const isHomemade = cart.length > 0 ? cart[0].isHomemade : false;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = isHomemade ? 0.00 : parseFloat((subtotal * 0.05).toFixed(2)); // 0% GST for homemade, 5% for restaurants
  const deliveryFee = cart.length > 0 ? 25.00 : 0.00; // Flat reasonable delivery fee

  // Coupon calculations
  let discount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'PERCENTAGE') {
      discount = (subtotal * activeCoupon.discountVal) / 100;
      if (activeCoupon.maxDiscount && discount > activeCoupon.maxDiscount) {
        discount = activeCoupon.maxDiscount;
      }
    } else {
      discount = activeCoupon.discountVal;
    }
  }

  const total = Math.max(0, subtotal + tax + deliveryFee - discount);

  const applyCoupon = () => {
    setCouponError('');
    if (!couponCode) return;

    // Simulate coupon fetching check
    if (couponCode.toUpperCase() === 'WELCOME50') {
      if (subtotal < 150) {
        setCouponError('Minimum order value for WELCOME50 is ₹150');
        return;
      }
      setActiveCoupon({
        code: 'WELCOME50',
        discountType: 'PERCENTAGE',
        discountVal: 50,
        maxDiscount: 100,
      });
    } else if (couponCode.toUpperCase() === 'FLAT100') {
      if (subtotal < 350) {
        setCouponError('Minimum order value for FLAT100 is ₹350');
        return;
      }
      setActiveCoupon({
        code: 'FLAT100',
        discountType: 'FLAT',
        discountVal: 100,
      });
    } else {
      setCouponError('Invalid coupon code');
    }
  };

  const handleCheckout = async () => {
    setError('');
    if (!user) {
      router.push('/login');
      return;
    }

    if (!selectedAddress) {
      setError('Please select a delivery address');
      return;
    }

    if (paymentMethod === 'WALLET' && user.wallet.balance < total) {
      setError('Insufficient wallet balance. Please choose another payment method.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        items: cart.map((i) => ({ foodItemId: i.id, quantity: i.quantity })),
        deliveryAddressId: selectedAddress,
        couponCode: activeCoupon?.code || null,
        paymentMethod,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');

      // Success
      clearCart();
      router.push(`/orders/${data.orderId}`);
    } catch (err: any) {
      setError(err.message || 'Error occurred during checkout.');
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="max-w-md mx-auto px-4 py-20 text-center flex-1 flex flex-col justify-center items-center gap-4">
          <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <ShoppingBag size={32} />
          </div>
          <h2 className="text-xl font-extrabold text-foreground">{t('emptyCart')}</h2>
          <p className="text-xs text-muted-foreground">Browse our marketplace to find fresh delicious meals.</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
          >
            Explore Dishes
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-8 flex-grow w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Items & Address Selector */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2 text-foreground">
              <ShoppingBag size={20} className="text-primary" />
              Cart Items
            </h2>
            <div className="divide-y divide-border/40">
              {cart.map((item) => (
                <div key={item.id} className="py-4 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover bg-muted shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-foreground truncate">{item.name}</h3>
                    <span className="text-[10px] uppercase font-black tracking-wider text-muted-foreground">
                      {item.isHomemade ? 'Homemade Chef Item' : 'Restaurant Dish'}
                    </span>
                    <p className="text-sm font-extrabold text-foreground mt-1">₹{item.price}</p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2 border border-border/80 rounded-xl px-2 py-1">
                    <button
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      className="p-1 hover:bg-muted rounded text-muted-foreground cursor-pointer"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      className="p-1 hover:bg-muted rounded text-muted-foreground cursor-pointer"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery address details */}
          <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-black mb-4 text-foreground">Select Delivery Address</h2>
            {!user ? (
              <div className="text-center py-6 bg-muted/40 rounded-2xl border border-dashed border-border p-4">
                <p className="text-xs text-muted-foreground mb-3">Please sign in to choose an address and checkout.</p>
                <button
                  onClick={() => router.push('/login')}
                  className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedAddress === addr.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border/80 hover:bg-muted/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress === addr.id}
                      onChange={() => setSelectedAddress(addr.id)}
                      className="mt-1 accent-primary"
                    />
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-primary block">
                        {addr.title}
                      </span>
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        {addr.addressLine}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Order Summary & Payment Method */}
        <div className="space-y-6">
          <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-foreground">Order Summary</h2>

            {/* Coupons Promo Input */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1 flex items-center gap-1.5 px-3 py-2 border border-border/80 rounded-xl bg-card text-xs">
                  <Tag size={14} className="text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Enter Coupon (e.g. WELCOME50)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full bg-transparent outline-none ring-0 border-0"
                  />
                </div>
                <button
                  onClick={applyCoupon}
                  className="px-3 py-2 bg-primary text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="text-[10px] text-destructive font-semibold">{couponError}</p>}
              {activeCoupon && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-500/10 p-2 rounded-lg">
                  <Ticket size={14} />
                  <span>Coupon {activeCoupon.code} applied!</span>
                </div>
              )}
            </div>

            {/* Pricing breakdown */}
            <div className="space-y-3 text-xs border-b border-border/40 pb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold text-foreground">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">GST {tax > 0 ? '(5%)' : '(0%)'}</span>
                <span className="font-bold text-foreground">₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Charges</span>
                <span className="font-bold text-foreground">₹{deliveryFee.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center text-sm font-extrabold text-foreground">
              <span>Total Amount</span>
              <span className="text-lg text-primary font-black">₹{total.toFixed(2)}</span>
            </div>

            {/* Payment Method Selector */}
            {user && (
              <div className="space-y-3 border-t border-border/40 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                  Payment Method
                </span>
                
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('COD')}
                    className={`py-2 px-1 rounded-xl border text-[10px] font-bold text-center transition-colors cursor-pointer ${
                      paymentMethod === 'COD' ? 'border-primary bg-primary/5 text-primary' : 'border-border/80 text-muted-foreground'
                    }`}
                  >
                    Cash on Delivery
                  </button>

                  <button
                    onClick={() => setPaymentMethod('WALLET')}
                    className={`py-2 px-1 rounded-xl border text-[10px] font-bold text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                      paymentMethod === 'WALLET' ? 'border-primary bg-primary/5 text-primary' : 'border-border/80 text-muted-foreground'
                    }`}
                  >
                    <Wallet size={12} />
                    <span>Wallet (₹{user.wallet?.balance || 0})</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`py-2 px-1 rounded-xl border text-[10px] font-bold text-center transition-colors cursor-pointer ${
                      paymentMethod === 'RAZORPAY' ? 'border-primary bg-primary/5 text-primary' : 'border-border/80 text-muted-foreground'
                    }`}
                  >
                    Cards / UPI (Razorpay)
                  </button>
                </div>
              </div>
            )}

            {/* Place Order button */}
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-[11px] rounded-xl font-bold">
                {error}
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-black rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-55"
            >
              {loading ? 'Processing Order...' : user ? t('placeOrder') : 'Login to Place Order'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
