import Link from 'next/link';

export default function Banner() {
  return (
    <section className="overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:px-10 lg:py-24">
        {/* Left Content */}
        <div>
          <span className="inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            Your Learning Journey Starts Here
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-white md:text-6xl">
            Find the Right Tutor.
            <span className="block text-indigo-600 dark:text-indigo-400">
              Build Your Future.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600 dark:text-slate-300">
            MentorLagbe connects students with qualified tutors. Discover
            tuition opportunities, find the right students, and make learning
            easier for everyone.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/tuitions"
              className="rounded-xl bg-indigo-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 dark:shadow-none"
            >
              Browse Tuitions →
            </Link>

            <Link
              href="/sign-up"
              className="rounded-xl border border-gray-300 bg-white px-7 py-3.5 font-semibold text-gray-800 transition hover:border-indigo-600 hover:text-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
            >
              Get Started
            </Link>
          </div>
        </div>

        {/* Right Banner Image */}
        <div className="relative">
          <div
            role="img"
            aria-label="Students studying together and learning"
            className="min-h-[350px] rounded-[2rem] bg-cover bg-center shadow-2xl md:min-h-[480px]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85')",
            }}
          />

          <div className="absolute -bottom-5 -left-4 rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-800 sm:left-5">
            <p className="text-sm font-semibold text-gray-500 dark:text-slate-300">
              Better Learning
            </p>
            <p className="mt-1 text-lg font-bold text-indigo-600 dark:text-indigo-400">
              Learn, Teach & Grow
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
