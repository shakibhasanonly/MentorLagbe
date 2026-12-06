import Link from 'next/link';

const subjects = [
  {
    name: 'Mathematics',
    description: 'Build strong problem-solving and analytical skills.',
    icon: '📐',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    name: 'Physics',
    description: 'Explore the laws of nature and the universe.',
    icon: '⚛️',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    name: 'Programming',
    description: 'Learn coding and develop practical tech skills.',
    icon: '💻',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    name: 'IELTS',
    description: 'Improve your English and prepare for IELTS.',
    icon: '🌍',
    color: 'bg-orange-50 text-orange-600',
  },
];

export default function PopularSubjects() {
  return (
    <section className="bg-white px-6 py-20 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-semibold text-indigo-600">
            EXPLORE YOUR INTERESTS
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            Popular Subjects
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            Discover popular subjects and find the right tutor to achieve your
            learning goals.
          </p>
        </div>

        {/* Subject Cards */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map(subject => (
            <Link
              key={subject.name}
              href={`/tuitions?subject=${encodeURIComponent(subject.name)}`}
              className="group rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${subject.color}`}
              >
                {subject.icon}
              </div>

              <h3 className="mt-6 text-xl font-bold text-gray-900 transition group-hover:text-indigo-600">
                {subject.name}
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                {subject.description}
              </p>

              <span className="mt-5 inline-block text-sm font-semibold text-indigo-600">
                Explore Tuitions →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
