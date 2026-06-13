'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';

// Public-facing roles shown on the landing page
const PUBLIC_ROLES: {
  id: UserRole;
  label: string;
  icon: string;
  description: string;
  color: string;
  gradient: string;
  demo: { email: string; password: string };
}[] = [
  {
    id: 'customer',
    label: 'Customer',
    icon: '🛒',
    description: 'Order food from restaurants & home chefs near you',
    color: '#FF6B35',
    gradient: 'linear-gradient(135deg, rgba(255,107,53,0.15) 0%, rgba(255,59,48,0.05) 100%)',
    demo: { email: 'customer@bitezy.com', password: 'customer123' },
  },
  {
    id: 'restaurant',
    label: 'Restaurant Owner',
    icon: '🍽️',
    description: 'Manage your restaurant, menu, orders & analytics',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(99,102,241,0.05) 100%)',
    demo: { email: 'restaurant@bitezy.com', password: 'resto123' },
  },
  {
    id: 'chef',
    label: 'Home Chef',
    icon: '👩‍🍳',
    description: 'Sell your homemade food and grow your kitchen business',
    color: '#10B981',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.05) 100%)',
    demo: { email: 'chef@bitezy.com', password: 'chef123' },
  },
];

// Admin kept separate — not shown in the public grid
const ADMIN_ROLE = {
  id: 'admin' as UserRole,
  label: 'App Owner',
  icon: '⚡',
  description: 'Platform administration & full analytics dashboard',
  color: '#8B5CF6',
  gradient: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(109,40,217,0.05) 100%)',
  demo: { email: 'admin@bitezy.com', password: 'admin123' },
};

// All roles combined for the "switch role" quick-list in the login panel
const ALL_ROLES = [...PUBLIC_ROLES, ADMIN_ROLE];

