import FeaturedTuitions from '@/components/FeaturedTuitions';
import Banner from '@/components/Banner';
import PopularSubjects from '@/components/PopularSubjects';
import Statistics from '@/components/Statistics';
import PricingSection from '@/components/PricingSection';
import Footer from '@/components/Footer';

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
    <>
      <main className="min-h-screen bg-white text-gray-900 dark:bg-slate-900 dark:text-gray-100">
        <Banner />

        <FeaturedTuitions />

        <PopularSubjects />

        <Statistics />

        <PricingSection />

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-gray-50 px-6 py-20 dark:bg-slate-800 md:px-10"
        >
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="font-semibold text-indigo-600">HOW IT WORKS</p>

              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
                Start in Three Simple Steps
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map(step => (
                <div
                  key={step.number}
                  className="rounded-2xl bg-white p-8 shadow-sm dark:bg-slate-700"
                >
                  <span className="text-4xl font-extrabold text-indigo-200">
                    {step.number}
                  </span>

                  <h3 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-7 text-gray-600 dark:text-gray-300">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
