'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LucideIcon, LogOut, Menu, UtensilsCrossed, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export interface DashboardNavItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  domId?: string;
}

interface DashboardShellProps<T extends string> {
  panelLabel: string;
  roleTitle: string;
  userName: string;
  pageTitle: string;
  pageSubtitle: string;
  navItems: DashboardNavItem<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  onLogout: () => void;
  sidebarWidget?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell<T extends string>({
  panelLabel,
  roleTitle,
  userName,
  pageTitle,
  pageSubtitle,
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  sidebarWidget,
  headerActions,
  children,
}: DashboardShellProps<T>) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand */}
        <div className={cn('flex h-16 items-center border-b border-[#E5E7EB] px-4', isCompact ? 'justify-center' : 'justify-between')}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EA580C] text-white shadow-xs">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="text-base font-bold tracking-tight text-[#111827]">Bitezy</div>
                <div className="truncate text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  {panelLabel}
                </div>
              </div>
            )}
          </div>
          {!isMobile && !isCompact && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="text-[#64748B] hover:text-[#111827]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCompact && (
          <div className="flex justify-center border-b border-[#E5E7EB] py-2">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="text-[#64748B] hover:text-[#111827]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Nav Section */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {!isCompact && (
            <div className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Workspace
            </div>
          )}
          <nav className="space-y-1" aria-label={`${panelLabel} navigation`}>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={item.domId}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    if (isMobile) setMobileOpen(false);
                  }}
                  title={isCompact ? item.label : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isCompact && 'justify-center px-2',
                    isActive
                      ? 'bg-[#F8FAFC] text-[#111827] ring-1 ring-[#E5E7EB] shadow-2xs'
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-[#EA580C]' : 'text-[#64748B]'
                    )}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {!isCompact && sidebarWidget && <div className="mt-6">{sidebarWidget}</div>}
        </div>

        {/* Footer Profile & Logout */}
        <div className="border-t border-[#E5E7EB] p-3">
          {!isCompact ? (
            <div className="mb-3 flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
              <Avatar className="h-9 w-9 border border-[#E5E7EB]">
                <AvatarFallback className="bg-[#111827] text-xs font-semibold text-white">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#111827]">{userName}</p>
                <p className="truncate text-xs text-[#64748B]">{roleTitle}</p>
              </div>
            </div>
          ) : (
            <div className="mb-3 flex justify-center">
              <Avatar className="h-9 w-9 border border-[#E5E7EB]" title={userName}>
                <AvatarFallback className="bg-[#111827] text-xs font-semibold text-white">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          )}

          <Button
            variant="outline"
            onClick={onLogout}
            className={cn(
              'w-full border-[#E5E7EB] text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600',
              isCompact ? 'justify-center px-0' : 'justify-start gap-2'
            )}
            title="Sign Out"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && <span>Sign Out</span>}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-[#E5E7EB] bg-white transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky White Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-[#E5E7EB] lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5 text-[#111827]" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-white p-0">
                <SheetTitle className="sr-only">{panelLabel} Navigation</SheetTitle>
                {renderSidebarContent(true)}
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <div className="hidden items-center gap-1.5 text-xs text-[#64748B] sm:flex">
                <span>Bitezy</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span>{panelLabel}</span>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-medium text-[#111827]">{activeTab}</span>
              </div>
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-[#111827] sm:text-xl">
                  {pageTitle}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-sm text-[#64748B] md:inline-block">
              {pageSubtitle}
            </span>
            {headerActions}
            <Separator orientation="vertical" className="hidden h-5 bg-[#E5E7EB] sm:block" />
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar className="h-8 w-8 border border-[#E5E7EB]">
                <AvatarFallback className="bg-[#F8FAFC] text-xs font-semibold text-[#111827]">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-[#111827]">{userName.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
