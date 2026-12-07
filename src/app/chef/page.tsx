'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  Utensils,
  Package,
  ChefHat,
  IndianRupee,
  Flame,
  Star,
  Plus,
  Pencil,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { FOOD_ITEMS, VENDORS, getVendorAnalytics } from '@/lib/data';
import { FoodItem } from '@/types';
import AnalyticsChart from '@/components/AnalyticsChart';
import { DashboardShell, DashboardNavItem } from '@/components/DashboardShell';
import { KpiCard } from '@/components/KpiCard';
import { DietIndicator } from '@/components/DietIndicator';
import { MenuItemDialog, MenuItemFormValues } from '@/components/MenuItemDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type Tab = 'Overview' | 'Analytics' | 'My Menu' | 'Orders';

const NAV_ITEMS: DashboardNavItem<Tab>[] = [
  { id: 'Overview', label: 'Overview', icon: LayoutDashboard, domId: 'chef-sidebar-overview' },
  { id: 'Analytics', label: 'Analytics', icon: TrendingUp, domId: 'chef-sidebar-analytics' },
  { id: 'My Menu', label: 'My Menu', icon: Utensils, domId: 'chef-sidebar-my-menu' },
  { id: 'Orders', label: 'Orders', icon: Package, domId: 'chef-sidebar-orders' },
];

const CHEF_ORDERS = [
  { id: 'CHF-1201', customer: 'Anita R.', items: 2, total: 330, status: 'Delivered', time: '1h ago' },
  { id: 'CHF-1202', customer: 'Vivek S.', items: 1, total: 180, status: 'Preparing', time: '20 min ago' },
  { id: 'CHF-1203', customer: 'Meera K.', items: 3, total: 430, status: 'Pending', time: '8 min ago' },
];

