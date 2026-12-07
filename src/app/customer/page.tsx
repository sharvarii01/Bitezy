'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  UtensilsCrossed,
  MapPin,
  Search,
  ShoppingBag,
  LogOut,
  Tag,
  Store,
  ChefHat,
  Star,
  Clock,
  Package,
  Leaf,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { FOOD_ITEMS, CUISINES, CATEGORIES, VENDORS } from '@/lib/data';
import CartSidebar from '@/components/CartSidebar';
import FoodCard from '@/components/FoodCard';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export default function CustomerPage() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [activeTab, setActiveTab] = useState<'all' | 'restaurants' | 'homechefs'>('all');

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (user.role !== 'customer') {
      router.push('/');
      return;
    }
  }, [user, router]);

  if (!user) return null;

  const filteredItems = FOOD_ITEMS.filter(item => {
    if (vegOnly && !item.isVeg) return false;
    if (selectedCuisine !== 'All' && item.cuisine !== selectedCuisine) return false;
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (
      searchQuery &&
      !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    if (activeTab === 'restaurants' && item.vendorType !== 'restaurant') return false;
    if (activeTab === 'homechefs' && item.vendorType !== 'chef') return false;
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      default:
        return b.ratingCount - a.ratingCount;
    }
  });

  const featuredItems = FOOD_ITEMS.filter(f => f.discount).slice(0, 4);
  const hasActiveFilters =
    vegOnly || selectedCuisine !== 'All' || selectedCategory !== 'All' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setVegOnly(false);
    setSelectedCuisine('All');
    setSelectedCategory('All');
    setSearchQuery('');
    setActiveTab('all');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827]">
      {/* Sticky White Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EA580C] text-white shadow-xs">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#111827]">Bitezy</span>
          </div>

          {/* Location */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#64748B] md:flex">
            <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
            <span className="text-[#111827]">Koregaon Park, Pune</span>
          </div>

          {/* Search (desktop/tablet) */}
          <div className="relative hidden flex-1 max-w-md sm:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              id="search-food"
              type="text"
              placeholder="Search dishes, cuisines, or kitchens..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-9 border-[#E5E7EB] bg-[#F8FAFC] pl-9 text-sm text-[#111827] placeholder:text-[#64748B] focus-visible:bg-white"
            />
          </div>

          {/* Right Controls */}
          <div className="ml-auto flex shrink-0 items-center gap-2.5">
            <Button
              id="cart-button"
              onClick={() => setIsCartOpen(true)}
              className="h-9 gap-2 bg-[#EA580C] px-3.5 text-xs font-semibold text-white hover:bg-[#c2410c] sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart</span>
              {itemCount > 0 && (
                <Badge className="ml-0.5 h-5 min-w-5 justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-[#EA580C] hover:bg-white">
                  {itemCount}
                </Badge>
              )}
            </Button>

            <div className="hidden items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 md:flex">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-[#111827] text-[11px] font-semibold text-white">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-[#111827]">{user.name.split(' ')[0]}</span>
            </div>

            <Button
              id="logout-btn"
              variant="outline"
              size="sm"
              onClick={logout}
              className="h-9 gap-1.5 border-[#E5E7EB] text-xs text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-[#E5E7EB] px-4 py-2.5 sm:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              type="text"
              placeholder="Search dishes, cuisines, or kitchens..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-9 border-[#E5E7EB] bg-[#F8FAFC] pl-9 text-sm"
            />
          </div>
        </div>
      </header>

      {/* Clean White Hero Section */}
      <PageTransition>
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2.5">
              <Badge
                variant="outline"
                className="border-orange-200 bg-orange-50 text-xs font-medium text-orange-700"
              >
                Fresh &amp; Homemade • Delivering across Pune
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
                What are you <span className="text-[#EA580C]">craving</span> today?
              </h1>
              <p className="text-sm leading-relaxed text-[#64748B] sm:text-base">
                Explore curated menus from top-rated local restaurants and verified home chefs.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#64748B]">
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2">
                <span className="block text-base font-bold text-[#111827]">{VENDORS.length}</span>
                <span>Verified Kitchens</span>
              </div>
              <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2">
                <span className="block text-base font-bold text-[#111827]">{FOOD_ITEMS.length}</span>
                <span>Fresh Dishes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Featured Deals */}
        {featuredItems.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-[#EA580C]" />
                <h2 className="text-xl font-bold tracking-tight text-[#111827]">
                  Today&apos;s Featured Deals
                </h2>
              </div>
              <Badge className="border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-50">
                Up to 20% Off
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredItems.map(item => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          </section>
        )}

        {/* Menu Discovery & Filters */}
        <section className="space-y-5">
          {/* Source Tabs */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <Tabs
              value={activeTab}
              onValueChange={val => setActiveTab(val as 'all' | 'restaurants' | 'homechefs')}
            >
              <TabsList className="h-10 border border-[#E5E7EB] bg-white p-1">
                <TabsTrigger
                  id="tab-all"
                  value="all"
                  className="gap-1.5 px-3.5 text-xs font-semibold data-active:bg-[#111827] data-active:text-white sm:text-sm"
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  All Food
                </TabsTrigger>
                <TabsTrigger
                  id="tab-restaurants"
                  value="restaurants"
                  className="gap-1.5 px-3.5 text-xs font-semibold data-active:bg-[#111827] data-active:text-white sm:text-sm"
                >
                  <Store className="h-3.5 w-3.5" />
                  Restaurants
                </TabsTrigger>
                <TabsTrigger
                  id="tab-homechefs"
                  value="homechefs"
                  className="gap-1.5 px-3.5 text-xs font-semibold data-active:bg-[#111827] data-active:text-white sm:text-sm"
                >
                  <ChefHat className="h-3.5 w-3.5" />
                  Home Chefs
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="text-xs text-[#64748B] sm:text-sm">
              Showing <strong className="font-semibold text-[#111827]">{filteredItems.length}</strong>{' '}
              dishes
              {selectedCuisine !== 'All' && ` in ${selectedCuisine}`}
              {searchQuery && ` matching "${searchQuery}"`}
            </div>
          </div>

          {/* Cuisine Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CUISINES.map(cuisine => {
              const active = selectedCuisine === cuisine;
              return (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => setSelectedCuisine(cuisine)}
                  className={cn(
                    'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-[#111827] bg-[#111827] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#64748B] hover:border-slate-300 hover:text-[#111827]'
                  )}
                >
                  {cuisine}
                </button>
              );
            })}
          </div>

          {/* Filter & Sort Bar */}
          <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
            <CardContent className="flex flex-wrap items-center gap-4 p-4">
              {/* Veg Only Toggle */}
              <div className="flex items-center gap-2.5">
                <Switch
                  id="veg-only-switch"
                  checked={vegOnly}
                  onCheckedChange={setVegOnly}
                />
                <Label
                  htmlFor="veg-only-switch"
                  className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#111827]"
                >
                  <Leaf className={cn('h-4 w-4', vegOnly ? 'text-emerald-600' : 'text-[#64748B]')} />
                  Veg Only
                </Label>
              </div>

              <div className="hidden h-5 w-px bg-[#E5E7EB] sm:block" />

              {/* Category Select */}
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#64748B]" />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-9 w-[170px] border-[#E5E7EB] bg-white text-sm text-[#111827]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="border-[#E5E7EB] bg-white text-[#111827]">
                    {CATEGORIES.map(c => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="h-8 gap-1 text-xs text-[#64748B] hover:text-[#111827]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </Button>
              )}

              {/* Sort Controls */}
              <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                <span className="mr-1 text-xs font-medium text-[#64748B]">Sort by:</span>
                {([
                  { id: 'popular', label: 'Popular' },
                  { id: 'rating', label: 'Rating' },
                  { id: 'price_asc', label: 'Price: Low to High' },
                  { id: 'price_desc', label: 'Price: High to Low' },
                ] as const).map(s => (
                  <Button
                    key={s.id}
                    type="button"
                    size="sm"
                    variant={sortBy === s.id ? 'default' : 'outline'}
                    onClick={() => setSortBy(s.id)}
                    className={cn(
                      'h-8 rounded-lg text-xs',
                      sortBy === s.id
                        ? 'bg-[#111827] text-white hover:bg-[#1f2937]'
                        : 'border-[#E5E7EB] bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]'
                    )}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Food Grid */}
          {filteredItems.length === 0 ? (
            <Card className="border border-[#E5E7EB] bg-white py-16 text-center shadow-2xs">
              <CardContent className="flex flex-col items-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                  <UtensilsCrossed className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#111827]">No matching dishes found</h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  Try adjusting your cuisine, category, or search filters.
                </p>
                <Button
                  variant="outline"
                  onClick={resetFilters}
                  className="mt-4 border-[#E5E7EB]"
                >
                  Reset All Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredItems.map(item => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Vendors Section */}
        <section className="space-y-4 border-t border-[#E5E7EB] pt-8">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-[#111827]" />
            <h2 className="text-xl font-bold tracking-tight text-[#111827]">Popular Kitchens &amp; Restaurants</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VENDORS.filter(
              v =>
                activeTab === 'all' ||
                (activeTab === 'restaurants' && v.type === 'restaurant') ||
                (activeTab === 'homechefs' && v.type === 'chef')
            ).map(vendor => (
              <Card
                key={vendor.id}
                className="overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs transition-shadow hover:shadow-md"
              >
                <div className="relative h-36 w-full bg-slate-100">
                  <img
                    src={vendor.coverImage}
                    alt={vendor.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <Badge className="gap-1 border-0 bg-white/95 text-[11px] font-semibold text-[#111827] shadow-xs hover:bg-white">
                      {vendor.type === 'chef' ? (
                        <>
                          <ChefHat className="h-3 w-3 text-emerald-600" />
                          Home Chef
                        </>
                      ) : (
                        <>
                          <Store className="h-3 w-3 text-blue-600" />
                          Restaurant
                        </>
                      )}
                    </Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge
                      className={cn(
                        'border-0 text-[11px] font-semibold shadow-xs',
                        vendor.isOpen
                          ? 'bg-emerald-600 text-white hover:bg-emerald-600'
                          : 'bg-red-600 text-white hover:bg-red-600'
                      )}
                    >
                      {vendor.isOpen ? 'Open' : 'Closed'}
                    </Badge>
                  </div>
                </div>

                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#111827]">{vendor.name}</h3>
                    <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#111827]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{vendor.rating}</span>
                      <span className="font-normal text-[#64748B]">({vendor.ratingCount})</span>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {vendor.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {vendor.deliveryTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Package className="h-3.5 w-3.5" />
                      Min ₹{vendor.minOrder}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {vendor.city}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {vendor.cuisine.slice(0, 3).map(c => (
                      <Badge
                        key={c}
                        variant="secondary"
                        className="border border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B]"
                      >
                        {c}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
      </PageTransition>

      {isCartOpen && <CartSidebar onClose={() => setIsCartOpen(false)} />}
    </div>
  );
}
