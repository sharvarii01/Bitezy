'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  UtensilsCrossed,
  Package,
  Store,
  IndianRupee,
  Star,
  Plus,
  Pencil,
  Search,
  Activity,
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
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

type Tab = 'Overview' | 'Analytics' | 'Menu' | 'Orders';

const NAV_ITEMS: DashboardNavItem<Tab>[] = [
  { id: 'Overview', label: 'Overview', icon: LayoutDashboard, domId: 'sidebar-overview' },
  { id: 'Analytics', label: 'Analytics', icon: TrendingUp, domId: 'sidebar-analytics' },
  { id: 'Menu', label: 'Menu', icon: UtensilsCrossed, domId: 'sidebar-menu' },
  { id: 'Orders', label: 'Orders', icon: Package, domId: 'sidebar-orders' },
];

const RESTAURANT_ORDERS = [
  { id: 'ORD-2401', customer: 'Rahul S.', items: 3, total: 920, status: 'Delivered', time: '2h ago' },
  { id: 'ORD-2402', customer: 'Priya M.', items: 2, total: 560, status: 'Preparing', time: '15 min ago' },
  { id: 'ORD-2403', customer: 'Amit K.', items: 4, total: 1240, status: 'Out for Delivery', time: '25 min ago' },
  { id: 'ORD-2404', customer: 'Sneha P.', items: 1, total: 280, status: 'Pending', time: '5 min ago' },
];

