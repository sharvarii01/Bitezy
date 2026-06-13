// types/index.ts

export type UserRole = 'customer' | 'restaurant' | 'chef' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  cuisine: string;
  vendorId: string;
  vendorName: string;
  vendorType: 'restaurant' | 'chef';
  rating: number;
  ratingCount: number;
  isVeg: boolean;
  isSpicy: boolean;
  prepTime: number; // minutes
  tags: string[];
  isAvailable: boolean;
  discount?: number;
}

export interface Vendor {
  id: string;
  name: string;
  type: 'restaurant' | 'chef';
  ownerId: string;
  image: string;
  coverImage: string;
  rating: number;
  ratingCount: number;
  address: string;
  city: string;
  cuisine: string[];
  minOrder: number;
  deliveryTime: string;
  isOpen: boolean;
  description: string;
  totalOrders: number;
  revenue: number;
}

export interface CartItem {
  food: FoodItem;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  vendorId: string;
  items: CartItem[];
  total: number;
  deliveryFee: number;
  gst: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  deliveryAddress: Address;
  createdAt: string;
  estimatedDelivery: string;
}

export interface Address {
  label: string;
  line1: string;
  line2?: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
}

export interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  weeklyData: { day: string; orders: number; revenue: number }[];
  topItems: { name: string; orders: number; revenue: number }[];
  customerSatisfaction: number;
}
