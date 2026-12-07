'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import RoleSelectionPage from '@/components/RoleSelectionPage';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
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
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#111827]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EA580C] text-white shadow-xs">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#64748B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#EA580C]" />
            <span>Loading Bitezy...</span>
          </div>
        </div>
      </div>
    );
  }

  if (user) return null;

  return <RoleSelectionPage />;
}
