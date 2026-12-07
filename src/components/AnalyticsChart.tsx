'use client';

import React from 'react';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Package, IndianRupee, Flame, TrendingUp, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KpiCard } from '@/components/KpiCard';

interface AnalyticsChartProps {
  analytics: ReturnType<typeof import('@/lib/data').getVendorAnalytics>;
  role: 'restaurant' | 'chef' | 'admin';
}

const COLORS = ['#EA580C', '#059669', '#2563EB', '#7C3AED', '#D97706'];

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: ChartTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-md">
        <p className="mb-1.5 text-xs font-semibold text-[#111827]">{label}</p>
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

export default function AnalyticsChart({ analytics }: AnalyticsChartProps) {
  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Total Orders"
          value={analytics.totalOrders.toLocaleString()}
          icon={Package}
          accentClassName="bg-orange-50 text-orange-600 border-orange-100"
        />
        <KpiCard
          label="Total Revenue"
          value={`₹${(analytics.totalRevenue / 100000).toFixed(2)}L`}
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
          value={`₹${analytics.todayRevenue.toLocaleString()}`}
          icon={TrendingUp}
          accentClassName="bg-violet-50 text-violet-600 border-violet-100"
        />
        <KpiCard
          label="Satisfaction"
          value={`${analytics.customerSatisfaction} / 5`}
          icon={Star}
          accentClassName="bg-amber-50 text-amber-600 border-amber-100"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Weekly Orders Area Chart */}
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-[#111827]">Weekly Orders</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Daily order volume across the last 7 days
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.weeklyData}>
                  <defs>
                    <linearGradient id="ordersGradLight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EA580C" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#EA580C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#EA580C"
                    strokeWidth={2}
                    fill="url(#ordersGradLight)"
                    dot={{ fill: '#EA580C', r: 3.5 }}
                    activeDot={{ r: 5, fill: '#EA580C', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Revenue Bar Chart */}
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-[#111827]">Weekly Revenue</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Daily gross revenue generated (in ₹)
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

      {/* Top Selling Items & Revenue Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-[#111827]">Top Selling Items</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Highest performing dishes by order volume
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[#E5E7EB] pt-2">
            {analytics.topItems.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: `${COLORS[i % COLORS.length]}15`,
                    color: COLORS[i % COLORS.length],
                  }}
                >
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#111827]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">{item.orders} orders</p>
                </div>
                <div className="text-sm font-semibold text-emerald-600">
                  ₹{(item.revenue / 1000).toFixed(1)}K
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-[#E5E7EB] bg-white shadow-2xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-[#111827]">Revenue Split</CardTitle>
            <CardDescription className="text-xs text-[#64748B]">
              Proportional revenue contribution by top dish
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.topItems}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={4}
                    dataKey="revenue"
                    nameKey="name"
                  >
                    {analytics.topItems.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => [`₹${(Number(val) / 1000).toFixed(1)}K`, 'Revenue']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                      color: '#111827',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {analytics.topItems.map((item, i) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="text-xs text-[#64748B]">
                    {item.name.split(' ').slice(0, 2).join(' ')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