export default function RoleSelectionPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState<'select' | 'login' | 'admin-login'>('select');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // secret: track how many times the footer copyright text is clicked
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
    await new Promise(r => setTimeout(r, 800));
    const result = login(email, password);
    setIsLoading(false);
    if (result.success) {
      const user = JSON.parse(localStorage.getItem('bitezy_user') || '{}');
      switch (user.role) {
        case 'customer': router.push('/customer'); break;
        case 'restaurant': router.push('/restaurant'); break;
        case 'chef': router.push('/chef'); break;
        case 'admin': router.push('/admin'); break;
        default: router.push('/customer');
      }
    } else {
      setError(result.error || 'Invalid credentials');
    }
  };

  // Secret footer click handler: 5 clicks reveals the admin login
  const handleFooterClick = () => {
    const next = footerClicks + 1;
    setFooterClicks(next);
    if (next >= 5) {
      setFooterClicks(0);
      handleRoleSelect('admin', true);
    }
  };

  const isAdminLogin = step === 'admin-login';
  const isLoginStep = step === 'login' || step === 'admin-login';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 30% 20%, rgba(255,107,53,0.12) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(139,92,246,0.08) 0%, transparent 50%), #0D0D0D',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Floating decorative food emojis */}
      {[
        { emoji: '🍕', top: '10%', left: '8%', size: 60, dur: 4, delay: 0 },
        { emoji: '🍜', top: '20%', right: '10%', size: 50, dur: 5, delay: -2 },
        { emoji: '🍣', bottom: '15%', left: '12%', size: 45, dur: 6, delay: -1 },
        { emoji: '🥘', bottom: '20%', right: '8%', size: 55, dur: 4.5, delay: -3 },
      ].map(({ emoji, top, left, right, bottom, size, dur, delay }) => (
        <div key={emoji} style={{
          position: 'absolute',
          ...(top && { top }), ...(left && { left }),
          ...(right && { right }), ...(bottom && { bottom }),
          fontSize: size,
          opacity: 0.05,
          animation: `float ${dur}s ease-in-out infinite`,
          animationDelay: `${delay}s`,
          userSelect: 'none',
          pointerEvents: 'none',
        }}>{emoji}</div>
      ))}

      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 48, animation: 'fadeIn 0.6s ease' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{
            width: 52, height: 52,
            background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28,
            boxShadow: '0 8px 32px rgba(255,107,53,0.4)',
          }}>🍱</div>
          <span style={{
            fontSize: 40, fontWeight: 900,
            background: 'linear-gradient(135deg, #FF6B35, #FF3B30)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-1px',
          }}>Bitezy</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, letterSpacing: '0.2px' }}>
          Food that feels like home ✨
        </p>
      </div>

      {/* Main container */}
      <div style={{
        width: '100%',
        maxWidth: step === 'select' ? 760 : 440,
        transition: 'max-width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        {/* ── ROLE SELECTION (3 public roles) ── */}
        {step === 'select' && (
          <div>
            <h1 style={{
              textAlign: 'center', fontSize: 28, fontWeight: 800,
              marginBottom: 8, color: '#fff',
            }}>
              Welcome to Bitezy
            </h1>
            <p style={{
              textAlign: 'center', color: 'var(--text-secondary)',
              marginBottom: 40, fontSize: 16,
            }}>
              Choose your role to get started
            </p>

            {/* 3-column grid for public roles */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 16,
            }}>
              {PUBLIC_ROLES.map((role, i) => (
                <button
                  key={role.id}
                  id={`role-${role.id}`}
                  onClick={() => handleRoleSelect(role.id)}
                  style={{
                    background: role.gradient,
                    border: `2px solid ${role.color}30`,
                    borderRadius: 20,
                    padding: '32px 20px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    animation: `scaleIn 0.4s ease ${i * 0.1}s both`,
                    outline: 'none',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-6px) scale(1.02)';
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 20px 48px rgba(0,0,0,0.55), 0 0 0 1px ${role.color}40`;
                    (e.currentTarget as HTMLButtonElement).style.borderColor = `${role.color}60`;
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = '';
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
                    (e.currentTarget as HTMLButtonElement).style.borderColor = `${role.color}30`;
                  }}
                >
                  <div style={{ fontSize: 52, marginBottom: 16, lineHeight: 1 }}>{role.icon}</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
                    {role.label}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 1.5, marginBottom: 20 }}>
                    {role.description}
                  </div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '9px 20px',
                    background: role.color,
                    borderRadius: 100,
                    fontSize: 13, fontWeight: 600, color: '#fff',
                    boxShadow: `0 4px 16px ${role.color}50`,
                  }}>
                    Sign In →
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── ADMIN LOGIN (separate, minimal) ── */}
        {isAdminLogin && (
          <div style={{
            background: 'rgba(139,92,246,0.04)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(139,92,246,0.15)',
            borderRadius: 24,
            padding: 40,
            animation: 'scaleIn 0.3s ease',
          }}>
            <button
              onClick={() => { setStep('select'); setError(''); setFooterClicks(0); }}
              style={{
                background: 'none', border: 'none',
                color: 'var(--text-secondary)', fontSize: 14,
                cursor: 'pointer', marginBottom: 28,
                display: 'flex', alignItems: 'center', gap: 6, padding: 0,
              }}
            >
              ← Back
            </button>

            {/* Admin header — no demo credentials box, more discreet */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
              <div style={{
                width: 52, height: 52,
                background: 'rgba(139,92,246,0.15)',
                border: '1px solid rgba(139,92,246,0.3)',
                borderRadius: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26,
              }}>⚡</div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>Admin Access</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Restricted — authorised personnel only
                </div>
              </div>
            </div>

            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: 16 }}>
                <label className="input-label">Email</label>
                <input
                  id="admin-login-email"
                  type="email"
                  className="input-field"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@bitezy.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div style={{ marginBottom: 28 }}>
                <label className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    style={{ paddingRight: 48 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 14, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18,
                    }}
                  >
                    {showPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 10, padding: '10px 14px',
                  marginBottom: 16, fontSize: 14, color: '#EF4444',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  ⚠️ {error}
                </div>
              )}

              <button
                id="admin-login-submit"
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%', padding: '14px 24px',
                  background: isLoading ? '#333' : 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                  color: '#fff', border: 'none', borderRadius: 14,
                  fontSize: 16, fontWeight: 700,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: isLoading ? 'none' : '0 8px 24px rgba(139,92,246,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {isLoading ? (
                  <>
                    <span style={{
                      width: 18, height: 18,
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Authenticating...
                  </>
                ) : (
                  '⚡ Access Admin Panel'
                )}
              </button>
            </form>
          </div>
        )}

        {/* ── PUBLIC LOGIN FORM ── */}
        {step === 'login' && (
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 24,
            padding: 40,
            animation: 'scaleIn 0.3s ease',
          }}>
            <button
              onClick={() => { setStep('select'); setError(''); }}
              style={{
                background: 'none', border: 'none',
                color: 'var(--text-secondary)', fontSize: 14,
                cursor: 'pointer', marginBottom: 24,
                display: 'flex', alignItems: 'center', gap: 6, padding: 0,
              }}
            >
              ← Back to role selection
            </button>

            {/* Role indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <div style={{
                width: 52, height: 52,
                background: selectedRoleData?.gradient,
                border: `2px solid ${selectedRoleData?.color}40`,
                borderRadius: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26,
              }}>
                {selectedRoleData?.icon}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
                  Sign in as {selectedRoleData?.label}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {selectedRoleData?.description}
                </div>
              </div>
            </div>

            {/* Demo credentials notice */}
            <div style={{
              background: `${selectedRoleData?.color}12`,
              border: `1px solid ${selectedRoleData?.color}28`,
              borderRadius: 12,
              padding: '12px 16px',
              marginBottom: 24,
              fontSize: 13,
              color: 'rgba(255,255,255,0.7)',
              lineHeight: 1.6,
            }}>
              <div style={{ fontWeight: 600, marginBottom: 4, color: selectedRoleData?.color }}>
                🔑 Demo Credentials
              </div>
              <div>Email: <strong style={{ color: '#fff' }}>{selectedRoleData?.demo.email}</strong></div>
              <div>Password: <strong style={{ color: '#fff' }}>{selectedRoleData?.demo.password}</strong></div>
              <div style={{ marginTop: 4, opacity: 0.6, fontSize: 12 }}>
                Pre-filled — just click Sign In!
              </div>
            </div>

            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: 16 }}>
                <label className="input-label">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  className="input-field"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    style={{ paddingRight: 48 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 14, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18,
                    }}
                  >
                    {showPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 10, padding: '10px 14px',
                  marginBottom: 16, fontSize: 14, color: '#EF4444',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  ⚠️ {error}
                </div>
              )}

              <button
                id="login-submit"
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%', padding: '14px 24px',
                  background: isLoading ? '#333' : `linear-gradient(135deg, ${selectedRoleData?.color}, ${selectedRoleData?.color}CC)`,
                  color: '#fff', border: 'none', borderRadius: 14,
                  fontSize: 16, fontWeight: 700,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: isLoading ? 'none' : `0 8px 24px ${selectedRoleData?.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {isLoading ? (
                  <>
                    <span style={{
                      width: 18, height: 18,
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Signing in...
                  </>
                ) : (
                  `Sign In as ${selectedRoleData?.label} →`
                )}
              </button>
            </form>

            {/* Quick-switch to other public roles only */}
            <div style={{
              marginTop: 28, paddingTop: 24,
              borderTop: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{
                fontSize: 12, color: 'var(--text-muted)', marginBottom: 12,
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>
                Switch Role
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {PUBLIC_ROLES.filter(r => r.id !== selectedRole).map(r => (
                  <button
                    key={r.id}
                    onClick={() => handleRoleSelect(r.id)}
                    style={{
                      flex: 1,
                      background: 'rgba(255,255,255,0.03)',
                      border: `1px solid rgba(255,255,255,0.06)`,
                      borderRadius: 10, padding: '8px 12px',
                      cursor: 'pointer', textAlign: 'center',
                      transition: 'all 0.2s ease',
                      color: 'var(--text-secondary)',
                      fontSize: 12, fontWeight: 500,
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)';
                      (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)';
                      (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                    }}
                  >
                    {r.icon} {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer — copyright text acts as a 5-click secret trigger for admin */}
      <div style={{
        marginTop: 40,
        textAlign: 'center',
      }}>
        <span
          onClick={handleFooterClick}
          title={footerClicks > 0 ? `${5 - footerClicks} more clicks…` : undefined}
          style={{
            color: 'var(--text-muted)',
            fontSize: 13,
            cursor: 'default',
            userSelect: 'none',
            // subtle pulse once they've started clicking
            animation: footerClicks > 0 ? 'pulse-orange 1s ease-in-out' : undefined,
          }}
        >
          © 2025 Bitezy • Made with ❤️ for home chefs & food lovers
        </span>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
