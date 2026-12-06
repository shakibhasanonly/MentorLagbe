import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F5FA] px-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-12">
        <p className="text-7xl font-extrabold text-blue-600">404</p>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Page Not Found!
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          Sorry, the page you are looking for does not exist or may have been
          moved.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          ← Back Home
        </Link>
      </div>
    </main>
  );
}
