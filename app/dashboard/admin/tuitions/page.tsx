'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  CircleHelp,
  MapPin,
  Monitor,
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

  return (
    <DashboardLayout
      role="admin"
      title="Manage Tuitions"
      description="Review, approve, and manage tuition posts."
    >
      <div className="space-y-6">
        {/* Tuition Statistics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Total Tuitions', value: counts.all },
            { label: 'Pending', value: counts.pending },
            { label: 'Approved', value: counts.approved },
            { label: 'Rejected', value: counts.rejected },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Tuition Moderation
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review, approve, or reject tuition listings submitted by tutors.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4">
          {filters.map(item => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === item.value
                  ? 'bg-blue-600 text-white'
                  : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item.label} ({counts[item.value]})
            </button>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading and Content */}
        {isPending ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading tuition posts...
          </div>
        ) : !userId ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Please sign in to access tuition management.
          </div>
        ) : loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading tuition posts...
          </div>
        ) : filteredTuitions.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <h3 className="font-semibold text-gray-700">
              No tuition posts found.
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              No {filter === 'all' ? '' : filter} tuition posts available.
            </p>
          </div>
        ) : (
          /* Tuition Table */
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Title</th>
                    <th className="px-5 py-4">Subject</th>
                    <th className="px-5 py-4">Tutor</th>
                    <th className="px-5 py-4">Monthly Fee</th>
                    <th className="px-5 py-4">Approval Status</th>
                    <th className="px-5 py-4">Active</th>
                    <th className="px-5 py-4">Created Date</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredTuitions.map(tuition => {
                    const isActive = tuition.isActive ?? tuition.active;
                    const mode = tuition.mode?.toLowerCase();

                    return (
                      <tr
                        key={tuition._id}
                        className="transition hover:bg-gray-50"
                      >
                        {/* Title, Location and Mode */}
                        <td className="max-w-[260px] px-5 py-4">
                          <p className="truncate font-semibold text-gray-900">
                            {tuition.title}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                            {mode === 'online' ? (
                              <span className="inline-flex items-center gap-1">
                                <Monitor size={13} />
                                Online
                              </span>
                            ) : mode === 'offline' ? (
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={13} />
                                {tuition.location || 'Location not specified'}
                              </span>
                            ) : mode === 'both' ? (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <Monitor size={13} />
                                  Online
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin size={13} />
                                  {tuition.location || 'Location not specified'}
                                </span>
                              </>
                            ) : (
                              <span>Mode not specified</span>
                            )}
                          </div>
                        </td>

                        {/* Subject */}
                        <td className="px-5 py-4">
                          <span className="inline-block rounded-md bg-teal-50 px-2 py-1 text-xs font-medium text-teal-700">
                            {tuition.subject || 'N/A'}
                          </span>
                        </td>

                        {/* Tutor */}
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">
                            {tuition.tutorName || 'Tutor'}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {tuition.tutorEmail || 'Email unavailable'}
                          </p>
                        </td>

                        {/* Monthly Fee */}
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                          ৳{(tuition.monthlyFee ?? 0).toLocaleString()}
                        </td>

                        {/* Approval Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                              tuition.approvalStatus === 'approved'
                                ? 'bg-green-50 text-green-700'
                                : tuition.approvalStatus === 'rejected'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-yellow-50 text-yellow-700'
                            }`}
                          >
                            ● {tuition.approvalStatus}
                          </span>
                        </td>

                        {/* Active Status with Icon */}
                        <td className="whitespace-nowrap px-5 py-4">
                          {isActive === true ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              <CheckCircle2 size={14} />
                              Active
                            </span>
                          ) : isActive === false ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                              <XCircle size={14} />
                              Closed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                              <CircleHelp size={14} />
                              N/A
                            </span>
                          )}
                        </td>

                        {/* Created Date */}
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                          {tuition.createdAt
                            ? new Date(tuition.createdAt).toLocaleDateString(
                                'en-US',
                                {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                },
                              )
                            : 'N/A'}
                        </td>

                        {/* Admin Actions */}
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            {tuition.approvalStatus === 'pending' && (
                              <>
                                <button
                                  onClick={() =>
                                    updateStatus(
                                      tuition._id,
                                      'approved',
                                      'Approve',
                                    )
                                  }
                                  disabled={updatingId === tuition._id}
                                  className="font-semibold text-green-700 hover:text-green-900 disabled:opacity-50"
                                >
                                  Approve
                                </button>

                                <button
                                  onClick={() =>
                                    updateStatus(
                                      tuition._id,
                                      'rejected',
                                      'Reject',
                                    )
                                  }
                                  disabled={updatingId === tuition._id}
                                  className="font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {tuition.approvalStatus === 'approved' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    tuition._id,
                                    'rejected',
                                    'Revoke',
                                  )
                                }
                                disabled={updatingId === tuition._id}
                                className="font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                              >
                                {updatingId === tuition._id
                                  ? 'Updating...'
                                  : 'Revoke'}
                              </button>
                            )}

                            {tuition.approvalStatus === 'rejected' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    tuition._id,
                                    'approved',
                                    'Reinstate',
                                  )
                                }
                                disabled={updatingId === tuition._id}
                                className="font-semibold text-green-700 hover:text-green-900 disabled:opacity-50"
                              >
                                {updatingId === tuition._id
                                  ? 'Updating...'
                                  : 'Reinstate'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
