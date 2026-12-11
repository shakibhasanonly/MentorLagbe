'use client';

import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

type TopbarProps = {
  title: string;
  description: string;
  onMenuClick: () => void;
  onSidebarToggle: () => void;
  isSidebarCollapsed: boolean;
};

export default function Topbar({
  title,
  description,
  onMenuClick,
  onSidebarToggle,
  isSidebarCollapsed,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/95">
      <div className="flex min-h-20 items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {/* Desktop Sidebar Toggle */}
          <button
            type="button"
            onClick={onSidebarToggle}
            aria-label={
              isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:inline-flex"
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={21} />
            ) : (
              <PanelLeftClose size={21} />
            )}
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
              {title}
            </h1>

            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {description}
            </p>
          </div>
        </div>

        {/* Mobile Sidebar Toggle */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open dashboard menu"
          className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={21} />
        </button>
      </div>
    </header>
  );
}
