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
  Crown,
} from 'lucide-react';

type UserRole = 'student' | 'tutor' | 'admin';
type UserPlan = 'free' | 'pro';

type SidebarProps = {
  role: UserRole;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  userName?: string;
  userImage?: string | null;
  userRole?: string;
  userPlan?: UserPlan;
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
  isCollapsed,
  userName,
  userImage,
  userRole,
  userPlan = 'free',
}: SidebarProps) {
  const pathname = usePathname();
  const items = menuItems[role] || menuItems.student;

  const displayName = userName || 'User';
  const displayRole = (userRole || role).toLowerCase();
  const isAdmin = displayRole === 'admin';
  const isTutor = displayRole === 'tutor';
  const isPro = userPlan === 'pro';

  const roleLabel = isAdmin ? 'Admin' : isTutor ? 'Tutor' : 'Student';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();

  const RoleIcon = isAdmin ? ShieldCheck : isTutor ? GraduationCap : BookOpen;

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
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-all duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
      >
        {/* User Profile */}
        <div
          className={`relative flex min-h-[80px] items-center border-b border-slate-100 px-5 py-3 ${
            isCollapsed ? 'lg:justify-center lg:px-2' : ''
          }`}
        >
          <div
            className={`flex items-center gap-3 ${
              isCollapsed ? 'lg:justify-center' : ''
            }`}
          >
            <div className="relative h-12 w-12 shrink-0">
              {userImage ? (
                <img
                  src={userImage}
                  alt={`${displayName}'s profile`}
                  className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  {initials || <UserRound size={22} />}
                </div>
              )}

              {isAdmin ? (
                <span
                  title="Admin"
                  className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950 shadow-sm"
                >
                  <ShieldCheck size={13} strokeWidth={2.8} />
                </span>
              ) : isPro ? (
                <span
                  title="Pro Member"
                  className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950 shadow-sm"
                >
                  <Crown size={13} fill="currentColor" />
                </span>
              ) : null}
            </div>

            <div className={`min-w-0 flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-bold text-slate-900">
                  {displayName}
                </p>

                {isAdmin ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-amber-800">
                    <ShieldCheck size={10} />
                    ADMIN
                  </span>
                ) : isPro ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-amber-700">
                    <Crown size={10} fill="currentColor" />
                    PRO
                  </span>
                ) : null}
              </div>

              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isAdmin
                    ? 'bg-indigo-50 text-indigo-700'
                    : isTutor
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-blue-50 text-blue-700'
                }`}
              >
                <RoleIcon size={13} />
                {roleLabel}
              </span>
            </div>
          </div>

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
        <div className={`px-6 py-5 ${isCollapsed ? 'lg:hidden' : ''}`}>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {role} Dashboard
          </p>
        </div>

        {/* Navigation */}
        <nav
          className={`flex-1 space-y-1 overflow-y-auto pb-6 ${
            isCollapsed ? 'px-2 lg:px-2' : 'px-4'
          }`}
        >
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
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center rounded-xl py-3 text-sm font-medium transition ${
                  isCollapsed ? 'justify-center px-2' : 'gap-3 px-4'
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                }`}
              >
                <Icon size={19} className="shrink-0" />
                <span className={isCollapsed ? 'lg:hidden' : ''}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Help Section */}
        <div
          className={`border-t border-slate-100 p-5 ${
            isCollapsed ? 'lg:hidden' : ''
          }`}
        >
          <div className="rounded-xl bg-indigo-50 p-4 dark:bg-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Need any help?
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-300">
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