export default function ChefPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [foodsList, setFoodsList] = useState<FoodItem[]>(FOOD_ITEMS);
  const [menuSearch, setMenuSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (user.role !== 'chef') {
      router.push('/');
      return;
    }
  }, [user, router]);

  if (!user) return null;

  const vendor =
    VENDORS.find(v => v.ownerId === user.id && v.type === 'chef') ||
    VENDORS.find(v => v.type === 'chef')!;
  const myFoods = foodsList.filter(f => f.vendorId === vendor.id);
  const filteredMyFoods = myFoods.filter(
    f =>
      !menuSearch.trim() ||
      f.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(menuSearch.toLowerCase())
  );
  const analytics = getVendorAnalytics(vendor.id);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (food: FoodItem) => {
    setEditingItem(food);
    setDialogOpen(true);
  };

  const handleSaveDish = (values: MenuItemFormValues) => {
    if (editingItem) {
      setFoodsList(prev =>
        prev.map(f =>
          f.id === editingItem.id
            ? {
                ...f,
                name: values.name.trim(),
                price: Number(values.price) || f.price,
                category: values.category,
                cuisine: values.cuisine,
                image: values.image.trim() || f.image,
                description: values.description.trim() || f.description,
                isVeg: values.isVeg,
                prepTime: Number(values.prepTime) || f.prepTime,
              }
            : f
        )
      );
      toast.success(`Updated "${values.name.trim()}"`);
    } else {
      const createdItem: FoodItem = {
        id: `f-custom-${nextIdRef.current++}`,
        name: values.name.trim(),
        description: values.description.trim() || 'Delicious freshly prepared home dish.',
        price: Number(values.price) || 100,
        image:
          values.image.trim() ||
          'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop',
        category: values.category,
        cuisine: values.cuisine,
        vendorId: vendor.id,
        vendorName: vendor.name,
        vendorType: 'chef',
        rating: 4.8,
        ratingCount: 1,
        isVeg: values.isVeg,
        isSpicy: false,
        prepTime: Number(values.prepTime) || 25,
        tags: ['homemade', 'fresh', 'new'],
        isAvailable: true,
      };
      setFoodsList(prev => [createdItem, ...prev]);
      toast.success(`Added "${createdItem.name}" to your menu`);
    }
  };

  const pageTitleMap: Record<Tab, string> = {
    Overview: 'Chef Overview',
    Analytics: 'Earnings Analytics',
    'My Menu': 'My Menu',
    Orders: 'My Orders',
  };

  const earningsWidget = (
    <Card className="border border-[#E5E7EB] bg-[#F8FAFC] shadow-none">
      <CardContent className="p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Total Earnings
        </p>
        <p className="mt-1 text-2xl font-bold text-[#111827]">
          ₹{(vendor.revenue / 1000).toFixed(0)}K
        </p>
        <p className="mt-0.5 text-xs text-emerald-700 font-medium">
          From {vendor.totalOrders.toLocaleString()} orders
        </p>
      </CardContent>
    </Card>
  );

  return (
    <DashboardShell
      panelLabel="Chef Dashboard"
      roleTitle="Home Chef"
      userName={user.name}
      pageTitle={pageTitleMap[activeTab]}
      pageSubtitle={`${vendor.name} • ${vendor.address}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={logout}
      sidebarWidget={earningsWidget}
    >
      {/* ── OVERVIEW ── */}
      {activeTab === 'Overview' && (
        <div className="space-y-6">
          <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
            <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                <ChefHat className="h-7 w-7" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-[#111827]">
                    Welcome back, {user.name.split(' ')[0]}
                  </h2>
                  <Badge className="gap-1 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Chef
                  </Badge>
                </div>
                <p className="text-sm text-[#64748B]">
                  Your kitchen continues to deliver authentic homemade meals with high customer satisfaction.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Badge variant="outline" className="gap-1 border-[#E5E7EB] bg-[#F8FAFC] text-[#111827]">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {vendor.rating} Rating
                  </Badge>
                  <Badge variant="outline" className="border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                    {vendor.ratingCount} Reviews
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Orders"
              value={vendor.totalOrders.toLocaleString()}
              icon={Package}
              accentClassName="bg-orange-50 text-orange-600 border-orange-100"
            />
            <KpiCard
              label="Total Earnings"
              value={`₹${(vendor.revenue / 1000).toFixed(0)}K`}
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
              label="Today Earnings"
              value={`₹${analytics.todayRevenue.toLocaleString()}`}
              icon={TrendingUp}
              accentClassName="bg-violet-50 text-violet-600 border-violet-100"
            />
          </div>

          <Card className="overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs">
            <img
              src={vendor.coverImage}
              alt={vendor.name}
              className="h-44 w-full object-cover"
            />
            <CardContent className="space-y-3 p-6">
              <h3 className="text-lg font-bold text-[#111827]">{vendor.name}</h3>
              <p className="text-sm leading-relaxed text-[#64748B]">{vendor.description}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {vendor.cuisine.map(c => (
                  <Badge
                    key={c}
                    variant="secondary"
                    className="border border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#111827]"
                  >
                    {c}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── ANALYTICS ── */}
      {activeTab === 'Analytics' && <AnalyticsChart analytics={analytics} role="chef" />}

      {/* ── MY MENU ── */}
      {activeTab === 'My Menu' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">Your Menu</h2>
              <p className="text-sm text-[#64748B]">{myFoods.length} items listed</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <Input
                  placeholder="Filter dishes..."
                  value={menuSearch}
                  onChange={e => setMenuSearch(e.target.value)}
                  className="h-9 border-[#E5E7EB] bg-white pl-9 text-sm"
                />
              </div>
              <Button
                onClick={handleOpenAdd}
                className="h-9 gap-1.5 bg-[#111827] text-white hover:bg-[#1f2937]"
              >
                <Plus className="h-4 w-4" />
                Add New Dish
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMyFoods.map(food => (
              <Card
                key={food.id}
                className="flex flex-col overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs transition-shadow hover:shadow-md"
              >
                <div className="relative h-40 w-full bg-slate-100">
                  <img
                    src={food.image}
                    alt={food.name}
                    className="h-full w-full object-cover"
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop';
                    }}
                  />
                  <div className="absolute top-3 right-3">
                    <DietIndicator isVeg={food.isVeg} />
                  </div>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="line-clamp-1 text-sm font-semibold text-[#111827]">
                      {food.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {food.category} • {food.cuisine}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                    <span className="text-base font-bold text-[#111827]">₹{food.price}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(food)}
                        className="h-8 gap-1 border-[#E5E7EB] px-2.5 text-xs text-[#111827] hover:bg-[#F8FAFC]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFoodsList(prev =>
                            prev.map(f =>
                              f.id === food.id ? { ...f, isAvailable: !f.isAvailable } : f
                            )
                          );
                          toast.info(
                            `${food.name} marked as ${food.isAvailable ? 'Off' : 'Available'}`
                          );
                        }}
                        className={cn(
                          'h-8 px-2.5 text-xs font-medium',
                          food.isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                        )}
                      >
                        {food.isAvailable ? 'Available' : 'Off'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <MenuItemDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            editingItem={editingItem}
            defaultCuisine="Maharashtrian"
            defaultImage="https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop"
            titleAdd="Add New Dish"
            titleEdit="Edit Dish"
            onSubmit={handleSaveDish}
          />
        </div>
      )}

      {/* ── ORDERS ── */}
      {activeTab === 'Orders' && (
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#111827]">Recent Orders</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Latest customer orders assigned to your home kitchen
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-[#F8FAFC]">
                <TableRow className="border-[#E5E7EB] hover:bg-[#F8FAFC]">
                  <TableHead className="pl-6 text-xs font-semibold text-[#64748B]">Order ID</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Customer</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Items</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Time</TableHead>
                  <TableHead className="text-xs font-semibold text-[#64748B]">Status</TableHead>
                  <TableHead className="pr-6 text-right text-xs font-semibold text-[#64748B]">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CHEF_ORDERS.map(order => (
                  <TableRow key={order.id} className="border-[#E5E7EB]">
                    <TableCell className="pl-6 font-semibold text-[#111827]">{order.id}</TableCell>
                    <TableCell className="text-[#111827]">{order.customer}</TableCell>
                    <TableCell className="text-[#64748B]">{order.items} items</TableCell>
                    <TableCell className="text-[#64748B]">{order.time}</TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          'border text-xs font-medium',
                          order.status === 'Delivered'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
                            : order.status === 'Preparing'
                            ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-50'
                            : 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-50'
                        )}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right font-semibold text-[#111827]">
                      ₹{order.total}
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
