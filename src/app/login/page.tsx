'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { UtensilsCrossed, Mail, Lock, User, ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, t } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('CUSTOMER');

  // Chef / Restaurant specific registrations
  const [kitchenName, setKitchenName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister 
      ? { email, password, name, role, kitchenName, restaurantName }
      : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Success
      setUser(data.user);

      // Redirect depending on user role
      if (data.user.role === 'ADMIN') router.push('/dashboard/admin');
      else if (data.user.role === 'HOME_CHEF') router.push('/dashboard/chef');
      else if (data.user.role === 'RESTAURANT_OWNER') router.push('/dashboard/restaurant');
      else if (data.user.role === 'DELIVERY_PARTNER') router.push('/dashboard/delivery');
      else router.push('/');
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
      setLoading(false);
    }
  };

  // Quick fill testing accounts
  const handleQuickFill = (testRole: string) => {
    setIsRegister(false);
    setPassword('password123');
    switch (testRole) {
      case 'ADMIN':
        setEmail('admin@bitezy.com');
        break;
      case 'CUSTOMER':
        setEmail('customer@bitezy.com');
        break;
      case 'HOME_CHEF':
        setEmail('chef@bitezy.com');
        break;
      case 'RESTAURANT':
        setEmail('restaurant@bitezy.com');
        break;
      case 'DELIVERY':
        setEmail('delivery@bitezy.com');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="h-12 w-12 rounded-2xl brand-gradient flex items-center justify-center text-white shadow-lg">
            <UtensilsCrossed size={24} />
          </div>
          <span className="text-3xl font-black tracking-tight text-gradient">
            Bitezy
          </span>
        </Link>
        <h2 className="mt-6 text-2xl font-black text-foreground">
          {isRegister ? 'Create your account' : 'Sign in to Bitezy'}
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {isRegister ? 'Join the marketplace today' : 'Connect with nearby flavors'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-card py-8 px-4 shadow-xl rounded-2xl border border-border/40 sm:px-10">
          <form className="space-y-6" onSubmit={handleAuth}>
            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold">
                {error}
              </div>
            )}

            {isRegister && (
              <>
                {/* Full name input */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Full Name
                  </label>
                  <div className="relative rounded-xl border border-border/80 focus-within:border-primary px-3 py-2 flex items-center gap-2">
                    <User size={16} className="text-muted-foreground" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-transparent border-0 outline-0 ring-0 text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Role selection dropdown */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Register As
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-sm font-medium outline-none"
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="HOME_CHEF">Home Chef (Housewife)</option>
                    <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                    <option value="DELIVERY_PARTNER">Delivery Partner</option>
                  </select>
                </div>

                {role === 'HOME_CHEF' && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Kitchen Name
                    </label>
                    <input
                      type="text"
                      required
                      value={kitchenName}
                      onChange={(e) => setKitchenName(e.target.value)}
                      placeholder="e.g. Grandma's Spices"
                      className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-sm font-medium outline-none"
                    />
                  </div>
                )}

                {role === 'RESTAURANT_OWNER' && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Restaurant Name
                    </label>
                    <input
                      type="text"
                      required
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="e.g. Spicy Tandoori Hub"
                      className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-sm font-medium outline-none"
                    />
                  </div>
                )}
              </>
            )}

            {/* Email input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Email Address
              </label>
              <div className="relative rounded-xl border border-border/80 focus-within:border-primary px-3 py-2 flex items-center gap-2">
                <Mail size={16} className="text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-transparent border-0 outline-0 ring-0 text-sm font-medium"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Password
              </label>
              <div className="relative rounded-xl border border-border/80 focus-within:border-primary px-3 py-2 flex items-center gap-2">
                <Lock size={16} className="text-muted-foreground" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-0 outline-0 ring-0 text-sm font-medium"
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-md flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-55"
            >
              {loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Social Google login mock */}
          <div className="mt-6">
            <div className="relative flex justify-center text-xs uppercase my-4">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
            <button
              onClick={() => {
                setUser({ id: 'user-customer', email: 'customer@bitezy.com', name: 'Rahul Sharma', role: 'CUSTOMER' });
                router.push('/');
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>

          {/* Toggle register */}
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>

          {/* Quick fills demo accounts (Super Helpful) */}
          <div className="mt-8 pt-6 border-t border-border/40">
            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground text-center mb-3">
              Sandbox Test Accounts (Quick-Fill)
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
              <button
                onClick={() => handleQuickFill('CUSTOMER')}
                className="py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-left flex items-center justify-between cursor-pointer"
              >
                <span>Rahul (Customer)</span>
                <Check size={10} className="text-emerald-500" />
              </button>
              <button
                onClick={() => handleQuickFill('HOME_CHEF')}
                className="py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-left flex items-center justify-between cursor-pointer"
              >
                <span>Sunita (Home Chef)</span>
                <Check size={10} className="text-amber-500" />
              </button>
              <button
                onClick={() => handleQuickFill('RESTAURANT')}
                className="py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-left flex items-center justify-between cursor-pointer"
              >
                <span>Grand Tandoor (Owner)</span>
                <Check size={10} className="text-blue-500" />
              </button>
              <button
                onClick={() => handleQuickFill('DELIVERY')}
                className="py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-left flex items-center justify-between cursor-pointer"
              >
                <span>Amit (Delivery Rider)</span>
                <Check size={10} className="text-purple-500" />
              </button>
              <button
                onClick={() => handleQuickFill('ADMIN')}
                className="col-span-2 py-1.5 px-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-center cursor-pointer"
              >
                System Administrator Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
