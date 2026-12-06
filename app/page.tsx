import FeaturedTuitions from '@/components/FeaturedTuitions';
import Banner from '@/components/Banner';
import PopularSubjects from '@/components/PopularSubjects';
import Link from 'next/link';

const features = [
  {
    icon: '🎓',
    title: 'Qualified Tutors',
    description:
      'Find experienced and qualified tutors who match your learning goals.',
  },
  {
    icon: '📚',
    title: 'Flexible Learning',
    description: 'Choose online or offline tuition according to your schedule.',
  },
  {
    icon: '🤝',
    title: 'Easy Connection',
    description:
      'Connect students and tutors through a simple and reliable platform.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Find a Tuition',
    description: 'Browse tuition opportunities that match your requirements.',
  },
  {
    number: '02',
    title: 'Apply Easily',
    description: 'Submit your application with your preferred schedule.',
  },
  {
    number: '03',
    title: 'Start Learning',
    description: 'Connect with your tutor and begin your learning journey.',
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* Hero Banner */}
      <Banner />

      {/* Featured Tuitions */}
      <FeaturedTuitions />

      {/* Popular Subjects */}
      <PopularSubjects />

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-semibold text-indigo-600">WHY MENTORLAGBE</p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Everything You Need to Learn and Teach
          </h2>

          <p className="mt-4 text-gray-600">
            A simple platform designed to bring students and tutors together.
          </p>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {features.map(feature => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="text-4xl">{feature.icon}</div>

              <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>

              <p className="mt-3 leading-7 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-gray-50 px-6 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold text-indigo-600">HOW IT WORKS</p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Start in Three Simple Steps
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(step => (
              <div
                key={step.number}
                className="rounded-2xl bg-white p-8 shadow-sm"
              >
                <span className="text-4xl font-extrabold text-indigo-200">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-indigo-600 px-8 py-14 text-center text-white md:px-16">
          <h2 className="text-3xl font-extrabold md:text-4xl">
            Ready to Start Your Journey?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-indigo-100">
            Join MentorLagbe today and discover better opportunities for
            teaching and learning.
          </p>

          <Link
            href="/sign-up"
            className="mt-8 inline-block rounded-xl bg-white px-8 py-3.5 font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Join MentorLagbe →
          </Link>
        </div>
      </section>
    </main>
  );
}
