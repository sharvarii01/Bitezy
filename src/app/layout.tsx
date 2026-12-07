import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { MotionProvider } from '@/components/MotionProvider';

export const metadata: Metadata = {
  title: 'Bitezy – Order Food from Restaurants & Home Chefs',
  description:
    'Discover homemade food from verified home chefs and top restaurants near you. Order delicious meals with fast delivery.',
  keywords: ['food delivery', 'home chef', 'restaurants', 'homemade food', 'Bitezy'],
  openGraph: {
    title: 'Bitezy – Order Food from Restaurants & Home Chefs',
    description: 'Discover homemade food from verified home chefs and top restaurants near you.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="font-sans">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-[#111827] antialiased">
        <MotionProvider>
          <TooltipProvider delayDuration={200}>
            <AuthProvider>
              <CartProvider>
                {children}
                <Toaster theme="light" position="bottom-right" richColors />
              </CartProvider>
            </AuthProvider>
          </TooltipProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
