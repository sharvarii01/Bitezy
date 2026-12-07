'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  trend?: string;
  accentClassName?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  subtitle,
  trend,
  accentClassName = 'bg-slate-100 text-slate-700',
}: KpiCardProps) {
  return (
    <Card className="border border-[#E5E7EB] bg-white shadow-xs transition-shadow hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              {label}
            </p>
            <p className="text-2xl font-bold tracking-tight text-[#111827]">
              {value}
            </p>
          </div>
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB]/60',
              accentClassName
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {(subtitle || trend) && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {trend && (
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                {trend}
              </span>
            )}
            {subtitle && <span className="text-[#64748B]">{subtitle}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
