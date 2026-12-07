'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface DietIndicatorProps {
  isVeg: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

export function DietIndicator({ isVeg, className, size = 'md' }: DietIndicatorProps) {
  const outerSize = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';
  const dotSize = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';

  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[4px] border-[1.5px] bg-white',
        outerSize,
        isVeg ? 'border-emerald-600' : 'border-red-600',
        className
      )}
    >
      <span
        className={cn(
          'rounded-full',
          dotSize,
          isVeg ? 'bg-emerald-600' : 'bg-red-600'
        )}
      />
    </span>
  );
}
