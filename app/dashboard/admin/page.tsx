'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  Clock,
  CircleCheck,
  Wallet,
  UserRoundCog,
  BookOpen,
  ReceiptText,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

interface AdminStats {
  totalUsers: number;
  totalTutors: number;
  pendingTuitions: number;
  approvedTuitions: number;
  totalRevenue: number;
}

const initialStats: AdminStats = {
  totalUsers: 0,
  totalTutors: 0,
  pendingTuitions: 0,
  approvedTuitions: 0,
  totalRevenue: 0,
};

const statCards = [
  {
    key: 'totalUsers',
    title: 'Total Users',
    description: 'Registered platform users',
    icon: Users,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    key: 'totalTutors',
    title: 'Total Tutors',
    description: 'Registered tutors',
    icon: GraduationCap,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    key: 'pendingTuitions',
    title: 'Pending Tuitions',
    description: 'Waiting for approval',
    icon: Clock,
    color: 'bg-amber-50 text-amber-600',
  },
  {
    key: 'approvedTuitions',
    title: 'Approved Tuitions',
    description: 'Approved tuition posts',
    icon: CircleCheck,
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    key: 'totalRevenue',
    title: 'Total Stripe Revenue',
    description: 'Successful payments',
    icon: Wallet,
    color: 'bg-indigo-50 text-indigo-600',
  },
] as const;

const adminActions = [
  {
    title: 'Manage Users',
    description: 'View registered users and manage their account roles.',
    href: '/dashboard/admin/users',
    icon: UserRoundCog,
  },
  {
    title: 'Manage Tuitions',
    description: 'Review, approve or reject tuition posts.',
    href: '/dashboard/admin/tuitions',
    icon: BookOpen,
  },
  {
    title: 'Transactions',
    description: 'View subscription payment and transaction records.',
    href: '/dashboard/admin/transactions',
    icon: ReceiptText,
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchStats = async () => {
      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error('Please sign in again to continue.');
        }

        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        const response = await fetch(`${apiUrl}/admin/dashboard/stats`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to load admin statistics.');
        }

        if (active) {
          setStats({
            totalUsers: result.data.totalUsers ?? 0,
            totalTutors: result.data.totalTutors ?? 0,
            pendingTuitions: result.data.pendingTuitions ?? 0,
            approvedTuitions: result.data.approvedTuitions ?? 0,
            totalRevenue: result.data.totalRevenue ?? 0,
          });
        }
      } catch (error) {
        console.error('Admin dashboard error:', error);

        if (active) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'Unable to load dashboard statistics.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchStats();

    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout
      role="admin"
      title="Admin Overview"
      description="Monitor and manage your MentorLagbe platform."
    >
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-x-hidden pb-8 sm:space-y-8 sm:pb-10">
        {/* Welcome Header */}
        <section className="relative overflow-hidden rounded-xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-700 p-4 shadow-lg sm:rounded-2xl sm:p-6 md:p-8">
          <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full border-20 border-white/5 sm:h-56 sm:w-56 sm:border-30" />

          <div className="relative flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white sm:h-14 sm:w-14 sm:rounded-2xl">
              <ShieldCheck size={25} className="sm:hidden" />
              <ShieldCheck size={29} className="hidden sm:block" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-indigo-100 sm:text-sm">
                Platform Administration
              </p>

              <h1 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl md:text-3xl">
                Admin Overview
              </h1>

              <p className="mt-2 max-w-xl text-xs leading-5 text-indigo-100 sm:text-sm sm:leading-6">
                Monitor and manage your MentorLagbe platform.
              </p>
            </div>
          </div>
        </section>

        {/* Platform Statistics */}
        <section className="min-w-0">
          <div className="mb-4 sm:mb-5">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Platform Statistics
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
              An overview of your platform&apos;s current performance.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {statCards.map(card => {
              const Icon = card.icon;

              return (
                <div
                  key={card.key}
                  className="group min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-lg sm:rounded-2xl sm:p-5 md:p-6"
                >
                  <div className="flex min-w-0 items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-xs font-medium text-slate-500 sm:text-sm">
                        {card.title}
                      </p>

                      <p className="mt-2 break-all text-2xl font-extrabold text-slate-900 sm:mt-3 sm:text-3xl">
                        {loading
                          ? '...'
                          : card.key === 'totalRevenue'
                            ? `$${stats.totalRevenue.toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`
                            : stats[card.key].toLocaleString()}
                      </p>
                    </div>

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-110 sm:h-12 sm:w-12 ${card.color}`}
                    >
                      <Icon size={21} className="sm:hidden" />
                      <Icon size={24} className="hidden sm:block" />
                    </div>
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500 sm:mt-5 sm:pt-4">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="min-w-0">
          <div className="mb-4 sm:mb-5">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Quick Actions
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
              Manage the main areas of your platform.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {adminActions.map(action => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-lg sm:rounded-2xl sm:p-5 md:p-6"
                >
                  <div className="mb-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white sm:mb-5 sm:h-12 sm:w-12">
                    <Icon size={21} className="sm:hidden" />
                    <Icon size={23} className="hidden sm:block" />
                  </div>

                  <h3 className="break-words font-bold text-slate-900 transition group-hover:text-indigo-600">
                    {action.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                    {action.description}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 sm:mt-5">
                    Manage Now
                    <ArrowRight
                      size={16}
                      className="shrink-0 transition group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
