'use client';

import Link from 'next/link';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F5FA] px-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl">
          ⚠️
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Something Went Wrong!
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          An unexpected error occurred. Please try again or return to the
          homepage.
        </p>

        {error.digest && (
          <p className="mt-3 text-xs text-slate-400">
            Error Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-slate-300 px-7 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
