'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Store,
  UtensilsCrossed,
  Users,
  Package,
  IndianRupee,
  Flame,
  TrendingUp,
  Star,
  ChefHat,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { VENDORS, FOOD_ITEMS, getAdminAnalytics } from '@/lib/data';
import { Vendor } from '@/types';
import { DashboardShell, DashboardNavItem } from '@/components/DashboardShell';
import { KpiCard } from '@/components/KpiCard';
import { DietIndicator } from '@/components/DietIndicator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type Tab = 'Overview' | 'Analytics' | 'Vendors' | 'Food Items' | 'Users';

const NAV_ITEMS: DashboardNavItem<Tab>[] = [
  { id: 'Overview', label: 'Overview', icon: LayoutDashboard, domId: 'admin-sidebar-overview' },
  { id: 'Analytics', label: 'Analytics', icon: BarChart3, domId: 'admin-sidebar-analytics' },
  { id: 'Vendors', label: 'Vendors', icon: Store, domId: 'admin-sidebar-vendors' },
  { id: 'Food Items', label: 'Food Items', icon: UtensilsCrossed, domId: 'admin-sidebar-food-items' },
  { id: 'Users', label: 'Users', icon: Users, domId: 'admin-sidebar-users' },
];

const REGISTERED_USERS = [
  { name: 'Rahul Sharma', email: 'customer@bitezy.com', role: 'Customer', orders: 24, joined: 'Jan 2025' },
  { name: 'Vikram Patel', email: 'restaurant@bitezy.com', role: 'Restaurant Owner', orders: 8420, joined: 'Mar 2024' },
  { name: 'Sunita Mehta', email: 'chef@bitezy.com', role: 'Home Chef', orders: 1850, joined: 'Jun 2024' },
  { name: 'Bitezy Admin', email: 'admin@bitezy.com', role: 'Admin', orders: 0, joined: 'Jan 2024' },
];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-md">
        <p className="mb-1 text-xs font-semibold text-[#111827]">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="text-xs font-medium" style={{ color: entry.color }}>
            {entry.name === 'revenue'
              ? `Revenue: ₹${(entry.value ?? 0).toLocaleString()}`
              : `Orders: ${entry.value ?? 0}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const PAGE_SIZE = 10;

export default function AdminPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [vendorsList, setVendorsList] = useState<Vendor[]>(VENDORS);
  const [foodSearch, setFoodSearch] = useState('');
  const [foodPage, setFoodPage] = useState(1);
  const [addVendorOpen, setAddVendorOpen] = useState(false);
  const nextVendorIdRef = useRef(1);
  const [newVendor, setNewVendor] = useState({
    name: '',
    type: 'restaurant' as 'restaurant' | 'chef',
    city: 'Pune',
    address: '',
  });

  const analytics = getAdminAnalytics();

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (user.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [user, router]);

  if (!user) return null;

  const filteredFoods = FOOD_ITEMS.filter(
    f =>
      !foodSearch.trim() ||
      f.name.toLowerCase().includes(foodSearch.toLowerCase()) ||
      f.vendorName.toLowerCase().includes(foodSearch.toLowerCase()) ||
      f.cuisine.toLowerCase().includes(foodSearch.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / PAGE_SIZE));
  const safePage = Math.min(foodPage, totalPages);
  const paginatedFoods = filteredFoods.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.name.trim()) return;
    const created: Vendor = {
      id: `v-custom-${nextVendorIdRef.current++}`,
      name: newVendor.name.trim(),
      type: newVendor.type,
      ownerId: newVendor.type === 'chef' ? 'chef-1' : 'restaurant-1',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
      coverImage: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&h=400&fit=crop',
      rating: 4.8,
      ratingCount: 1,
      address: newVendor.address.trim() || 'Koregaon Park',
      city: newVendor.city.trim() || 'Pune',
      cuisine: ['North Indian'],
      minOrder: 150,
      deliveryTime: '30-40 min',
      isOpen: true,
      description: 'Newly onboarded partner kitchen on Bitezy.',
      totalOrders: 0,
      revenue: 0,
    };
    setVendorsList(prev => [created, ...prev]);
    setAddVendorOpen(false);
    setNewVendor({ name: '', type: 'restaurant', city: 'Pune', address: '' });
    toast.success(`Onboarded vendor "${created.name}"`);
  };

  const pageTitleMap: Record<Tab, string> = {
    Overview: 'Platform Overview',
    Analytics: 'Platform Analytics',
    Vendors: 'Vendor Management',
    'Food Items': 'All Food Items',
    Users: 'User Management',
  };

  return (
    <DashboardShell
      panelLabel="Admin Panel"
      roleTitle="Super Admin"
      userName={user.name}
      pageTitle={pageTitleMap[activeTab]}
      pageSubtitle="Bitezy Platform Administration"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={logout}
    >
      {/* ── OVERVIEW ── */}
      {activeTab === 'Overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              label="Total Orders"
              value={analytics.totalOrders.toLocaleString()}
              icon={Package}
              accentClassName="bg-orange-50 text-orange-600 border-orange-100"
            />
            <KpiCard
              label="Platform Revenue"
              value={`₹${(analytics.totalRevenue / 10000000).toFixed(1)}Cr`}
              icon={IndianRupee}
              accentClassName="bg-emerald-50 text-emerald-600 border-emerald-100"
            />
            <KpiCard
              label="Active Vendors"
              value={vendorsList.length}
              icon={Store}
              accentClassName="bg-blue-50 text-blue-600 border-blue-100"
            />
            <KpiCard
              label="Total Customers"
              value={`${(analytics.totalCustomers / 1000).toFixed(1)}K`}
              icon={Users}
              accentClassName="bg-violet-50 text-violet-600 border-violet-100"
            />
            <KpiCard
              label="Today Orders"
              value={analytics.todayOrders}
              icon={Flame}
              accentClassName="bg-amber-50 text-amber-600 border-amber-100"
            />
            <KpiCard
              label="Today Revenue"
              value={`₹${(analytics.todayRevenue / 1000).toFixed(0)}K`}
              icon={TrendingUp}
              accentClassName="bg-rose-50 text-rose-600 border-rose-100"
            />
          </div>

          <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-[#111827]">
                Top Performing Vendors
              </CardTitle>
              <CardDescription className="text-xs text-[#64748B]">
                Ranked by cumulative gross revenue across restaurants and home chefs
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] pt-2">
              {vendorsList.slice(0, 5).map((vendor, i) => (
                <div key={vendor.id} className="flex items-center gap-4 py-3.5 first:pt-1 last:pb-1">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-bold text-[#111827]">
                    {i + 1}
                  </div>
                  <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="h-11 w-11 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#111827]">{vendor.name}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        {vendor.type === 'chef' ? (
                          <ChefHat className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Store className="h-3.5 w-3.5 text-blue-600" />
                        )}
                        {vendor.type === 'chef' ? 'Home Chef' : 'Restaurant'}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-[#111827]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {vendor.rating}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-600">
                      ₹{(vendor.revenue / 100000).toFixed(1)}L
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {vendor.totalOrders.toLocaleString()} orders
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── ANALYTICS ── */}
      {activeTab === 'Analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <KpiCard
              label="Total Orders"
              value={analytics.totalOrders.toLocaleString()}
              icon={Package}
              accentClassName="bg-orange-50 text-orange-600 border-orange-100"
            />
            <KpiCard
              label="Platform Revenue"
              value={`₹${(analytics.totalRevenue / 10000000).toFixed(1)}Cr`}
              icon={IndianRupee}
              accentClassName="bg-emerald-50 text-emerald-600 border-emerald-100"
            />
            <KpiCard
              label="Today Orders"
              value={analytics.todayOrders}
              icon={Flame}
              accentClassName="bg-blue-50 text-blue-600 border-blue-100"
            />
            <KpiCard
              label="Today Revenue"
              value={`₹${(analytics.todayRevenue / 1000).toFixed(0)}K`}
              icon={TrendingUp}
              accentClassName="bg-violet-50 text-violet-600 border-violet-100"
            />
            <KpiCard
              label="Customer Rating"
              value={`${analytics.customerSatisfaction} / 5`}
              icon={Star}
              accentClassName="bg-amber-50 text-amber-600 border-amber-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-[#111827]">
                  Weekly Platform Orders
                </CardTitle>
                <CardDescription className="text-xs text-[#64748B]">
                  Order volume trend across all kitchens
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.weeklyData}>
                      <defs>
                        <linearGradient id="adminOrderGradLight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#7C3AED"
                        strokeWidth={2}
                        fill="url(#adminOrderGradLight)"
                        dot={{ fill: '#7C3AED', r: 3.5 }}
                        activeDot={{ r: 5, fill: '#7C3AED', stroke: '#fff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-[#111827]">
                  Weekly Revenue
                </CardTitle>
                <CardDescription className="text-xs text-[#64748B]">
                  Platform-wide gross revenue (in ₹)
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis
                        tick={{ fill: '#64748B', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ── VENDORS ── */}
      {activeTab === 'Vendors' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">All Vendors ({vendorsList.length})</h2>
              <p className="text-sm text-[#64748B]">Restaurants and verified home chefs on Bitezy</p>
            </div>
            <Button
              onClick={() => setAddVendorOpen(true)}
              className="h-9 gap-1.5 bg-[#111827] text-white hover:bg-[#1f2937]"
            >
              <Plus className="h-4 w-4" />
              Add Vendor
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vendorsList.map(vendor => (
              <Card
                key={vendor.id}
                className="overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs transition-shadow hover:shadow-md"
              >
                <img
                  src={vendor.coverImage}
                  alt={vendor.name}
                  className="h-32 w-full object-cover"
                />
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      className="h-10 w-10 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-[#111827]">{vendor.name}</h3>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            'gap-1 text-[10px]',
                            vendor.type === 'chef'
                              ? 'border-violet-200 bg-violet-50 text-violet-700'
                              : 'border-blue-200 bg-blue-50 text-blue-700'
                          )}
                        >
                          {vendor.type === 'chef' ? 'Chef' : 'Restaurant'}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[10px]',
                            vendor.isOpen
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-red-200 bg-red-50 text-red-700'
                          )}
                        >
                          {vendor.isOpen ? 'Open' : 'Closed'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-600">
                        ₹{(vendor.revenue / 100000).toFixed(1)}L
                      </div>
                      <div className="text-[11px] text-[#64748B]">revenue</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-[#E5E7EB] pt-3 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {vendor.rating}
                    </span>
                    <span>•</span>
                    <span>{vendor.totalOrders.toLocaleString()} orders</span>
                    <span>•</span>
                    <span>{vendor.city}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog open={addVendorOpen} onOpenChange={setAddVendorOpen}>
            <DialogContent className="border border-[#E5E7EB] bg-white text-[#111827] sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Vendor</DialogTitle>
                <DialogDescription className="text-xs text-[#64748B]">
                  Onboard a new restaurant or home chef partner.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddVendor} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#111827]">
                    Vendor Name <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    required
                    placeholder="e.g. Royal Kitchen"
                    value={newVendor.name}
                    onChange={e => setNewVendor(p => ({ ...p, name: e.target.value }))}
                    className="h-10 border-[#E5E7EB] bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#111827]">Type</Label>
                    <Select
                      value={newVendor.type}
                      onValueChange={v => setNewVendor(p => ({ ...p, type: v as 'restaurant' | 'chef' }))}
                    >
                      <SelectTrigger className="h-10 w-full border-[#E5E7EB] bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-[#E5E7EB] bg-white">
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="chef">Home Chef</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#111827]">City</Label>
                    <Input
                      value={newVendor.city}
                      onChange={e => setNewVendor(p => ({ ...p, city: e.target.value }))}
                      className="h-10 border-[#E5E7EB] bg-white"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#111827]">Address</Label>
                  <Input
                    placeholder="Street & locality"
                    value={newVendor.address}
                    onChange={e => setNewVendor(p => ({ ...p, address: e.target.value }))}
                    className="h-10 border-[#E5E7EB] bg-white"
                  />
                </div>
                <DialogFooter className="border-t border-[#E5E7EB] bg-[#F8FAFC]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddVendorOpen(false)}
                    className="border-[#E5E7EB]"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#111827] text-white hover:bg-[#1f2937]">
                    Save Vendor
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* ── FOOD ITEMS ── */}
      {activeTab === 'Food Items' && (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">
                All Food Items ({filteredFoods.length})
              </h2>
              <p className="text-sm text-[#64748B]">Complete dish catalog across all vendors</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <Input
                placeholder="Search dish, vendor, or cuisine..."
                value={foodSearch}
                onChange={e => {
                  setFoodSearch(e.target.value);
                  setFoodPage(1);
                }}
                className="h-9 border-[#E5E7EB] bg-white pl-9 text-sm"
              />
            </div>
          </div>

          <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-[#F8FAFC]">
                  <TableRow className="border-[#E5E7EB] hover:bg-[#F8FAFC]">
                    <TableHead className="pl-6 text-xs font-semibold text-[#64748B]">Dish</TableHead>
                    <TableHead className="text-xs font-semibold text-[#64748B]">Vendor</TableHead>
                    <TableHead className="text-xs font-semibold text-[#64748B]">Cuisine</TableHead>
                    <TableHead className="text-xs font-semibold text-[#64748B]">Diet</TableHead>
                    <TableHead className="text-xs font-semibold text-[#64748B]">Rating</TableHead>
                    <TableHead className="text-xs font-semibold text-[#64748B]">Price</TableHead>
                    <TableHead className="pr-6 text-right text-xs font-semibold text-[#64748B]">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedFoods.map(food => (
                    <TableRow key={food.id} className="border-[#E5E7EB]">
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={food.image}
                            alt={food.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                            onError={e => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=200&h=200&fit=crop';
                            }}
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#111827]">{food.name}</div>
                            <div className="text-xs text-[#64748B]">{food.category}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-[#111827]">{food.vendorName}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B]"
                        >
                          {food.cuisine}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DietIndicator isVeg={food.isVeg} size="sm" />
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#111827]">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {food.rating}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold text-[#111827]">₹{food.price}</TableCell>
                      <TableCell className="pr-6 text-right">
                        <Badge
                          className={cn(
                            'border text-xs',
                            food.isAvailable
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
                              : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-50'
                          )}
                        >
                          {food.isAvailable ? 'Active' : 'Off'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>
                Page <strong className="text-[#111827]">{safePage}</strong> of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setFoodPage(p => Math.max(1, p - 1))}
                  className="h-8 gap-1 border-[#E5E7EB]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setFoodPage(p => Math.min(totalPages, p + 1))}
                  className="h-8 gap-1 border-[#E5E7EB]"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── USERS ── */}
      {activeTab === 'Users' && (
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#111827]">Registered Users</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Accounts across customer, vendor, and administrative roles
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow className="border-[#E5E7EB] hover:bg-[#F8FAFC]">
                  <TableHead className="pl-6 text-xs font-semibold text-[#64748B]">User</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Email</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Orders</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Joined</TableHead>
                  <TableHead className="pr-6 text-right text-xs font-semibold text-[#64748B]">Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {REGISTERED_USERS.map(u => (
                  <TableRow key={u.email} className="border-[#E5E7EB]">
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-[#E5E7EB]">
                          <AvatarFallback className="bg-[#F8FAFC] text-xs font-semibold text-[#111827]">
                            {u.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-[#111827]">{u.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[#64748B]">{u.email}</TableCell>
                    <TableCell className="font-medium text-[#111827]">
                      {u.orders.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-[#64748B]">{u.joined}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <Badge
                        className={cn(
                          'border text-xs font-medium',
                          u.role === 'Customer'
                            ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-50'
                            : u.role === 'Restaurant Owner'
                            ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50'
                            : u.role === 'Home Chef'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
                            : 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-50'
                        )}
                      >
                        {u.role}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
