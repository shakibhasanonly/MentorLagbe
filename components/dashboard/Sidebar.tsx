'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserRound,
  BookOpen,
  PlusCircle,
  Users,
  ClipboardList,
  CreditCard,
  X,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';

type UserRole = 'student' | 'tutor' | 'admin';

type SidebarProps = {
  role: UserRole;
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  userImage?: string | null;
  userRole?: string;
};

const menuItems = {
  student: [
    { label: 'Overview', href: '/dashboard/student', icon: LayoutDashboard },
    {
      label: 'My Applications',
      href: '/dashboard/student/my-applications',
      icon: ClipboardList,
    },
    { label: 'Browse Tuitions', href: '/tuitions', icon: BookOpen },
    { label: 'Pricing Plans', href: '/pricing', icon: CreditCard },
    { label: 'My Profile', href: '/dashboard/profile', icon: UserRound },
  ],

  tutor: [
    { label: 'Overview', href: '/dashboard/tutor', icon: LayoutDashboard },
    {
      label: 'Post a Tuition',
      href: '/dashboard/tutor/post-tuition',
      icon: PlusCircle,
    },
    {
      label: 'My Tuitions',
      href: '/dashboard/tutor/my-tuitions',
      icon: BookOpen,
    },
    { label: 'Applicants', href: '/dashboard/tutor/applicants', icon: Users },
    { label: 'My Profile', href: '/dashboard/profile', icon: UserRound },
    { label: 'Pricing Plans', href: '/pricing', icon: CreditCard },
  ],

  admin: [
    { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Manage Users', href: '/dashboard/admin/users', icon: Users },
    {
      label: 'Manage Tuitions',
      href: '/dashboard/admin/tuitions',
      icon: BookOpen,
    },
    {
      label: 'Transactions',
      href: '/dashboard/admin/transactions',
      icon: CreditCard,
    },
    { label: 'My Profile', href: '/dashboard/profile', icon: UserRound },
  ],
};

export default function Sidebar({
  role,
  isOpen,
  onClose,
  userName,
  userImage,
  userRole,
}: SidebarProps) {
  const pathname = usePathname();
  const items = menuItems[role] || menuItems.student;

  const displayName = userName || 'User';
  const displayRole = userRole || role;

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();

  const RoleIcon =
    displayRole === 'admin'
      ? ShieldCheck
      : displayRole === 'tutor'
        ? GraduationCap
        : BookOpen;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* User Profile */}
        <div className="relative flex min-h-[80px] items-center border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-3">
            {userImage ? (
              <img
                src={userImage}
                alt={`${displayName}'s profile`}
                className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {initials || <UserRound size={22} />}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {displayName}
              </p>

              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                <RoleIcon size={13} />
                {displayRole}
              </span>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* Dashboard Label */}
        <div className="px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {role} Dashboard
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-6">
          {items.map(item => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard/student' &&
                item.href !== '/dashboard/tutor' &&
                item.href !== '/dashboard/admin' &&
                item.href !== '/tuitions' &&
                item.href !== '/pricing' &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Help Section */}
        <div className="border-t border-slate-100 p-5">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Need any help?
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Explore MentorLagbe and make your learning journey easier.
            </p>

            <Link
              href="/"
              onClick={onClose}
              className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline"
            >
              Visit Homepage →
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
