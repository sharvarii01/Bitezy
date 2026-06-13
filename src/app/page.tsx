'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import RoleSelectionPage from '@/components/RoleSelectionPage';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      // Redirect to appropriate dashboard
      switch (user.role) {
        case 'customer': router.push('/customer'); break;
        case 'restaurant': router.push('/restaurant'); break;
        case 'chef': router.push('/chef'); break;
        case 'admin': router.push('/admin'); break;
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-dark)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 48,
            marginBottom: 16,
            animation: 'float 2s ease-in-out infinite',
          }}>🍜</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Loading Bitezy...</p>
        </div>
      </div>
    );
  }

  if (user) return null; // redirecting

  return <RoleSelectionPage />;
}
