import StatisticsCounter from '@/components/StatisticsCounter';

type StatisticsData = {
  totalStudents: number;
  totalTutors: number;
  totalTuitions: number;
};

type StatisticsResponse = {
  success: boolean;
  data: StatisticsData;
};

async function getStatistics(): Promise<StatisticsData> {
  try {
    const apiUrl = process.env.API_URL;

    if (!apiUrl) {
      console.error('API_URL is missing');

      return {
        totalStudents: 0,
        totalTutors: 0,
        totalTuitions: 0,
      };
    }

    const response = await fetch(`${apiUrl}/statistics`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }

    const result: StatisticsResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error('Invalid statistics response');
    }

    return result.data;
  } catch (error) {
    console.error('Statistics fetch error:', error);

    return {
      totalStudents: 0,
      totalTutors: 0,
      totalTuitions: 0,
    };
  }
}

export default async function Statistics() {
  const data = await getStatistics();

  const statistics = [
    {
      value: data.totalStudents,
      label: 'Active Students',
      icon: '🎓',
    },
    {
      value: data.totalTutors,
      label: 'Qualified Tutors',
      icon: '👨‍🏫',
    },
    {
      value: data.totalTuitions,
      label: 'Tuition Opportunities',
      icon: '📚',
    },
  ];

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="inline-block rounded-full bg-blue-50 px-5 py-2 text-sm font-semibold uppercase tracking-widest text-blue-700">
            Our Achievements
          </span>

          <h2 className="mt-5 text-3xl font-extrabold text-gray-900 sm:text-4xl md:text-5xl">
            Growing Together with{' '}
            <span className="text-blue-700">MentorLagbe</span>
          </h2>

          <p className="mt-5 leading-7 text-gray-600">
            Connecting students and qualified tutors to make learning easier and
            more accessible.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 md:gap-7">
          {statistics.map(item => (
            <div
              key={item.label}
              className="group rounded-2xl border border-blue-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl sm:p-8"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl transition duration-300 group-hover:scale-110 group-hover:bg-blue-100">
                {item.icon}
              </div>

              <h3 className="mt-5 text-3xl font-extrabold tracking-tight text-blue-700 sm:text-4xl md:text-5xl">
                <StatisticsCounter value={item.value} />
              </h3>

              <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-blue-200 transition-all duration-300 group-hover:w-20" />

              <p className="mt-4 text-sm font-semibold text-gray-600 sm:text-base">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
