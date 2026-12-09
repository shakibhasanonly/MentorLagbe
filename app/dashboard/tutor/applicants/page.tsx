'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import {
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  GraduationCap,
  CalendarDays,
  BookOpen,
} from 'lucide-react';

type Application = {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote: string;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: string;
};

export default function TutorApplicantsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  // Fetch applicants
  useEffect(() => {
    if (sessionLoading || !session || session.user.role !== 'tutor') {
      return;
    }

    let isMounted = true;

    const fetchApplicants = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error('Please sign in again.');
        }

        const response = await fetch(`${apiUrl}/tutor/applicants`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load applicants');
        }

        if (isMounted) {
          setApplications(result.data || []);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load applicants',
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchApplicants();

    return () => {
      isMounted = false;
    };
  }, [session, sessionLoading, apiUrl]);

  // Update application status
  const updateStatus = async (
    applicationId: string,
    status: 'accepted' | 'rejected',
  ) => {
    try {
      setUpdatingId(applicationId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Please sign in again.');
      }

      const response = await fetch(
        `${apiUrl}/tutor/applicants/${applicationId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Could not update application');
      }

      setApplications(previous =>
        previous.map(application =>
          application._id === applicationId
            ? { ...application, status }
            : application,
        ),
      );

      toast.success(
        result.message ||
          (status === 'accepted'
            ? 'Application accepted successfully!'
            : 'Application rejected successfully!'),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Loading state
  if (sessionLoading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading applicants...
        </p>
      </div>
    );
  }

  // Authentication check
  if (!session) {
    return (
      <div className="mx-auto my-8 max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">Sign In Required</h2>
        <p className="mt-2 text-sm text-slate-500">
          Please sign in to view your applicants.
        </p>
        <Link
          href="/sign-in"
          className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // Tutor role check
  if (session.user.role !== 'tutor') {
    return (
      <div className="mx-auto my-8 max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="mt-2 text-sm text-slate-500">
          This page is available to tutors only.
        </p>
      </div>
    );
  }

  // Data loading
  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading applicants...
        </p>
      </div>
    );
  }

  // Statistics
  const pendingCount = applications.filter(
    item => item.status === 'pending',
  ).length;

  const acceptedCount = applications.filter(
    item => item.status === 'accepted',
  ).length;

  const rejectedCount = applications.filter(
    item => item.status === 'rejected',
  ).length;

  const stats = [
    {
      label: 'Total Applicants',
      value: applications.length,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending',
      value: pendingCount,
      icon: Clock3,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Accepted',
      value: acceptedCount,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected',
      value: rejectedCount,
      icon: XCircle,
      color: 'bg-rose-50 text-rose-600',
    },
  ];

  // Status badge
  const statusStyle = (status: Application['status']) => {
    if (status === 'pending') {
      return 'border-amber-200 bg-amber-50 text-amber-700';
    }

    if (status === 'accepted') {
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    }

    return 'border-rose-200 bg-rose-50 text-rose-700';
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-3 py-5 sm:px-5 sm:py-6 lg:px-8">
      {/* Page Header */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-6 text-white shadow-sm sm:px-7">
        <p className="text-sm font-medium text-indigo-100">Tutor Dashboard</p>

        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Manage Applicants
            </h1>
            <p className="mt-2 text-sm text-indigo-100">
              Review and manage your student applications.
            </p>
          </div>

          <span className="w-fit rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold">
            {applications.length} Applications
          </span>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
            >
              <div className={`rounded-lg p-2.5 ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Student Applications */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Student Applications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review student details and manage applications.
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            {applications.length} applicants found
          </span>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <Users size={38} className="mx-auto text-indigo-500" />

            <h3 className="mt-3 text-lg font-bold text-slate-900">
              No Applicants Yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Student applications will appear here.
            </p>

            <Link
              href="/dashboard/tutor/my-tuitions"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <BookOpen size={17} />
              View My Tuitions
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200">
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Student
                      </th>
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Contact
                      </th>
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Tuition
                      </th>
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Schedule & Note
                      </th>
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Status
                      </th>
                      <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {applications.map(application => (
                      <tr
                        key={application._id}
                        className="transition hover:bg-indigo-50/30"
                      >
                        <td className="px-4 py-5 align-top">
                          <p className="font-semibold text-slate-900">
                            {application.studentName}
                          </p>
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                            <CalendarDays size={14} />
                            {new Date(application.appliedAt).toLocaleDateString(
                              'en-GB',
                            )}
                          </p>
                        </td>

                        <td className="px-4 py-5 align-top">
                          <p className="flex items-center gap-2 break-all text-sm text-slate-600">
                            <Mail
                              size={15}
                              className="shrink-0 text-indigo-500"
                            />
                            {application.studentEmail}
                          </p>
                          <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                            <Phone
                              size={15}
                              className="shrink-0 text-indigo-500"
                            />
                            {application.studentPhone || 'Not provided'}
                          </p>
                        </td>

                        <td className="px-4 py-5 align-top">
                          <p className="font-semibold text-slate-800">
                            {application.tuitionTitle}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {application.subject}
                          </p>
                          <p className="mt-2 text-sm font-bold text-indigo-600">
                            ৳{application.monthlyFee}/month
                          </p>
                        </td>

                        <td className="max-w-[220px] px-4 py-5 align-top">
                          <p className="flex items-start gap-2 text-sm text-slate-600">
                            <GraduationCap
                              size={16}
                              className="mt-0.5 shrink-0 text-indigo-500"
                            />
                            {application.preferredSchedule || 'Not specified'}
                          </p>

                          {application.studentNote && (
                            <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">
                              <span className="font-semibold text-slate-700">
                                Note:{' '}
                              </span>
                              {application.studentNote}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-5 align-top">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle(application.status)}`}
                          >
                            {application.status}
                          </span>
                        </td>

                        <td className="px-4 py-5 align-top">
                          {application.status === 'pending' ? (
                            <div className="flex flex-col gap-2">
                              <button
                                type="button"
                                disabled={updatingId === application._id}
                                onClick={() =>
                                  updateStatus(application._id, 'accepted')
                                }
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingId === application._id
                                  ? 'Updating...'
                                  : 'Accept'}
                              </button>

                              <button
                                type="button"
                                disabled={updatingId === application._id}
                                onClick={() =>
                                  updateStatus(application._id, 'rejected')
                                }
                                className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-slate-500">
                              Responded
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                <p className="text-xs text-slate-500">
                  Showing {applications.length} student application(s).
                </p>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="flex flex-col gap-4 md:hidden">
              {applications.map(application => (
                <article
                  key={application._id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  {/* Name and Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words text-base font-bold text-slate-900">
                        {application.studentName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {application.subject}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(application.status)}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  {/* Tuition */}
                  <div className="mt-4 rounded-lg bg-indigo-50/70 p-3">
                    <p className="text-xs font-medium text-indigo-500">
                      Applied for
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                      {application.tuitionTitle}
                    </p>
                    <p className="mt-2 text-sm font-bold text-indigo-600">
                      ৳{application.monthlyFee}/month
                    </p>
                  </div>

                  {/* Contact */}
                  <div className="mt-4 space-y-3">
                    <p className="flex items-start gap-2 break-all text-sm text-slate-600">
                      <Mail
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-500"
                      />
                      {application.studentEmail}
                    </p>

                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone size={16} className="shrink-0 text-indigo-500" />
                      {application.studentPhone || 'Not provided'}
                    </p>

                    <p className="flex items-start gap-2 text-sm text-slate-600">
                      <GraduationCap
                        size={17}
                        className="mt-0.5 shrink-0 text-indigo-500"
                      />
                      {application.preferredSchedule || 'Not specified'}
                    </p>
                  </div>

                  {/* Student Note */}
                  {application.studentNote && (
                    <div className="mt-4 rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-700">
                        Student Note
                      </p>
                      <p className="mt-1 break-words text-sm leading-6 text-slate-600">
                        {application.studentNote}
                      </p>
                    </div>
                  )}

                  {/* Date and Actions */}
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Applied on{' '}
                      {new Date(application.appliedAt).toLocaleDateString(
                        'en-GB',
                      )}
                    </p>

                    {application.status === 'pending' ? (
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={updatingId === application._id}
                          onClick={() =>
                            updateStatus(application._id, 'accepted')
                          }
                          className="rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === application._id
                            ? 'Updating...'
                            : 'Accept'}
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === application._id}
                          onClick={() =>
                            updateStatus(application._id, 'rejected')
                          }
                          className="rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 text-center text-sm font-medium capitalize text-slate-500">
                        Application {application.status}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
