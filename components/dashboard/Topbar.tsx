'use client';

import { Menu } from 'lucide-react';

type TopbarProps = {
  title: string;
  description: string;
  onMenuClick: () => void;
};

export default function Topbar({
  title,
  description,
  onMenuClick,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex min-h-20 items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
            {title}
          </h1>

          <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open dashboard menu"
          className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
        >
          <Menu size={21} />
        </button>
      </div>
    </header>
  );
}
