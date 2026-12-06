'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, UserRound, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const currentUser = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  const role = currentUser?.role?.toLowerCase();

  const dashboardPath =
    role === 'admin'
      ? '/dashboard/admin'
      : role === 'tutor'
        ? '/dashboard/tutor'
        : '/dashboard/student';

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
    { href: '/', label: 'Home' },
    { href: '/tuitions', label: 'Browse Tuitions' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/#how-it-works', label: 'How It Works' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#E2EAF1] bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3 lg:px-8 lg:py-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Image
            src="/mentorlagbe-logo.png"
            alt="MentorLagbe Logo"
            width={42}
            height={42}
            className="h-8 w-8 object-contain sm:h-9 sm:w-9 lg:h-[42px] lg:w-[42px]"
          />

          <span className="text-base font-bold text-[#173B57] sm:text-lg lg:text-xl">
            Mentor<span className="text-[#D18A45]">Lagbe</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-5 lg:flex xl:gap-8">
          {navLinks.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#263746] transition hover:text-[#D18A45] xl:text-base"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Authentication */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isPending ? (
            <div className="h-8 w-16 animate-pulse rounded-lg bg-[#F0F5FA] sm:h-9 sm:w-24" />
          ) : currentUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
                className="flex items-center gap-1.5 rounded-lg border border-[#E2EAF1] px-1.5 py-1.5 transition hover:bg-[#F0F5FA] sm:gap-2 sm:px-2.5"
              >
                {currentUser.image ? (
                  <img
                    src={currentUser.image}
                    alt={currentUser.name || 'User'}
                    className="h-7 w-7 rounded-full object-cover sm:h-8 sm:w-8"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#173B57] text-xs font-semibold text-white sm:h-8 sm:w-8">
                    {currentUser.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}

                <div className="hidden text-left sm:block">
                  <p className="max-w-24 truncate text-xs font-semibold text-[#173B57] lg:text-sm">
                    {currentUser.name || 'User'}
                  </p>

                  <span className="text-[10px] font-bold capitalize text-[#B66A24]">
                    {currentUser.role || 'User'}
                  </span>
                </div>

                <ChevronDown size={14} className="text-[#173B57]" />
              </button>

              {/* User Dropdown */}
              {dropdownOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close dropdown"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setDropdownOpen(false)}
                  />

                  <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-[#E2EAF1] bg-white py-1 shadow-lg sm:w-60">
                    <div className="border-b border-[#E2EAF1] px-3 py-3 sm:px-4">
                      <p className="truncate text-sm font-semibold text-[#173B57]">
                        {currentUser.name || 'User'}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {currentUser.email}
                      </p>

                      <span className="mt-2 inline-block rounded-full bg-[#FFF3E5] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#B66A24]">
                        {currentUser.role || 'User'}
                      </span>
                    </div>

                    <Link
                      href={dashboardPath}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#263746] transition hover:bg-[#F0F5FA] sm:px-4"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>

                    <Link
                      href="/dashboard/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm text-[#263746] transition hover:bg-[#F0F5FA] sm:px-4"
                    >
                      <UserRound size={16} />
                      Update Profile
                    </Link>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
                    >
                      <LogOut size={16} />
                      {signingOut ? 'Signing Out...' : 'Sign Out'}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-md px-2 py-1.5 text-xs font-semibold text-[#173B57] transition hover:bg-[#F0F5FA] sm:rounded-lg sm:px-3 sm:py-2 sm:text-sm lg:px-4 lg:text-base"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="rounded-md bg-[#173B57] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#245675] sm:rounded-lg sm:px-3.5 sm:py-2 sm:text-sm lg:px-5 lg:py-2.5 lg:text-base"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#E2EAF1] px-2 py-2 sm:justify-center sm:gap-5 lg:hidden">
        {navLinks.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 whitespace-nowrap rounded-md px-1.5 py-1 text-[10px] font-medium text-[#263746] transition hover:bg-[#F0F5FA] hover:text-[#D18A45] sm:px-2 sm:text-xs"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
