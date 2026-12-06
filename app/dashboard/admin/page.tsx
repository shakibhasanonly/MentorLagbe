'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
    icon: '👥',
    description: 'Registered platform users',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    key: 'totalTutors',
    title: 'Total Tutors',
    icon: '🎓',
    description: 'Registered tutors',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    key: 'pendingTuitions',
    title: 'Pending Tuitions',
    icon: '⏳',
    description: 'Waiting for approval',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    key: 'approvedTuitions',
    title: 'Approved Tuitions',
    icon: '✅',
    description: 'Approved tuition posts',
    color: 'bg-green-50 text-green-600',
  },
  {
    key: 'totalRevenue',
    title: 'Total Stripe Revenue',
    icon: '💰',
    description: 'Successful payments',
    color: 'bg-emerald-50 text-emerald-600',
  },
] as const;

const adminActions = [
  {
    title: 'Manage Users',
    description: 'View users and manage their roles.',
    href: '/dashboard/admin/users',
    icon: '👤',
  },
  {
    title: 'Manage Tuitions',
    description: 'Review, approve or reject tuition posts.',
    href: '/dashboard/admin/tuitions',
    icon: '📚',
  },
  {
    title: 'Transactions',
    description: 'View successful payment records.',
    href: '/dashboard/admin/transactions',
    icon: '💳',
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

    fetchStats();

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
      <div className="space-y-8">
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-800">
              Platform Statistics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              An overview of your platform's current performance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {statCards.map(card => (
              <div
                key={card.key}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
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
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${card.color}`}
                  >
                    {card.icon}
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-800">Quick Actions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage the main areas of your platform.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {adminActions.map(action => (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                  {action.icon}
                </div>

                <h3 className="font-bold text-slate-800 transition group-hover:text-blue-600">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {action.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                  Manage now <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
