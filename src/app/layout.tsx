import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export const metadata: Metadata = {
  title: 'Bitezy – Order Food from Restaurants & Home Chefs',
  description: 'Discover homemade food from verified home chefs and top restaurants near you. Order delicious meals with fast delivery.',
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
