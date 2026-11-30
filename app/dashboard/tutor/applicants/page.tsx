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
    if (sessionLoading) return;

    if (!session || session.user.role !== 'tutor') {
      setLoading(false);
      return;
    }

    const fetchApplicants = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            'Authentication token not found. Please sign in again.',
          );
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

        setApplications(result.data || []);
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : 'Failed to load applicants',
        );
        setMessageSuccess(false);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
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
        throw new Error('Please sign in again');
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

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="font-medium text-[#173B57]">Loading applicants...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-[#173B57]">Sign In Required</h1>
        <p className="mt-2 text-gray-600">
          Please sign in to view your applicants.
        </p>
        <Link
          href="/sign-in"
          className="mt-5 inline-block rounded-lg bg-[#173B57] px-6 py-3 font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (session.user.role !== 'tutor') {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-[#173B57]">Access Restricted</h1>
        <p className="mt-2 text-gray-600">
          This page is available to tutors only.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B57] sm:text-3xl">
          Manage Applicants
        </h1>
        <p className="mt-2 text-gray-600">
          View students who applied to your tuition posts and manage their
          applications.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E2EAF1] bg-white p-5">
          <p className="text-sm text-gray-500">Total Applicants</p>
          <p className="mt-2 text-3xl font-bold text-[#173B57]">
            {applications.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EAF1] bg-white p-5">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {applications.filter(item => item.status === 'pending').length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2EAF1] bg-white p-5">
          <p className="text-sm text-gray-500">Accepted</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {applications.filter(item => item.status === 'accepted').length}
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-lg p-4 text-sm ${
            messageSuccess
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-[#E2EAF1] bg-white px-6 py-14 text-center">
          <h2 className="text-xl font-bold text-[#173B57]">
            No Applicants Yet
          </h2>
          <p className="mt-2 text-gray-600">
            When students apply to your approved tuition posts, their
            applications will appear here.
          </p>
          <Link
            href="/dashboard/tutor/my-tuitions"
            className="mt-5 inline-block font-semibold text-[#D18A45] hover:underline"
          >
            View My Tuitions
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {applications.map(application => (
            <article
              key={application._id}
              className="rounded-2xl border border-[#E2EAF1] bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#D18A45]">
                    {application.subject}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#173B57]">
                    {application.tuitionTitle}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Monthly Fee: ৳{application.monthlyFee}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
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

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Student Name
                  </p>
                  <p className="mt-1 font-semibold text-[#173B57]">
                    {application.studentName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-gray-700">
                    {application.studentEmail}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Phone Number
                  </p>
                  <p className="mt-1 text-gray-700">
                    {application.studentPhone}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Preferred Schedule
                  </p>
                  <p className="mt-1 text-gray-700">
                    {application.preferredSchedule}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#F7F9FC] p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Student Learning Note
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {application.studentNote}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-gray-500">
                  Applied on:{' '}
                  {new Date(application.appliedAt).toLocaleDateString('en-GB')}
                </p>

                {application.status === 'pending' && (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={updatingId === application._id}
                      onClick={() => updateStatus(application._id, 'accepted')}
                      className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      {updatingId === application._id
                        ? 'Updating...'
                        : 'Accept'}
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === application._id}
                      onClick={() => updateStatus(application._id, 'rejected')}
                      className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      {updatingId === application._id
                        ? 'Updating...'
                        : 'Reject'}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
