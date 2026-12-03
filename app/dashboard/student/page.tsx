'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import {
  BookOpen,
  Clock3,
  CheckCircle2,
  FileText,
  Search,
  ArrowRight,
  Crown,
} from 'lucide-react';
import { toast } from 'sonner';

interface StudentStats {
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
}

const quickActions = [
  {
    title: 'Browse Tuitions',
    description: 'Explore available tuition opportunities.',
    href: '/tuitions',
    icon: Search,
  },
  {
    title: 'My Applications',
    description: 'View and manage your tuition applications.',
    href: '/dashboard/student/my-applications',
    icon: FileText,
  },
];

export default function StudentDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<StudentStats>({
    totalApplications: 0,
    pendingApplications: 0,
    acceptedApplications: 0,
  });

  const [loading, setLoading] = useState(false);

  const currentUser = session?.user as
    | (typeof session.user & { plan?: string })
    | undefined;

  const currentPlan =
    currentUser?.plan?.toLowerCase() === 'pro' ? 'Pro' : 'Free';

  useEffect(() => {
    if (isPending || !session?.user) return;

    let cancelled = false;

    const fetchStudentStats = async () => {
      setLoading(true);

      try {
        const tokenResponse = await authClient.token();

        if (tokenResponse.error || !tokenResponse.data?.token) {
          throw new Error(
            'Authentication token could not be retrieved. Please sign in again.',
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/student/dashboard/stats`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${tokenResponse.data.token}`,
            },
            cache: 'no-store',
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Failed to load dashboard statistics',
          );
        }

        if (!cancelled) {
          setStats(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Student dashboard statistics error:', error);

          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load dashboard statistics',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStudentStats();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, isPending]);

  const statItems = [
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      description: 'Your submitted applications',
      icon: BookOpen,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Pending Applications',
      value: stats.pendingApplications,
      description: 'Waiting for tutor response',
      icon: Clock3,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Accepted Applications',
      value: stats.acceptedApplications,
      description: 'Applications accepted by tutors',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Current Plan',
      value: currentPlan,
      description:
        currentPlan === 'Pro'
          ? 'You are using the Pro plan'
          : 'You are using the Free plan',
      icon: Crown,
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <DashboardLayout
      role="student"
      title="Student Overview"
      description="Track your applications and find the right tutor."
    >
      <div className="space-y-8">
        {/* Welcome Section */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white shadow-lg sm:p-8">
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-medium text-indigo-100">
              Welcome to your dashboard!
            </p>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Continue Your Learning Journey
            </h2>

            <p className="mt-3 text-sm leading-6 text-indigo-100 sm:text-base">
              Find qualified tutors, explore tuition opportunities, and keep
              track of your applications from one place.
            </p>

            <Link
              href="/tuitions"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Explore Tuitions
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Application Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A summary of your tuition applications.
              </p>
            </div>

            {loading && (
              <span className="text-xs font-medium text-indigo-600">
                Loading...
              </span>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statItems.map(item => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <span className="text-3xl font-bold text-slate-800">
                      {item.value}
                    </span>
                  </div>

                  <h3 className="mt-5 font-semibold text-slate-800">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-800">Quick Actions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Quickly access your important student activities.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {quickActions.map(action => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {action.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {action.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    size={20}
                    className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Helpful Information */}
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-white p-2 text-indigo-600">
              <BookOpen size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-800">
                Keep Learning, Keep Growing!
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Explore available tuitions and apply to the opportunities that
                match your learning goals. You can track your application status
                anytime from My Applications.
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
