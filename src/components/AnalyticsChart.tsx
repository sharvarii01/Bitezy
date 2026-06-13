'use client';

import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';

interface AnalyticsChartProps {
  analytics: ReturnType<typeof import('@/lib/data').getVendorAnalytics>;
  role: 'restaurant' | 'chef' | 'admin';
}

const COLORS = ['#FF6B35', '#10B981', '#3B82F6', '#8B5CF6', '#FFB347'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1A1A1A',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        padding: '12px 16px',
      }}>
        <p style={{ color: '#fff', fontWeight: 600, marginBottom: 6 }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color, fontSize: 13 }}>
            {entry.name}: {entry.name === 'revenue' ? `₹${entry.value.toLocaleString()}` : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsChart({ analytics, role }: AnalyticsChartProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Summary Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: 16,
      }}>
        {[
          { label: 'Total Orders', value: analytics.totalOrders.toLocaleString(), icon: '📦', color: '#FF6B35' },
          { label: 'Total Revenue', value: `₹${(analytics.totalRevenue / 100000).toFixed(2)}L`, icon: '💰', color: '#10B981' },
          { label: 'Today Orders', value: analytics.todayOrders, icon: '🔥', color: '#3B82F6' },
          { label: 'Today Revenue', value: `₹${analytics.todayRevenue.toLocaleString()}`, icon: '📈', color: '#8B5CF6' },
          { label: 'Satisfaction', value: `${analytics.customerSatisfaction}⭐`, icon: '😊', color: '#FFB347' },
        ].map(stat => (
          <div
            key={stat.label}
            style={{
              background: `linear-gradient(135deg, rgba(${
                stat.color === '#FF6B35' ? '255,107,53' :
                stat.color === '#10B981' ? '16,185,129' :
                stat.color === '#3B82F6' ? '59,130,246' :
                stat.color === '#8B5CF6' ? '139,92,246' : '255,179,71'
              },0.12) 0%, rgba(0,0,0,0) 100%)`,
              border: `1px solid ${stat.color}30`,
              borderRadius: 14,
              padding: '18px 16px',
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 8 }}>{stat.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Weekly Orders Area Chart */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 24,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>📊 Weekly Orders</h3>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={analytics.weeklyData}>
            <defs>
              <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="orders"
              stroke="#FF6B35"
              strokeWidth={2.5}
              fill="url(#ordersGrad)"
              dot={{ fill: '#FF6B35', r: 4 }}
              activeDot={{ r: 6, fill: '#FF6B35', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue Bar Chart */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 24,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>💰 Weekly Revenue</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={analytics.weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#666', fontSize: 12 }} axisLine={false} tickLine={false}
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="revenue" fill="#10B981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Items */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Top Items List */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🔥 Top Selling Items</h3>
          {analytics.topItems.map((item, i) => (
            <div
              key={item.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 0',
                borderBottom: i < analytics.topItems.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
              }}
            >
              <div style={{
                width: 28, height: 28,
                background: `${COLORS[i]}20`,
                border: `1px solid ${COLORS[i]}40`,
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                color: COLORS[i],
                flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.orders} orders</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>
                ₹{(item.revenue / 1000).toFixed(1)}K
              </div>
            </div>
          ))}
        </div>

        {/* Pie Chart */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 24,
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📊 Revenue Split</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={analytics.topItems}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="revenue"
                nameKey="name"
              >
                {analytics.topItems.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(val: any) => [`₹${((val as number) / 1000).toFixed(1)}K`, 'Revenue']}
                contentStyle={{
                  background: '#1A1A1A',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 10,
                  color: '#fff',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {analytics.topItems.map((item, i) => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {item.name.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
