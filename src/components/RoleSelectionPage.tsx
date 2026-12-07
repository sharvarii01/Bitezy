'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  Store,
  ChefHat,
  ShieldCheck,
  UtensilsCrossed,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  Loader2,
  CheckCircle2,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { LiveHomeBackground } from '@/components/LiveHomeBackground';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface RoleOption {
  id: UserRole;
  label: string;
  icon: LucideIcon;
  description: string;
  badgeClass: string;
  iconWrapClass: string;
  demo: { email: string; password: string };
}

const PUBLIC_ROLES: RoleOption[] = [
  {
    id: 'customer',
    label: 'Customer',
    icon: ShoppingBag,
    description: 'Browse restaurants & home chefs and order freshly prepared meals.',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    iconWrapClass: 'bg-orange-50 text-orange-600 border-orange-200',
    demo: { email: 'customer@bitezy.com', password: 'customer123' },
  },
  {
    id: 'restaurant',
    label: 'Restaurant Owner',
    icon: Store,
    description: 'Manage your restaurant menu, incoming orders, and sales analytics.',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    iconWrapClass: 'bg-blue-50 text-blue-600 border-blue-200',
    demo: { email: 'restaurant@bitezy.com', password: 'resto123' },
  },
  {
    id: 'chef',
    label: 'Home Chef',
    icon: ChefHat,
    description: 'Offer authentic homemade dishes and grow your kitchen business.',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconWrapClass: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    demo: { email: 'chef@bitezy.com', password: 'chef123' },
  },
];

const ADMIN_ROLE: RoleOption = {
  id: 'admin',
  label: 'App Owner',
  icon: ShieldCheck,
  description: 'Platform administration and full marketplace analytics.',
  badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  iconWrapClass: 'bg-violet-50 text-violet-600 border-violet-200',
  demo: { email: 'admin@bitezy.com', password: 'admin123' },
};

const ALL_ROLES = [...PUBLIC_ROLES, ADMIN_ROLE];

