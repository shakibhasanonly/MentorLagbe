'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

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
  const [message, setMessage] = useState('');
  const [messageSuccess, setMessageSuccess] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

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
          setMessage(
            error instanceof Error
              ? error.message
              : 'Failed to load applicants',
          );
          setMessageSuccess(false);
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

  const updateStatus = async (
    applicationId: string,
    status: 'accepted' | 'rejected',
  ) => {
    try {
      setUpdatingId(applicationId);
      setMessage('');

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

      setMessage(result.message || 'Application status updated successfully');
      setMessageSuccess(true);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
      setMessageSuccess(false);
    } finally {
      setUpdatingId(null);
    }
  };

  if (sessionLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <p className="text-base font-medium text-[#173B57]">
          Loading applicants...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto my-8 max-w-xl rounded-2xl border border-[#E2EAF1] bg-white p-8 text-center shadow-sm sm:p-12">
        <h1 className="text-2xl font-bold text-[#173B57]">Sign In Required</h1>
        <p className="mt-4 leading-7 text-gray-600">
          Please sign in to view your applicants.
        </p>
        <Link
          href="/sign-in"
          className="mt-7 inline-flex rounded-xl bg-[#173B57] px-7 py-3 font-semibold text-white transition hover:bg-[#285879]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (session.user.role !== 'tutor') {
    return (
      <div className="mx-auto my-8 max-w-xl rounded-2xl border border-[#E2EAF1] bg-white p-8 text-center shadow-sm sm:p-12">
        <h1 className="text-2xl font-bold text-[#173B57]">Access Restricted</h1>
        <p className="mt-4 leading-7 text-gray-600">
          This page is available to tutors only.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <p className="text-base font-medium text-[#173B57]">
          Loading applicants...
        </p>
      </div>
    );
  }

  const pendingCount = applications.filter(
    item => item.status === 'pending',
  ).length;

  const acceptedCount = applications.filter(
    item => item.status === 'accepted',
  ).length;

  const rejectedCount = applications.filter(
    item => item.status === 'rejected',
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Page Header */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#173B57] to-[#285879] px-6 py-9 text-white shadow-md sm:px-9 sm:py-11 lg:px-12">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-300 sm:text-sm">
          Tutor Dashboard
        </p>

        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          Manage Applicants
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
          View students who applied to your tuition posts, review their
          information, and manage their applications from one place.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2EAF1] bg-white p-6 shadow-sm sm:p-7">
          <p className="text-sm font-medium text-gray-500">Total Applicants</p>
          <p className="mt-4 text-4xl font-bold text-[#173B57]">
            {applications.length}
          </p>
          <p className="mt-3 text-xs text-gray-400">
            All applications received
          </p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm sm:p-7">
          <p className="text-sm font-medium text-gray-500">Pending</p>
          <p className="mt-4 text-4xl font-bold text-amber-600">
            {pendingCount}
          </p>
          <p className="mt-3 text-xs text-gray-400">Waiting for your review</p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-7">
          <p className="text-sm font-medium text-gray-500">Accepted</p>
          <p className="mt-4 text-4xl font-bold text-green-600">
            {acceptedCount}
          </p>
          <p className="mt-3 text-xs text-gray-400">Successfully accepted</p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:p-7">
          <p className="text-sm font-medium text-gray-500">Rejected</p>
          <p className="mt-4 text-4xl font-bold text-red-600">
            {rejectedCount}
          </p>
          <p className="mt-3 text-xs text-gray-400">Applications declined</p>
        </div>
      </section>

      {/* Success / Error Message */}
      {message && (
        <div
          className={`rounded-xl border px-5 py-4 text-sm leading-6 ${
            messageSuccess
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      {/* Applicants Section */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#173B57]">
              All Applications
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Review applicant details and update their application status.
            </p>
          </div>

          <span className="text-sm font-medium text-gray-500">
            {applications.length} application(s)
          </span>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C9D7E2] bg-white px-6 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EDF3F8] text-4xl">
              👨‍🎓
            </div>

            <h3 className="mt-7 text-xl font-bold text-[#173B57]">
              No Applicants Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-600">
              When students apply to your approved tuition posts, their
              applications will appear here.
            </p>

            <Link
              href="/dashboard/tutor/my-tuitions"
              className="mt-7 inline-flex rounded-xl bg-[#173B57] px-7 py-3 font-semibold text-white transition hover:bg-[#285879]"
            >
              View My Tuitions
            </Link>
          </div>
        ) : (
          <div className="space-y-7">
            {applications.map(application => (
              <article
                key={application._id}
                className="overflow-hidden rounded-2xl border border-[#E2EAF1] bg-white shadow-sm transition duration-200 hover:shadow-md"
              >
                {/* Tuition Header */}
                <div className="flex flex-col gap-5 border-b border-gray-100 bg-[#FAFCFE] px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                  <div className="min-w-0 space-y-3">
                    <span className="inline-block rounded-md bg-[#FFF4E8] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#C47B32]">
                      {application.subject}
                    </span>

                    <h3 className="break-words text-xl font-bold leading-snug text-[#173B57] sm:text-2xl">
                      {application.tuitionTitle}
                    </h3>

                    <p className="text-sm text-gray-600">
                      Monthly Fee:{' '}
                      <span className="font-bold text-[#173B57]">
                        ৳{application.monthlyFee}
                      </span>
                    </p>
                  </div>

                  <span
                    className={`inline-flex w-fit shrink-0 rounded-full px-5 py-2.5 text-xs font-bold capitalize ${
                      application.status === 'accepted'
                        ? 'bg-green-100 text-green-700'
                        : application.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {application.status}
                  </span>
                </div>

                {/* Card Content */}
                <div className="space-y-7 px-6 py-7 sm:px-8 sm:py-9">
                  {/* Student Details */}
                  <div>
                    <h4 className="mb-5 text-base font-bold text-[#173B57]">
                      Student Information
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
                      <div className="rounded-xl border border-[#E8EEF3] bg-[#F8FAFC] p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Student Name
                        </p>
                        <p className="mt-3 break-words text-base font-semibold leading-6 text-[#173B57]">
                          {application.studentName}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#E8EEF3] bg-[#F8FAFC] p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Email Address
                        </p>
                        <p className="mt-3 break-all text-sm font-medium leading-6 text-gray-700">
                          {application.studentEmail}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#E8EEF3] bg-[#F8FAFC] p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Phone Number
                        </p>
                        <p className="mt-3 break-words text-base font-medium leading-6 text-gray-700">
                          {application.studentPhone || 'Not provided'}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#E8EEF3] bg-[#F8FAFC] p-5">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Preferred Schedule
                        </p>
                        <p className="mt-3 break-words text-base font-medium leading-6 text-gray-700">
                          {application.preferredSchedule || 'Not specified'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Student Note */}
                  <div className="rounded-xl border border-[#E2EAF1] bg-white p-5 sm:p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500">
                      Student Learning Note
                    </h4>

                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {application.studentNote ||
                        'No additional note provided.'}
                    </p>
                  </div>

                  {/* Application Footer */}
                  <div className="flex flex-col gap-5 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Application Date
                      </p>
                      <p className="mt-2 text-sm font-medium text-gray-600">
                        {new Date(application.appliedAt).toLocaleDateString(
                          'en-GB',
                        )}
                      </p>
                    </div>

                    {application.status === 'pending' ? (
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          disabled={updatingId === application._id}
                          onClick={() =>
                            updateStatus(application._id, 'accepted')
                          }
                          className="min-w-40 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {updatingId === application._id
                            ? 'Updating...'
                            : 'Accept Application'}
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === application._id}
                          onClick={() =>
                            updateStatus(application._id, 'rejected')
                          }
                          className="min-w-32 rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {updatingId === application._id
                            ? 'Updating...'
                            : 'Reject'}
                        </button>
                      </div>
                    ) : (
                      <p className="rounded-lg bg-gray-50 px-5 py-3 text-sm font-semibold capitalize text-gray-600">
                        Application {application.status}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
