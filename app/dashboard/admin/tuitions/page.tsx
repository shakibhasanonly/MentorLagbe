'use client';

import { useCallback, useEffect, useState } from 'react';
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

export default function ManageTuitionsPage() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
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
  ) => {
    const action = status === 'approved' ? 'approve' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this tuition?`,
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
        throw new Error(result.message || `Failed to ${action} tuition.`);
      }

      toast.success(`Tuition ${status} successfully!`);

      await fetchTuitions();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong.';

      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTuitions =
    filter === 'all'
      ? tuitions
      : tuitions.filter(tuition => tuition.approvalStatus === filter);

  const counts = {
    all: tuitions.length,
    pending: tuitions.filter(tuition => tuition.approvalStatus === 'pending')
      .length,
    approved: tuitions.filter(tuition => tuition.approvalStatus === 'approved')
      .length,
    rejected: tuitions.filter(tuition => tuition.approvalStatus === 'rejected')
      .length,
  };

  return (
    <DashboardLayout
      role="admin"
      title="Manage Tuitions"
      description="Review, approve, and manage tuition posts."
    >
      <div className="space-y-6">
        {/* Statistics */}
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

        {/* Heading and Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              All Tuition Posts
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review tuition posts submitted by tutors.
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

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {status} ({counts[status]})
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {isPending || loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Loading tuition posts...
          </div>
        ) : !userId ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500">
            Please sign in to access tuition management.
          </div>
        ) : filteredTuitions.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <h3 className="font-semibold text-gray-700">
              No tuition posts found.
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Tuition posts will appear here when tutors submit them.
            </p>
          </div>
        ) : (
          /* Tuition List */
          <div className="space-y-5">
            {filteredTuitions.map(tuition => (
              <div
                key={tuition._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-5 p-5 md:flex-row">
                  {tuition.bannerImage && (
                    <img
                      src={tuition.bannerImage}
                      alt={tuition.title}
                      className="h-44 w-full rounded-lg object-cover md:w-56"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    {/* Title and Status */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {tuition.title}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          tuition.approvalStatus === 'approved'
                            ? 'bg-green-100 text-green-700'
                            : tuition.approvalStatus === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {tuition.approvalStatus}
                      </span>

                      {(tuition.active === false ||
                        tuition.isActive === false) && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          Inactive
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className="mt-2 text-sm text-gray-600">
                      {tuition.description || 'No description provided.'}
                    </p>

                    {/* Tuition Information */}
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                      <p>
                        <span className="text-gray-500">Subject:</span>{' '}
                        <strong>{tuition.subject || 'N/A'}</strong>
                      </p>

                      <p>
                        <span className="text-gray-500">Class:</span>{' '}
                        <strong>{tuition.classLevel || 'N/A'}</strong>
                      </p>

                      <p>
                        <span className="text-gray-500">Mode:</span>{' '}
                        <strong>{tuition.mode || 'N/A'}</strong>
                      </p>

                      <p>
                        <span className="text-gray-500">Location:</span>{' '}
                        <strong>{tuition.location || 'N/A'}</strong>
                      </p>

                      <p>
                        <span className="text-gray-500">Monthly Fee:</span>{' '}
                        <strong>৳{tuition.monthlyFee ?? 0}</strong>
                      </p>

                      <p>
                        <span className="text-gray-500">Days/Week:</span>{' '}
                        <strong>{tuition.daysPerWeek ?? 'N/A'}</strong>
                      </p>
                    </div>

                    {/* Tutor Information */}
                    <div className="mt-4 border-t border-gray-100 pt-3 text-sm">
                      <p className="text-gray-500">Posted by</p>

                      <p className="font-medium text-gray-800">
                        {tuition.tutorName || 'Tutor'}
                      </p>

                      {tuition.tutorEmail && (
                        <p className="text-gray-500">{tuition.tutorEmail}</p>
                      )}

                      {tuition.createdAt && (
                        <p className="mt-1 text-xs text-gray-400">
                          Posted:{' '}
                          {new Date(tuition.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {/* Admin Actions */}
                    {tuition.approvalStatus === 'pending' && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() => updateStatus(tuition._id, 'approved')}
                          disabled={updatingId === tuition._id}
                          className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === tuition._id
                            ? 'Updating...'
                            : 'Approve'}
                        </button>

                        <button
                          onClick={() => updateStatus(tuition._id, 'rejected')}
                          disabled={updatingId === tuition._id}
                          className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === tuition._id
                            ? 'Updating...'
                            : 'Reject'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
