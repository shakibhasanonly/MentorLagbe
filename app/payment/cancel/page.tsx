import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-10">
        <XCircle className="mx-auto mb-6 h-16 w-16 text-amber-500" />

        <h1 className="text-3xl font-bold text-slate-900">Payment Cancelled</h1>

        <p className="mt-3 text-slate-600">
          Your checkout was cancelled. No payment has been completed. You can
          return to pricing and try again whenever you are ready.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/pricing"
            className="flex-1 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Pricing
          </Link>

          <Link
            href="/dashboard"
            className="flex-1 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
