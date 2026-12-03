'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import {
  BookOpen,
  CalendarDays,
  Clock3,
  Mail,
  UserRound,
  Wallet,
  XCircle,
} from 'lucide-react';

interface Application {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorEmail: string;
  studentName: string;
  studentEmail: string;
  preferredSchedule: string;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function MyApplicationsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const getToken = useCallback(async () => {
    const tokenResponse = await authClient.token();

    if (tokenResponse.error || !tokenResponse.data?.token) {
      throw new Error('Please sign in again to continue.');
    }

    return tokenResponse.data.token;
  }, []);

  const fetchApplications = useCallback(async () => {
    try {
      const token = await getToken();

      const response = await fetch(`${API_URL}/student/applications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load applications.');
      }

      setApplications(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load applications.',
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (isPending || !session?.user) return;

    let cancelled = false;

    const loadApplications = async () => {
      try {
        const token = await getToken();

        const response = await fetch(`${API_URL}/student/applications`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to load applications.');
        }

        if (!cancelled) {
          setApplications(result.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load applications.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadApplications();

    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user?.id, getToken]);

  const handleCancel = async (applicationId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this application?',
    );

    if (!confirmed) return;

    try {
      setCancelingId(applicationId);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/student/applications/${applicationId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Could not cancel application.');
      }

      setApplications(previous =>
        previous.filter(application => application._id !== applicationId),
      );

      toast.success('Application cancelled successfully.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to cancel application.',
      );
    } finally {
      setCancelingId(null);
    }
  };

  const getStatusStyle = (status: Application['status']) => {
    switch (status) {
      case 'accepted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  return (
    <DashboardLayout
      role="student"
      title="My Applications"
      description="Track and manage all your tuition applications."
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-indigo-600 p-6 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <BookOpen size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Your Tuition Applications
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                Keep track of your learning opportunities.
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm text-indigo-100">Total Applications</p>
          <p className="mt-1 text-3xl font-bold">{applications.length}</p>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your applications...
              </p>
            </div>
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BookOpen className="mx-auto text-slate-400" size={42} />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No Applications Yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Browse available tuitions and apply for the right opportunity.
            </p>

            <Link
              href="/tuitions"
              className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Browse Tuitions
            </Link>
          </div>
        ) : (
          <div className="grid gap-5">
            {applications.map(application => (
              <article
                key={application._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {application.subject}
                    </span>

                    <h3 className="mt-3 text-lg font-bold text-slate-800">
                      {application.tuitionTitle}
                    </h3>
                  </div>

                  <span
                    className={`w-fit rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(application.status)}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex items-start gap-3">
                    <UserRound className="mt-0.5 text-indigo-500" size={19} />
                    <div>
                      <p className="text-xs text-slate-400">Tutor Email</p>
                      <p className="mt-1 break-all text-sm font-medium text-slate-700">
                        {application.tutorEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Wallet className="mt-0.5 text-indigo-500" size={19} />
                    <div>
                      <p className="text-xs text-slate-400">Monthly Fee</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        ৳
                        {Number(application.monthlyFee).toLocaleString('en-BD')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays
                      className="mt-0.5 text-indigo-500"
                      size={19}
                    />
                    <div>
                      <p className="text-xs text-slate-400">Applied Date</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {application.appliedAt
                          ? new Date(application.appliedAt).toLocaleDateString(
                              'en-GB',
                              {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              },
                            )
                          : 'Not available'}
                      </p>
                    </div>
                  </div>

                  {application.preferredSchedule && (
                    <div className="flex items-start gap-3">
                      <Clock3 className="mt-0.5 text-indigo-500" size={19} />
                      <div>
                        <p className="text-xs text-slate-400">
                          Preferred Schedule
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {application.preferredSchedule}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 text-indigo-500" size={19} />
                    <div>
                      <p className="text-xs text-slate-400">Application ID</p>
                      <p className="mt-1 break-all text-sm font-medium text-slate-700">
                        {application._id}
                      </p>
                    </div>
                  </div>
                </div>

                {application.status === 'pending' && (
                  <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => handleCancel(application._id)}
                      disabled={cancelingId === application._id}
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      {cancelingId === application._id
                        ? 'Cancelling...'
                        : 'Cancel Application'}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
