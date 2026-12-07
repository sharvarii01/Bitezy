'use client';

import React, { useState } from 'react';
import { Clock, Star, ChefHat, Store, Flame, Tag, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { FoodItem } from '@/types';
import { useCart } from '@/context/CartContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DietIndicator } from '@/components/DietIndicator';
import { cn } from '@/lib/utils';

interface FoodCardProps {
  food: FoodItem;
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=600&h=400&fit=crop';

export default function FoodCard({ food }: FoodCardProps) {
  const { addItem, items } = useCart();
  const [imgError, setImgError] = useState(false);

  const cartItem = items.find(i => i.food.id === food.id);
  const effectivePrice = food.discount
    ? Math.round(food.price * (1 - food.discount / 100))
    : food.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem(food);
    toast.success(`Added ${food.name} to cart`);
  };

  return (
    <Card className="group flex h-full flex-col overflow-hidden border border-[#E5E7EB] bg-white p-0 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      {/* Image */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-slate-100">
        <img
          src={imgError ? FALLBACK_IMAGE : food.image}
          alt={food.name}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Top-left Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {food.discount && (
            <Badge className="gap-1 border-0 bg-[#EA580C] text-white shadow-xs hover:bg-[#EA580C]">
              <Tag className="h-3 w-3" />
              {food.discount}% OFF
            </Badge>
          )}
          {food.tags.includes('bestseller') && (
            <Badge className="gap-1 border border-amber-200 bg-amber-50 text-amber-800 shadow-xs hover:bg-amber-50">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              Bestseller
            </Badge>
          )}
        </div>

        {/* Veg / Non-Veg Indicator */}
        <div className="absolute top-3 right-3">
          <DietIndicator isVeg={food.isVeg} />
        </div>

        {/* Prep Time Pill */}
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-xs font-medium text-[#111827] shadow-xs">
          <Clock className="h-3.5 w-3.5 text-[#64748B]" />
          {food.prepTime} min
        </div>
      </div>

      {/* Content */}
      <CardContent className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-2.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-base font-semibold text-[#111827]">
                {food.name}
              </h3>
              {food.isSpicy && (
                <span title="Spicy" aria-label="Spicy" className="shrink-0 text-red-500">
                  <Flame className="h-4 w-4" />
                </span>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
              {food.description}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            {food.vendorType === 'chef' ? (
              <ChefHat className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <Store className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            )}
            <span className="truncate font-medium text-[#111827]">{food.vendorName}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1 text-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-[#111827]">{food.rating}</span>
              <span className="text-[#64748B]">({food.ratingCount})</span>
            </div>
            <Badge
              variant="secondary"
              className="border border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-medium text-[#64748B]"
            >
              {food.cuisine}
            </Badge>
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#111827]">₹{effectivePrice}</span>
            {food.discount && (
              <span className="text-xs text-[#64748B] line-through">₹{food.price}</span>
            )}
          </div>

          <Button
            id={`add-${food.id}`}
            size="sm"
            onClick={handleAdd}
            className={cn(
              'h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold shadow-2xs transition-colors',
              cartItem
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-[#111827] text-white hover:bg-[#1f2937]'
            )}
          >
            {cartItem ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added ({cartItem.quantity})
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