export default function RestaurantPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [foodsList, setFoodsList] = useState<FoodItem[]>(FOOD_ITEMS);
  const [menuSearch, setMenuSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const nextIdRef = useRef(1);

  const initialVendor = VENDORS.find(v => v.ownerId === user?.id) || VENDORS[0];
  const [vendorProfile, setVendorProfile] = useState({
    name: initialVendor.name,
    description: initialVendor.description,
    isOpen: initialVendor.isOpen,
  });
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (user.role !== 'restaurant') {
      router.push('/');
      return;
    }
  }, [user, router]);

  if (!user) return null;

  const vendor = VENDORS.find(v => v.ownerId === user.id) || VENDORS[0];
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

  const handleSaveItem = (values: MenuItemFormValues) => {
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
        description: values.description.trim() || 'Signature culinary preparation.',
        price: Number(values.price) || 200,
        image:
          values.image.trim() ||
          'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop',
        category: values.category,
        cuisine: values.cuisine,
        vendorId: vendor.id,
        vendorName: vendorProfile.name,
        vendorType: 'restaurant',
        rating: 4.8,
        ratingCount: 1,
        isVeg: values.isVeg,
        isSpicy: false,
        prepTime: Number(values.prepTime) || 20,
        tags: ['restaurant special', 'fresh'],
        isAvailable: true,
      };
      setFoodsList(prev => [createdItem, ...prev]);
      toast.success(`Added "${createdItem.name}" to menu`);
    }
  };

  const pageTitleMap: Record<Tab, string> = {
    Overview: 'Restaurant Overview',
    Analytics: 'Sales Analytics',
    Menu: 'Menu Management',
    Orders: 'Orders',
  };

  return (
    <DashboardShell
      panelLabel="Restaurant Panel"
      roleTitle="Restaurant Owner"
      userName={user.name}
      pageTitle={pageTitleMap[activeTab]}
      pageSubtitle={`${vendorProfile.name} • ${vendor.address}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={logout}
    >
      {/* ── OVERVIEW ── */}
      {activeTab === 'Overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Orders"
              value={analytics.totalOrders.toLocaleString()}
              icon={Package}
              trend="+12%"
              subtitle="vs last month"
              accentClassName="bg-orange-50 text-orange-600 border-orange-100"
            />
            <KpiCard
              label="Total Revenue"
              value={`₹${(analytics.totalRevenue / 100000).toFixed(1)}L`}
              icon={IndianRupee}
              trend="+8%"
              subtitle="vs last month"
              accentClassName="bg-emerald-50 text-emerald-600 border-emerald-100"
            />
            <KpiCard
              label="Today Orders"
              value={analytics.todayOrders}
              icon={Activity}
              trend="+5"
              subtitle="live today"
              accentClassName="bg-blue-50 text-blue-600 border-blue-100"
            />
            <KpiCard
              label="Customer Rating"
              value={`${analytics.customerSatisfaction} / 5`}
              icon={Star}
              subtitle="Excellent standing"
              accentClassName="bg-amber-50 text-amber-600 border-amber-100"
            />
          </div>

          {/* Restaurant Profile Card */}
          <Card className="overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs">
            <img
              src={vendor.coverImage}
              alt={vendorProfile.name}
              className="h-44 w-full object-cover"
            />
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={vendor.image}
                  alt={vendorProfile.name}
                  className="h-16 w-16 shrink-0 rounded-xl border border-[#E5E7EB] object-cover"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h2 className="text-xl font-bold text-[#111827]">{vendorProfile.name}</h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      className={cn(
                        'border text-xs',
                        vendorProfile.isOpen
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
                          : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-50'
                      )}
                    >
                      {vendorProfile.isOpen ? 'Open' : 'Closed'}
                    </Badge>
                    <Badge className="gap-1 border border-blue-200 bg-blue-50 text-xs text-blue-700 hover:bg-blue-50">
                      <Store className="h-3 w-3" />
                      Restaurant
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {vendor.rating}
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setProfileDialogOpen(true)}
                  className="gap-1.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Profile
                </Button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
                {vendorProfile.description}
              </p>
            </CardContent>
          </Card>

          {/* Today's Performance */}
          <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-[#111827]">
                Today&apos;s Performance
              </CardTitle>
              <CardDescription className="text-xs text-[#64748B]">
                Real-time daily summary for {vendorProfile.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              {[
                { label: 'Orders Today', value: analytics.todayOrders, icon: Package },
                {
                  label: 'Revenue Today',
                  value: `₹${analytics.todayRevenue.toLocaleString()}`,
                  icon: IndianRupee,
                },
                {
                  label: 'Avg Order Value',
                  value: `₹${Math.round(analytics.todayRevenue / analytics.todayOrders)}`,
                  icon: TrendingUp,
                },
              ].map(metric => {
                const MIcon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-center"
                  >
                    <MIcon className="mx-auto mb-2 h-5 w-5 text-[#EA580C]" />
                    <div className="text-xl font-bold text-[#111827]">{metric.value}</div>
                    <div className="mt-0.5 text-xs text-[#64748B]">{metric.label}</div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Edit Profile Dialog */}
          <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
            <DialogContent className="border border-[#E5E7EB] bg-white text-[#111827] sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Restaurant Profile</DialogTitle>
                <DialogDescription className="text-xs text-[#64748B]">
                  Update your storefront name, description, and operating status.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#111827]">Restaurant Name</Label>
                  <Input
                    value={vendorProfile.name}
                    onChange={e => setVendorProfile(p => ({ ...p, name: e.target.value }))}
                    className="h-10 border-[#E5E7EB] bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#111827]">Description</Label>
                  <Textarea
                    rows={3}
                    value={vendorProfile.description}
                    onChange={e => setVendorProfile(p => ({ ...p, description: e.target.value }))}
                    className="border-[#E5E7EB] bg-white resize-none"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5">
                  <div>
                    <Label className="text-sm font-medium text-[#111827]">Accepting Orders</Label>
                    <p className="text-xs text-[#64748B]">Toggle storefront open/closed status</p>
                  </div>
                  <Switch
                    checked={vendorProfile.isOpen}
                    onCheckedChange={checked => setVendorProfile(p => ({ ...p, isOpen: checked }))}
                  />
                </div>
              </div>
              <DialogFooter className="border-t border-[#E5E7EB] bg-[#F8FAFC]">
                <Button
                  variant="outline"
                  onClick={() => setProfileDialogOpen(false)}
                  className="border-[#E5E7EB]"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setProfileDialogOpen(false);
                    toast.success('Restaurant profile updated');
                  }}
                  className="bg-[#111827] text-white hover:bg-[#1f2937]"
                >
                  Save Profile
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* ── ANALYTICS ── */}
      {activeTab === 'Analytics' && <AnalyticsChart analytics={analytics} role="restaurant" />}

      {/* ── MENU ── */}
      {activeTab === 'Menu' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">Your Menu Items</h2>
              <p className="text-sm text-[#64748B]">{myFoods.length} items listed</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <Input
                  placeholder="Filter menu items..."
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
                Add Item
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
                        'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop';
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
                            `${food.name} turned ${food.isAvailable ? 'Off' : 'On'}`
                          );
                        }}
                        className={cn(
                          'h-8 px-2.5 text-xs font-medium',
                          food.isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                        )}
                      >
                        {food.isAvailable ? 'On' : 'Off'}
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
            defaultCuisine="North Indian"
            defaultImage="https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop"
            titleAdd="Add Menu Item"
            titleEdit="Edit Menu Item"
            onSubmit={handleSaveItem}
          />
        </div>
      )}

      {/* ── ORDERS ── */}
      {activeTab === 'Orders' && (
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#111827]">Recent Orders</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Incoming and completed orders for {vendorProfile.name}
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
                {RESTAURANT_ORDERS.map(order => (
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
                              : order.status === 'Out for Delivery'
                                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50'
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
