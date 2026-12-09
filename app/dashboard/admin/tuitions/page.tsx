'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  CircleHelp,
  MapPin,
  Monitor,
  RefreshCw,
  GraduationCap,
  BookOpen,
  Clock,
  ShieldCheck,
  Sparkles,
  CalendarDays,
  Wallet,
} from 'lucide-react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Tuition {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: string;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  tutorName?: string;
  tutorEmail?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  active?: boolean;
  isActive?: boolean;
  description?: string;
  bannerImage?: string;
  createdAt?: string;
}

type FilterType = 'all' | 'pending' | 'approved' | 'rejected';

export default function ManageTuitionsPage() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('pending');
  const [error, setError] = useState('');

  const fetchTuitions = useCallback(async () => {
    if (!userId) return;

    try {
      setError('');

      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Authentication failed. Please sign in again.');
      }

      const response = await fetch(`${API_URL}/admin/tuitions`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tokenResponse.data.token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load tuition posts.');
      }

      setTuitions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong.';

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isPending || !userId) return;

    const timer = window.setTimeout(() => {
      void fetchTuitions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, userId, fetchTuitions]);

  const handleRefresh = () => {
    setLoading(true);
    void fetchTuitions();
  };

  const updateStatus = async (
    tuitionId: string,
    status: 'approved' | 'rejected',
    actionLabel: string,
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel.toLowerCase()} this tuition?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingId(tuitionId);
      setError('');

      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Authentication failed. Please sign in again.');
      }

      const response = await fetch(
        `${API_URL}/admin/tuitions/${tuitionId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
          body: JSON.stringify({
            approvalStatus: status,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Failed to ${actionLabel.toLowerCase()} tuition.`,
        );
      }

      if (status === 'approved') {
        toast.success('Tuition approved successfully!');
      } else {
        toast.success('Tuition rejected successfully!');
      }

      await fetchTuitions();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong.';

      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    all: tuitions.length,
    pending: tuitions.filter(tuition => tuition.approvalStatus === 'pending')
      .length,
    approved: tuitions.filter(tuition => tuition.approvalStatus === 'approved')
      .length,
    rejected: tuitions.filter(tuition => tuition.approvalStatus === 'rejected')
      .length,
  };

  const filteredTuitions =
    filter === 'all'
      ? tuitions
      : tuitions.filter(tuition => tuition.approvalStatus === filter);

  const filters: { label: string; value: FilterType }[] = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'All Tuitions', value: 'all' },
  ];

  const statCards = [
    {
      label: 'Total Tuitions',
      value: counts.all,
      icon: BookOpen,
      color: 'bg-indigo-50 text-indigo-600',
      description: 'All submitted listings',
    },
    {
      label: 'Pending Review',
      value: counts.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
      description: 'Awaiting approval',
    },
    {
      label: 'Approved',
      value: counts.approved,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
      description: 'Approved listings',
    },
    {
      label: 'Rejected',
      value: counts.rejected,
      icon: XCircle,
      color: 'bg-rose-50 text-rose-600',
      description: 'Rejected listings',
    },
  ];

  const getActiveStatus = (tuition: Tuition) =>
    tuition.isActive ?? tuition.active;

  const statusBadge = (status: Tuition['approvalStatus']) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
        status === 'approved'
          ? 'bg-emerald-50 text-emerald-700'
          : status === 'rejected'
            ? 'bg-rose-50 text-rose-700'
            : 'bg-amber-50 text-amber-700'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );

  const activeBadge = (tuition: Tuition) => {
    const isActive = getActiveStatus(tuition);

    if (isActive === true) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={14} />
          Active
        </span>
      );
    }

    if (isActive === false) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <XCircle size={14} />
          Closed
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
        <CircleHelp size={14} />
        N/A
      </span>
    );
  };

  const createdDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : 'N/A';

  const actionButtons = (tuition: Tuition) => {
    const isUpdating = updatingId === tuition._id;

    return (
      <div className="flex flex-wrap items-center gap-2">
        {tuition.approvalStatus === 'pending' && (
          <>
            <button
              type="button"
              onClick={() => updateStatus(tuition._id, 'approved', 'Approve')}
              disabled={isUpdating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              Approve
            </button>

            <button
              type="button"
              onClick={() => updateStatus(tuition._id, 'rejected', 'Reject')}
              disabled={isUpdating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XCircle size={14} />
              Reject
            </button>
          </>
        )}

        {tuition.approvalStatus === 'approved' && (
          <button
            type="button"
            onClick={() => updateStatus(tuition._id, 'rejected', 'Revoke')}
            disabled={isUpdating}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <XCircle size={14} />
            )}
            Revoke
          </button>
        )}

        {tuition.approvalStatus === 'rejected' && (
          <button
            type="button"
            onClick={() => updateStatus(tuition._id, 'approved', 'Reinstate')}
            disabled={isUpdating}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <CheckCircle2 size={14} />
            )}
            Reinstate
          </button>
        )}
      </div>
    );
  };

  return (
    <DashboardLayout
      role="admin"
      title="Manage Tuitions"
      description="Review, approve, and manage tuition posts."
    >
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-x-hidden pb-8 sm:space-y-6">
        {/* Welcome Header */}
        <section className="relative overflow-hidden rounded-xl bg-linear-to-br from-indigo-700 via-indigo-600 to-violet-600 p-4 text-white shadow-lg shadow-indigo-200/50 sm:rounded-2xl sm:p-6 md:p-8">
          <div className="relative z-10 flex min-w-0 items-start gap-3 sm:items-center sm:gap-5">
            <div className="min-w-0 flex-1">
              <div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
                <Sparkles size={14} className="shrink-0" />
                TUITION MODERATION
              </div>

              <h2 className="break-words text-xl font-bold sm:text-2xl md:text-3xl">
                Manage Tuition Listings
              </h2>

              <p className="mt-2 max-w-xl text-xs leading-5 text-indigo-100 sm:text-sm sm:leading-6">
                Review tuition requests submitted by tutors and keep the
                MentorLagbe platform reliable for students.
              </p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 sm:h-16 sm:w-16 sm:rounded-2xl">
              <ShieldCheck size={25} className="sm:hidden" />
              <ShieldCheck size={34} className="hidden sm:block" />
            </div>
          </div>

          <div className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full border-[20px] border-white/10 sm:-top-20 sm:h-64 sm:w-64 sm:border-[30px]" />
          <div className="pointer-events-none absolute -right-10 -bottom-28 h-40 w-40 rounded-full bg-violet-400/20 blur-3xl sm:h-56 sm:w-56" />
        </section>

        {/* Tuition Statistics */}
        <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statCards.map(card => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:rounded-2xl sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`rounded-xl p-2.5 sm:p-3 ${card.color}`}>
                    <Icon size={21} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Overview
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-bold text-slate-900 sm:mt-4 sm:text-3xl">
                  {card.value.toLocaleString()}
                </h3>

                <p className="mt-1 font-semibold text-slate-700">
                  {card.label}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {card.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Tuition Moderation */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
          <div className="border-b border-slate-100 p-4 sm:p-6">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">
                  Tuition Moderation
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Review, approve, or reject tuition listings submitted by
                  tutors.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || !userId}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>

            {/* Status Filters */}
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
              {filters.map(item => {
                const active = filter === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilter(item.value)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                      active
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {counts[item.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-3 mt-4 break-words rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:mx-6 sm:mt-5 sm:p-4">
              {error}
            </div>
          )}

          {/* Loading and Content */}
          {isPending || loading ? (
            <div className="flex items-center justify-center px-4 py-16">
              <RefreshCw className="animate-spin text-indigo-600" size={26} />
              <span className="ml-3 text-sm text-slate-500">
                Loading tuition posts...
              </span>
            </div>
          ) : !userId ? (
            <div className="px-4 py-16 text-center">
              <ShieldCheck className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 font-semibold text-slate-800">
                Sign in required
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Please sign in to access tuition management.
              </p>
            </div>
          ) : filteredTuitions.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <BookOpen className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 font-semibold text-slate-800">
                No tuition posts found.
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                No {filter === 'all' ? '' : filter} tuition posts available.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Tuition Cards */}
              <div className="grid min-w-0 grid-cols-1 gap-3 p-3 md:hidden">
                {filteredTuitions.map(tuition => (
                  <article
                    key={tuition._id}
                    className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words text-base font-bold text-slate-900">
                        {tuition.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {tuition.mode?.toLowerCase() === 'online' ? (
                          <span className="inline-flex items-center gap-1">
                            <Monitor size={13} />
                            Online
                          </span>
                        ) : tuition.mode?.toLowerCase() === 'offline' ? (
                          <span className="inline-flex items-center gap-1 break-words">
                            <MapPin size={13} className="shrink-0" />
                            {tuition.location || 'Location not specified'}
                          </span>
                        ) : (
                          <span>Mode not specified</span>
                        )}

                        {tuition.classLevel && (
                          <span className="rounded-md bg-indigo-50 px-2 py-1 font-medium text-indigo-600">
                            {tuition.classLevel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                        {tuition.subject || 'N/A'}
                      </span>

                      {statusBadge(tuition.approvalStatus)}
                    </div>

                    <div className="grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 text-sm min-[380px]:grid-cols-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <GraduationCap
                          size={17}
                          className="mt-0.5 shrink-0 text-indigo-600"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Tutor</p>
                          <p className="break-words font-semibold text-slate-800">
                            {tuition.tutorName || 'Tutor'}
                          </p>
                          <p className="break-all text-xs text-slate-500">
                            {tuition.tutorEmail || 'Email unavailable'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Wallet
                          size={17}
                          className="mt-0.5 shrink-0 text-indigo-600"
                        />
                        <div>
                          <p className="text-xs text-slate-400">Monthly Fee</p>
                          <p className="font-bold text-slate-800">
                            ৳{(tuition.monthlyFee ?? 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {activeBadge(tuition)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays
                          size={14}
                          className="shrink-0 text-slate-400"
                        />
                        {createdDate(tuition.createdAt)}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <p className="mb-2 text-xs font-semibold text-slate-600">
                        Admin Actions
                      </p>
                      {actionButtons(tuition)}
                    </div>
                  </article>
                ))}
              </div>

              {/* Tablet and Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-4 font-semibold lg:px-4">Title</th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Subject
                      </th>
                      <th className="px-3 py-4 font-semibold lg:px-4">Tutor</th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Monthly Fee
                      </th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Approval Status
                      </th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Active
                      </th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Created Date
                      </th>
                      <th className="px-3 py-4 font-semibold lg:px-4">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredTuitions.map(tuition => (
                      <tr
                        key={tuition._id}
                        className="transition hover:bg-indigo-50/30"
                      >
                        <td className="max-w-[220px] px-3 py-4 lg:px-4">
                          <p className="break-words font-semibold text-slate-900">
                            {tuition.title}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            {tuition.mode?.toLowerCase() === 'online' ? (
                              <span className="inline-flex items-center gap-1">
                                <Monitor size={13} />
                                Online
                              </span>
                            ) : tuition.mode?.toLowerCase() === 'offline' ? (
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={13} />
                                {tuition.location || 'Location not specified'}
                              </span>
                            ) : (
                              <span>Mode not specified</span>
                            )}

                            {tuition.classLevel && (
                              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-600">
                                {tuition.classLevel}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-4 lg:px-4">
                          <span className="inline-block rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                            {tuition.subject || 'N/A'}
                          </span>
                        </td>

                        <td className="px-3 py-4 lg:px-4">
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                              <GraduationCap size={17} />
                            </div>

                            <div className="min-w-0">
                              <p className="break-words font-semibold text-slate-800">
                                {tuition.tutorName || 'Tutor'}
                              </p>
                              <p className="max-w-[150px] break-all text-xs text-slate-400">
                                {tuition.tutorEmail || 'Email unavailable'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 lg:px-4">
                          <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                            <Wallet size={14} className="text-indigo-500" />৳
                            {(tuition.monthlyFee ?? 0).toLocaleString()}
                          </span>
                        </td>

                        <td className="px-3 py-4 lg:px-4">
                          {statusBadge(tuition.approvalStatus)}
                        </td>

                        <td className="px-3 py-4 lg:px-4">
                          {activeBadge(tuition)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500 lg:px-4">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              size={14}
                              className="text-slate-400"
                            />
                            {createdDate(tuition.createdAt)}
                          </span>
                        </td>

                        <td className="px-3 py-4 lg:px-4">
                          {actionButtons(tuition)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
