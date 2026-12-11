'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  LayoutDashboard,
  UserRound,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Crown,
  Home,
  Search,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const currentUser = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
        plan?: string;
      }
    | undefined;

  const role = currentUser?.role?.toLowerCase() || 'student';
  const plan = currentUser?.plan?.toLowerCase() || 'free';

  const isAdmin = role === 'admin';
  const isTutor = role === 'tutor';
  const isPro = plan === 'pro';

  const dashboardPath = isAdmin
    ? '/dashboard/admin'
    : isTutor
      ? '/dashboard/tutor'
      : '/dashboard/student';

  const RoleIcon = isAdmin ? ShieldCheck : isTutor ? GraduationCap : BookOpen;

  const roleLabel = isAdmin ? 'Admin' : isTutor ? 'Tutor' : 'Student';

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        toast.error(
          result.error.message || 'Sign out failed. Please try again.',
        );
        setSigningOut(false);
        return;
      }

      setDropdownOpen(false);
      setMobileMenuOpen(false);

      toast.success('Signed out successfully. See you again!');

      router.refresh();
      router.push('/');
      setSigningOut(false);
    } catch (error) {
      console.error('Sign out failed:', error);
      toast.error('Something went wrong. Please try again.');
      setSigningOut(false);
    }
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/tuitions', label: 'Browse Tuitions', icon: Search },
    { href: '/pricing', label: 'Pricing', icon: CreditCard },
    { href: '/#how-it-works', label: 'How It Works', icon: Sparkles },
  ];

  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
      <nav className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:min-h-[76px] lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <Image
            src="/mentorlagbe-logo.png"
            alt="MentorLagbe Logo"
            width={44}
            height={44}
            priority
            className="h-9 w-9 object-contain sm:h-10 sm:w-10 lg:h-11 lg:w-11"
          />

          <span className="text-lg font-extrabold tracking-tight text-[#173B57] dark:text-slate-100 sm:text-xl">
            Mentor<span className="text-[#D18A45]">Lagbe</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-9">
          {navLinks.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-2 text-sm font-semibold text-slate-600 transition hover:text-[#173B57] dark:text-slate-300 dark:hover:text-white xl:text-base"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 h-0.5 w-0 rounded-full bg-[#D18A45] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Authentication */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-xl bg-slate-100" />
          ) : currentUser ? (
            <div className="relative">
              {/* Profile Dropdown Button */}
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(!dropdownOpen);
                  setMobileMenuOpen(false);
                }}
                aria-expanded={dropdownOpen}
                aria-label="Open profile menu"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 transition hover:border-indigo-200 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800 sm:gap-3 sm:px-3"
              >
                {/* Profile Picture and Badge */}
                <div className="relative h-9 w-9 shrink-0 sm:h-10 sm:w-10">
                  {currentUser.image ? (
                    <img
                      src={currentUser.image}
                      alt={currentUser.name || 'User'}
                      className="h-full w-full rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-700 text-sm font-bold text-white">
                      {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}

                  {isAdmin ? (
                    <span
                      title="Admin"
                      className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950 shadow-sm"
                    >
                      <ShieldCheck size={12} strokeWidth={2.8} />
                    </span>
                  ) : isPro ? (
                    <span
                      title="Pro Member"
                      className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950 shadow-sm"
                    >
                      <Crown size={11} fill="currentColor" />
                    </span>
                  ) : null}
                </div>

                {/* Name and Role */}
                <div className="hidden min-w-0 text-left sm:block">
                  <p className="max-w-28 truncate text-xs font-bold text-[#173B57] dark:text-slate-100 sm:text-sm">
                    {currentUser.name || 'User'}
                  </p>

                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isAdmin
                        ? 'bg-indigo-50 text-indigo-700'
                        : isTutor
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <RoleIcon size={11} />
                    {roleLabel}
                  </span>
                </div>

                <ChevronDown
                  size={15}
                  className={`hidden text-slate-500 transition-transform sm:block ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Profile Dropdown */}
              {dropdownOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close dropdown"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setDropdownOpen(false)}
                  />

                  <div className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900">
                    {/* User Information */}
                    <div className="border-b border-slate-100 bg-gradient-to-br from-indigo-50 to-white px-4 py-4 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0">
                          {currentUser.image ? (
                            <img
                              src={currentUser.image}
                              alt={currentUser.name || 'User'}
                              className="h-full w-full rounded-full border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                              {currentUser.name?.charAt(0)?.toUpperCase() ||
                                'U'}
                            </div>
                          )}

                          {isAdmin ? (
                            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950">
                              <ShieldCheck size={11} />
                            </span>
                          ) : isPro ? (
                            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-amber-950">
                              <Crown size={10} fill="currentColor" />
                            </span>
                          ) : null}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#173B57] dark:text-slate-100">
                            {currentUser.name || 'User'}
                          </p>

                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {currentUser.email}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              <RoleIcon size={10} />
                              {roleLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dropdown Links */}
                    <div className="p-2">
                      <Link
                        href={dashboardPath}
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <LayoutDashboard size={17} />
                        Dashboard
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                      >
                        <UserRound size={17} />
                        Update Profile
                      </Link>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <LogOut size={17} />
                        {signingOut ? 'Signing Out...' : 'Sign Out'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#173B57] transition hover:bg-indigo-50 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="rounded-lg bg-[#173B57] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#245675]"
              >
                Sign Up
              </Link>
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setDropdownOpen(false);
            }}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#173B57] transition hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-900 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navLinks.map(item => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}

            {currentUser && (
              <>
                <div className="my-2 border-t border-slate-100 dark:border-slate-700" />

                <Link
                  href={dashboardPath}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <Link
                  href="/dashboard/profile"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <UserRound size={18} />
                  Update Profile
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <LogOut size={18} />
                  {signingOut ? 'Signing Out...' : 'Sign Out'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
