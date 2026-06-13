'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import FoodCard from '@/components/FoodCard';
import VendorCard from '@/components/VendorCard';
import { useApp } from '@/context/AppContext';
import { Search, Flame, Sparkles, Compass, Utensils, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { t } = useApp();
  const [foods, setFoods] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [chefs, setChefs] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  
  // Scoped AI Recommendations & Trendings
  const [aiRecs, setAiRecs] = useState<any[]>([]);
  const [trendings, setTrendings] = useState<any[]>([]);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [filterVeg, setFilterVeg] = useState(false);
  const [filterHomemade, setFilterHomemade] = useState<boolean | null>(null);
  const [filterHealthy, setFilterHealthy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load Categories, Chefs, Restaurants
  useEffect(() => {
    // Categories
    const mockCats = [
      { id: 'cat-1', name: 'Homemade Thali', icon: '🍲' },
      { id: 'cat-2', name: 'Biryani & Rice', icon: '🍚' },
      { id: 'cat-3', name: 'Salads & Healthy', icon: '🥗' },
      { id: 'cat-4', name: 'Breads & Rotis', icon: '🫓' },
      { id: 'cat-5', name: 'Tiffin Meals', icon: '🍱' },
      { id: 'cat-6', name: 'South Indian', icon: '🥞' },
      { id: 'cat-7', name: 'Pan-Asian', icon: '🍜' },
      { id: 'cat-8', name: 'Italian & Pizza', icon: '🍕' },
      { id: 'cat-9', name: 'Desserts & Sweets', icon: '🍰' }
    ];
    setCategories(mockCats);

    // Fetch Chefs and Restaurants
    Promise.all([
      fetch('/api/chef').then((r) => r.json()),
      fetch('/api/restaurant').then((r) => r.json())
    ])
      .then(([chefData, restData]) => {
        setChefs(Array.isArray(chefData) ? chefData : []);
        setRestaurants(Array.isArray(restData) ? restData : []);
      })
      .catch((err) => console.error('Error loading vendors', err));

    // Fetch AI Recs & Trendings
    Promise.all([
      fetch('/api/food?recommended=true').then((r) => r.json()),
      fetch('/api/food?trending=true').then((r) => r.json())
    ])
      .then(([recs, trends]) => {
        setAiRecs(Array.isArray(recs) ? recs : []);
        setTrendings(Array.isArray(trends) ? trends : []);
      })
      .catch((err) => console.error('Error loading AI/Trend recommendations', err));
  }, []);

  // Fetch/Filter Food items dynamically based on parameters
  useEffect(() => {
    setLoading(true);
    let url = '/api/food?';
    if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}&`;
    if (activeCategory) url += `categoryId=${activeCategory}&`;
    if (filterVeg) url += `veg=true&`;
    if (filterHomemade !== null) url += `homemade=${filterHomemade}&`;
    if (filterHealthy) url += `healthy=true&`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setFoods(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading filtered foods', err);
        setLoading(false);
      });
  }, [searchTerm, activeCategory, filterVeg, filterHomemade, filterHealthy]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* 1. Hero Search Panel */}
      <header className="relative py-12 md:py-20 brand-gradient text-white overflow-hidden">
        {/* Abstract design blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight"
          >
            {t('heroTitle')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm md:text-lg opacity-90 max-w-2xl mx-auto font-medium"
          >
            {t('heroSub')}
          </motion.p>

          {/* Smart Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 max-w-xl mx-auto glass rounded-2xl p-1.5 shadow-2xl flex items-center gap-2 border border-white/20"
          >
            <div className="flex-1 flex items-center gap-2 px-3 text-slate-800 dark:text-white">
              <Search className="shrink-0 opacity-70" size={18} />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-0 outline-0 ring-0 text-sm font-semibold placeholder:text-slate-400 py-2"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-white/80 hover:text-white bg-white/10 px-2.5 py-1.5 rounded-lg cursor-pointer font-bold"
              >
                Clear
              </button>
            )}
          </motion.div>
        </div>
      </header>

      {/* 2. Main Marketplace Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full space-y-12">
        {/* Category Icons Selector */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Compass className="text-primary" size={20} />
            Browse Categories
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-4 py-2.5 rounded-2xl text-sm font-bold shrink-0 transition-all cursor-pointer border ${
                activeCategory === null
                  ? 'bg-primary border-primary text-white shadow-md'
                  : 'bg-card border-border/40 text-muted-foreground hover:bg-muted'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2.5 rounded-2xl text-sm font-bold shrink-0 flex items-center gap-2 transition-all cursor-pointer border ${
                  activeCategory === cat.id
                    ? 'bg-primary border-primary text-white shadow-md'
                    : 'bg-card border-border/40 text-muted-foreground hover:bg-muted'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Dynamic Filters Row */}
        <section className="flex flex-wrap gap-2.5 items-center justify-between border-b border-border/40 pb-4">
          <div className="flex flex-wrap gap-2">
            {/* Homemade vs Restaurant toggle */}
            <button
              onClick={() => setFilterHomemade(filterHomemade === true ? null : true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                filterHomemade === true
                  ? 'bg-amber-500 border-amber-500 text-white'
                  : 'bg-card border-border/60 hover:bg-muted text-muted-foreground'
              }`}
            >
              {t('homemadeBadge')}
            </button>

            <button
              onClick={() => setFilterHomemade(filterHomemade === false ? null : false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                filterHomemade === false
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-card border-border/60 hover:bg-muted text-muted-foreground'
              }`}
            >
              {t('restaurantBadge')}
            </button>

            {/* Veg toggle */}
            <button
              onClick={() => setFilterVeg(!filterVeg)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                filterVeg
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-card border-border/60 hover:bg-muted text-muted-foreground'
              }`}
            >
              {t('veg')} Only
            </button>

            {/* Healthy toggle */}
            <button
              onClick={() => setFilterHealthy(!filterHealthy)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                filterHealthy
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-card border-border/60 hover:bg-muted text-muted-foreground'
              }`}
            >
              {t('healthy')} Only
            </button>
          </div>

          {(activeCategory || filterVeg || filterHomemade !== null || filterHealthy || searchTerm) && (
            <button
              onClick={() => {
                setActiveCategory(null);
                setFilterVeg(false);
                setFilterHomemade(null);
                setFilterHealthy(false);
                setSearchTerm('');
              }}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </section>

        {/* 3. AI Recommendations Section (Only show if not currently filtering hard) */}
        {!searchTerm && !activeCategory && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <Sparkles className="text-primary animate-pulse" size={20} />
              {t('recommended')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {aiRecs.slice(0, 4).map((food) => (
                <FoodCard key={food.id} item={food} />
              ))}
            </div>
          </section>
        )}

        {/* 4. Food Listings Search Results Grid */}
        <section className="space-y-6">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <Utensils className="text-primary" size={20} />
            Explore Dishes
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-80 bg-muted animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : foods.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground bg-muted/40 rounded-2xl border border-dashed border-border">
              No dishes found matching the active filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {foods.map((food) => (
                  <FoodCard key={food.id} item={food} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* 5. Trending Foods & Top Home Chefs */}
        {!searchTerm && !activeCategory && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
            {/* Trending foods panel */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Flame className="text-primary" size={20} />
                {t('trending')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {trendings.slice(0, 2).map((food) => (
                  <FoodCard key={food.id} item={food} />
                ))}
              </div>
            </div>

            {/* Top Home Chef profile teasers */}
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Award className="text-amber-500 animate-bounce" size={20} />
                Featured Home Kitchens
              </h2>
              <div className="space-y-4">
                {chefs.slice(0, 2).map((chef) => (
                  <VendorCard key={chef.id} vendor={chef} type="chef" />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border/40 py-8 mt-16 text-center text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-bold text-foreground mb-2">Bitezy Marketplace Inc.</p>
          <p>© 2026 Bitezy. Designed for food lovers, powered by local culinary artists.</p>
        </div>
      </footer>
    </div>
  );
}
