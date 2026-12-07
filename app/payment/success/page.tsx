'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, LoaderCircle, XCircle } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { data: session, isPending } = authClient.useSession();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading',
  );
  const [message, setMessage] = useState('Verifying your payment...');
  const [planName, setPlanName] = useState('Pro');

  useEffect(() => {
    let cancelled = false;

    const verifyPayment = async () => {
      if (isPending) return;

      if (!session?.user) {
        setStatus('error');
        setMessage('Please sign in to verify your payment.');
        return;
      }

      if (!sessionId) {
        setStatus('error');
        setMessage('Payment session ID was not found.');
        return;
      }

      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error(
            'Authentication token not found. Please sign in again.',
          );
        }

        const response = await fetch(
          `${API_URL}/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.paid) {
          throw new Error(data.message || 'Payment verification failed.');
        }

        if (!cancelled) {
          setPlanName(data.planName || 'Pro');
          setMessage(
            'Your subscription payment has been verified successfully.',
          );
          setStatus('success');
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : 'Something went wrong while verifying your payment.',
          );
          setStatus('error');
        }
      }
    };

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [session, isPending, sessionId]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-10">
        {status === 'loading' && (
          <>
            <LoaderCircle className="mx-auto mb-6 h-16 w-16 animate-spin text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Verifying Payment
            </h1>
            <p className="mt-3 text-slate-600">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="mx-auto mb-6 h-16 w-16 text-green-500" />
            <h1 className="text-3xl font-bold text-slate-900">
              Payment Successful!
            </h1>
            <p className="mt-3 text-slate-600">{message}</p>

            <div className="my-7 rounded-2xl bg-green-50 p-5">
              <p className="text-sm text-green-700">Your upgraded plan</p>
              <p className="mt-1 text-2xl font-bold text-green-800">
                {planName}
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Go to Dashboard
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="mx-auto mb-6 h-16 w-16 text-red-500" />
            <h1 className="text-2xl font-bold text-slate-900">
              Payment Verification Failed
            </h1>
            <p className="mt-3 text-slate-600">{message}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/pricing"
                className="flex-1 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Back to Pricing
              </Link>

              <Link
                href="/dashboard"
                className="flex-1 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