export default function RoleSelectionPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState<'select' | 'login' | 'admin-login' | 'entering'>('select');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [enteringName, setEnteringName] = useState('');
  // Secret trigger: 5 clicks on footer copyright opens admin login
  const [footerClicks, setFooterClicks] = useState(0);
  const { login } = useAuth();
  const router = useRouter();

  const selectedRoleData = ALL_ROLES.find(r => r.id === selectedRole);

  const handleRoleSelect = (role: UserRole, isAdmin = false) => {
    setSelectedRole(role);
    const roleData = ALL_ROLES.find(r => r.id === role);
    if (roleData) {
      setEmail(roleData.demo.email);
      setPassword(roleData.demo.password);
    }
    setStep(isAdmin ? 'admin-login' : 'login');
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 600));
    const result = login(email, password);
    setIsLoading(false);
    if (result.success) {
      const user = JSON.parse(localStorage.getItem('bitezy_user') || '{}');
      setEnteringName(user.name || selectedRoleData?.label || 'User');
      setStep('entering');
      await new Promise(r => setTimeout(r, 650));
      switch (user.role) {
        case 'customer':
          router.push('/customer');
          break;
        case 'restaurant':
          router.push('/restaurant');
          break;
        case 'chef':
          router.push('/chef');
          break;
        case 'admin':
          router.push('/admin');
          break;
        default:
          router.push('/customer');
      }
    } else {
      setError(result.error || 'Invalid credentials');
    }
  };

  const handleFooterClick = () => {
    const next = footerClicks + 1;
    setFooterClicks(next);
    if (next >= 5) {
      setFooterClicks(0);
      handleRoleSelect('admin', true);
    }
  };

  const isAdminLogin = step === 'admin-login';
  const SelectedIcon = selectedRoleData?.icon || UtensilsCrossed;

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-10 text-[#111827] sm:px-6">
      {/* Live White-Theme Interactive Canvas Background */}
      <LiveHomeBackground />

      {/* Top Minimal Brand Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-center"
      >
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#E5E7EB]/80 bg-white/90 px-4 py-2 shadow-2xs backdrop-blur-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EA580C] text-white shadow-xs">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-[#111827]">Bitezy</span>
            <p className="text-xs text-[#64748B]">Restaurants &amp; Home Chefs Marketplace</p>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <main className="relative z-10 mx-auto my-8 w-full max-w-4xl">
        <AnimatePresence mode="wait">
          {/* ── ROLE SELECTION ── */}
          {step === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              <div className="mx-auto max-w-xl text-center">
                <Badge
                  variant="outline"
                  className="mb-3 border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#64748B] shadow-2xs"
                >
                  Unified Food Ordering &amp; Operations Portal
                </Badge>
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                  Welcome to Bitezy
                </h1>
                <p className="mt-2 text-sm text-[#64748B] sm:text-base">
                  Select your workspace role to continue into the platform.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {PUBLIC_ROLES.map((role, index) => {
                  const Icon = role.icon;
                  return (
                    <motion.div
                      key={role.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.32,
                        delay: index * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Card
                        id={`role-${role.id}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleRoleSelect(role.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleRoleSelect(role.id);
                          }
                        }}
                        className="group h-full cursor-pointer border border-[#E5E7EB] bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#111827]"
                      >
                        <div className="flex h-full flex-col justify-between space-y-6">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div
                                className={cn(
                                  'flex h-11 w-11 items-center justify-center rounded-xl border',
                                  role.iconWrapClass
                                )}
                              >
                                <Icon className="h-5 w-5" />
                              </div>
                              <Badge variant="outline" className={cn('text-[11px]', role.badgeClass)}>
                                Portal
                              </Badge>
                            </div>
                            <div>
                              <h2 className="text-lg font-semibold text-[#111827]">{role.label}</h2>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                                {role.description}
                              </p>
                            </div>
                          </div>

                          <Button
                            type="button"
                            className="w-full justify-between bg-[#111827] text-white group-hover:bg-[#1f2937]"
                          >
                            <span>Sign In</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ── ADMIN LOGIN ── */}
          {isAdminLogin && (
            <motion.div
              key="admin-login"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card className="mx-auto max-w-md border border-[#E5E7EB] bg-white shadow-sm">
                <CardHeader className="space-y-4 pb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('select');
                      setError('');
                      setFooterClicks(0);
                    }}
                    className="-ml-2 w-fit gap-1.5 text-[#64748B] hover:text-[#111827]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-violet-600">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-[#111827]">Admin Access</CardTitle>
                      <CardDescription className="text-xs text-[#64748B]">
                        Restricted — authorised personnel only
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="admin-login-email" className="text-xs font-medium text-[#111827]">
                        Email Address
                      </Label>
                      <Input
                        id="admin-login-email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="admin@bitezy.com"
                        required
                        autoComplete="email"
                        className="h-10 border-[#E5E7EB] bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="admin-login-password" className="text-xs font-medium text-[#111827]">
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="admin-login-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Enter password"
                          required
                          className="h-10 border-[#E5E7EB] bg-white pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#111827]"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-700">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <Button
                      id="admin-login-submit"
                      type="submit"
                      disabled={isLoading}
                      className="h-10 w-full bg-[#111827] text-white hover:bg-[#1f2937]"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Authenticating...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Access Admin Panel
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ── PUBLIC LOGIN FORM ── */}
          {step === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card className="mx-auto max-w-md border border-[#E5E7EB] bg-white shadow-sm">
                <CardHeader className="space-y-4 pb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('select');
                      setError('');
                    }}
                    className="-ml-2 w-fit gap-1.5 text-[#64748B] hover:text-[#111827]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to role selection
                  </Button>

                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                        selectedRoleData?.iconWrapClass
                      )}
                    >
                      <SelectedIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-[#111827]">
                        Sign in as {selectedRoleData?.label}
                      </CardTitle>
                      <CardDescription className="text-xs text-[#64748B]">
                        {selectedRoleData?.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <Alert className="border-[#E5E7EB] bg-[#F8FAFC] text-[#111827]">
                    <KeyRound className="h-4 w-4 text-[#EA580C]" />
                    <AlertTitle className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                      Demo Credentials (Pre-filled)
                    </AlertTitle>
                    <AlertDescription className="mt-1 space-y-0.5 text-xs text-[#64748B]">
                      <div>
                        Email: <strong className="text-[#111827]">{selectedRoleData?.demo.email}</strong>
                      </div>
                      <div>
                        Password:{' '}
                        <strong className="text-[#111827]">{selectedRoleData?.demo.password}</strong>
                      </div>
                    </AlertDescription>
                  </Alert>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="login-email" className="text-xs font-medium text-[#111827]">
                        Email Address
                      </Label>
                      <Input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        autoComplete="email"
                        className="h-10 border-[#E5E7EB] bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="login-password" className="text-xs font-medium text-[#111827]">
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          required
                          className="h-10 border-[#E5E7EB] bg-white pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#111827]"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-700">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <Button
                      id="login-submit"
                      type="submit"
                      disabled={isLoading}
                      className="h-10 w-full bg-[#111827] text-white hover:bg-[#1f2937]"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          <span>Sign In as {selectedRoleData?.label}</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>

                  <Separator className="bg-[#E5E7EB]" />

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Switch Role
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {PUBLIC_ROLES.filter(r => r.id !== selectedRole).map(r => {
                        const RIcon = r.icon;
                        return (
                          <Button
                            key={r.id}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleRoleSelect(r.id)}
                            className="justify-start gap-2 border-[#E5E7EB] bg-white text-xs text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
                          >
                            <RIcon className="h-3.5 w-3.5" />
                            <span className="truncate">{r.label}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ── POST-LOGIN PORTAL TRANSITION ANIMATION ── */}
          {step === 'entering' && (
            <motion.div
              key="entering"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card className="mx-auto max-w-md border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
                <div className="flex flex-col items-center space-y-4">
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600"
                  >
                    <CheckCircle2 className="h-7 w-7" />
                  </motion.div>

                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-[#111827]">
                      Welcome, {enteringName.split(' ')[0]}
                    </h2>
                    <p className="text-sm text-[#64748B]">
                      Preparing your {selectedRoleData?.label} workspace...
                    </p>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#EA580C]"
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer — 5 clicks triggers admin login */}
      <footer className="relative z-10 text-center">
        <span
          onClick={handleFooterClick}
          title={footerClicks > 0 ? `${5 - footerClicks} more clicks…` : undefined}
          className="cursor-default select-none text-xs text-[#64748B] transition-colors hover:text-[#111827]"
        >
          © 2025 Bitezy • Crafted for home chefs &amp; food lovers
        </span>
      </footer>
    </div>
  );
}
