'use client';

import { Suspense, useEffect, useState, FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

type Tuition = {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: string;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage: string;
  description: string;
  tutorName: string;
  tutorEmail: string;
  createdAt: string;
};

function TuitionDetailsContent() {
  const params = useParams<{ id: string }>();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [tuition, setTuition] = useState<Tuition | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [studentPhone, setStudentPhone] = useState('');
  const [preferredSchedule, setPreferredSchedule] = useState('');
  const [studentNote, setStudentNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchTuition = async () => {
      try {
        setLoading(true);
        setPageError('');

        const response = await fetch(`${apiUrl}/tuitions/${params.id}`, {
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Tuition not found');
        }

        setTuition(result.data || null);
      } catch (error) {
        setPageError(
          error instanceof Error
            ? error.message
            : 'Failed to load tuition details',
        );
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchTuition();
    }
  }, [params.id, apiUrl]);

  const handleApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitting(true);
    setApplicationMessage('');
    setApplicationSuccess(false);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Please sign in again to continue');
      }

      const response = await fetch(`${apiUrl}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tuitionId: tuition?._id,
          studentPhone,
          preferredSchedule,
          studentNote,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Application failed');
      }

      setApplicationSuccess(true);
      setApplicationMessage(result.message);
      setStudentPhone('');
      setPreferredSchedule('');
      setStudentNote('');
    } catch (error) {
      setApplicationSuccess(false);
      setApplicationMessage(
        error instanceof Error ? error.message : 'Something went wrong',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || sessionLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
        <p className="font-medium text-[#173B57]">Loading tuition details...</p>
      </div>
    );
  }

  if (!tuition || pageError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-5">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#173B57]">
            Tuition Not Found
          </h1>

          <p className="mt-3 text-gray-600">
            {pageError ||
              'This tuition may have been removed or is no longer available.'}
          </p>

          <Link
            href="/tuitions"
            className="mt-6 inline-block rounded-lg bg-[#173B57] px-6 py-3 font-semibold text-white hover:bg-[#245675]"
          >
            Browse Tuitions
          </Link>
        </div>
      </main>
    );
  }

  const userRole = session?.user?.role;
  const isStudent = userRole === 'student';
  const isLoggedIn = Boolean(session?.user);

  return (
    <main className="min-h-screen bg-[#F7F9FC] px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/tuitions"
          className="mb-6 inline-block text-sm font-semibold text-[#173B57] hover:text-[#D18A45]"
        >
          ← Back to Tuitions
        </Link>

        <article className="overflow-hidden rounded-2xl border border-[#E2EAF1] bg-white shadow-sm">
          {tuition.bannerImage && (
            <div className="h-64 overflow-hidden bg-gray-100 sm:h-80">
              <img
                src={tuition.bannerImage}
                alt={tuition.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#FFF3E7] px-3 py-1 text-sm font-semibold text-[#B87332]">
                {tuition.subject}
              </span>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                {tuition.mode}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-[#173B57] sm:text-4xl">
              {tuition.title}
            </h1>

            <p className="mt-3 text-gray-600">{tuition.description}</p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F7F9FC] p-5">
                <p className="text-sm text-gray-500">Class Level</p>
                <p className="mt-1 font-bold text-[#173B57]">
                  {tuition.classLevel}
                </p>
              </div>

              <div className="rounded-xl bg-[#F7F9FC] p-5">
                <p className="text-sm text-gray-500">Learning Mode</p>
                <p className="mt-1 font-bold text-[#173B57]">{tuition.mode}</p>
              </div>

              <div className="rounded-xl bg-[#F7F9FC] p-5">
                <p className="text-sm text-gray-500">Location</p>
                <p className="mt-1 font-bold text-[#173B57]">
                  {tuition.location}
                </p>
              </div>

              <div className="rounded-xl bg-[#F7F9FC] p-5">
                <p className="text-sm text-gray-500">Days Per Week</p>
                <p className="mt-1 font-bold text-[#173B57]">
                  {tuition.daysPerWeek} Days
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-[#F1DFC9] bg-[#FFFAF5] p-6">
              <p className="text-sm text-gray-500">Monthly Tuition Fee</p>
              <p className="mt-2 text-3xl font-bold text-[#D18A45]">
                ৳{tuition.monthlyFee}
              </p>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-7">
              <h2 className="text-xl font-bold text-[#173B57]">
                Tutor Information
              </h2>

              <div className="mt-4 rounded-xl bg-[#F7F9FC] p-5">
                <p className="font-semibold text-[#173B57]">
                  {tuition.tutorName}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {tuition.tutorEmail}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <p className="text-sm text-gray-500">
                Posted on:{' '}
                {new Date(tuition.createdAt).toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>
        </article>

        {/* Student Application Form */}
        <section className="mt-10 rounded-2xl border border-[#E2EAF1] bg-white p-6 shadow-sm sm:p-10">
          <h2 className="text-2xl font-bold text-[#173B57]">
            Apply for This Tuition
          </h2>

          <p className="mt-2 text-gray-600">
            Submit your information to apply for this tuition.
          </p>

          {!isLoggedIn && (
            <div className="mt-6 rounded-xl bg-[#FFF3E7] p-5 text-[#8A5528]">
              Please{' '}
              <Link href="/sign-in" className="font-bold underline">
                sign in
              </Link>{' '}
              as a student to apply for this tuition.
            </div>
          )}

          {isLoggedIn && !isStudent && (
            <div className="mt-6 rounded-xl bg-blue-50 p-5 text-blue-800">
              Only students can apply for tuition opportunities.
            </div>
          )}

          {isStudent && (
            <form onSubmit={handleApplication} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="studentPhone"
                  className="mb-2 block text-sm font-semibold text-[#173B57]"
                >
                  Phone Number
                </label>

                <input
                  id="studentPhone"
                  type="tel"
                  required
                  value={studentPhone}
                  onChange={event => setStudentPhone(event.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full rounded-lg border border-[#DCE5ED] px-4 py-3 outline-none focus:border-[#D18A45]"
                />
              </div>

              <div>
                <label
                  htmlFor="preferredSchedule"
                  className="mb-2 block text-sm font-semibold text-[#173B57]"
                >
                  Preferred Schedule
                </label>

                <input
                  id="preferredSchedule"
                  type="text"
                  required
                  value={preferredSchedule}
                  onChange={event => setPreferredSchedule(event.target.value)}
                  placeholder="Example: Saturday to Wednesday, 5 PM"
                  className="w-full rounded-lg border border-[#DCE5ED] px-4 py-3 outline-none focus:border-[#D18A45]"
                />
              </div>

              <div>
                <label
                  htmlFor="studentNote"
                  className="mb-2 block text-sm font-semibold text-[#173B57]"
                >
                  Learning Note
                </label>

                <textarea
                  id="studentNote"
                  required
                  rows={4}
                  value={studentNote}
                  onChange={event => setStudentNote(event.target.value)}
                  placeholder="Write a short note about your learning requirements..."
                  className="w-full resize-y rounded-lg border border-[#DCE5ED] px-4 py-3 outline-none focus:border-[#D18A45]"
                />
              </div>

              {applicationMessage && (
                <div
                  className={`rounded-lg p-4 text-sm ${
                    applicationSuccess
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {applicationMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#173B57] px-6 py-3 font-semibold text-white transition hover:bg-[#245675] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? 'Submitting...' : 'Apply Now'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default function TuitionDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
          <p className="font-medium text-[#173B57]">
            Loading tuition details...
          </p>
        </div>
      }
    >
      <TuitionDetailsContent />
    </Suspense>
  );
}
