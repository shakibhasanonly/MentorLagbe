import Link from 'next/link';
import { Check, Crown, GraduationCap, Users } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Get started with MentorLagbe.',
    icon: GraduationCap,
    features: [
      'Browse available tuitions',
      'Apply for tuition opportunities',
      'Create and manage basic profile',
      'Track tuition application status',
      'Access basic platform features',
    ],
    button: 'Get Started',
    href: '/sign-up',
    highlighted: false,
  },
  {
    name: 'Student Pro',
    price: '$10',
    description: 'Get more opportunities for your learning journey.',
    icon: GraduationCap,
    features: [
      'Everything included in Free',
      'Priority tuition application access',
      'Advanced application tracking',
      'Personalized learning recommendations',
      'Priority support',
    ],
    button: 'Choose Student Pro',
    href: '/sign-up',
    highlighted: true,
  },
  {
    name: 'Tutor Pro',
    price: '$15',
    description: 'Grow your tutoring opportunities with premium features.',
    icon: Users,
    features: [
      'Everything included in Free',
      'Unlimited tuition posting',
      'Featured tutor profile',
      'Advanced applicant management',
      'Priority support',
    ],
    button: 'Choose Tutor Pro',
    href: '/sign-up',
    highlighted: false,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="bg-[#F5F8FC] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            <Crown size={16} />
            Simple & Transparent Pricing
          </span>

          <h2 className="mt-5 text-3xl font-bold text-slate-900 sm:text-5xl">
            Choose Your Perfect Plan
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Whether you are a student or a tutor, choose the right subscription
            plan to make the most of MentorLagbe.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {plans.map(plan => {
            const Icon = plan.icon;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  plan.highlighted
                    ? 'border-amber-400 bg-white ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {/* Popular Badge */}
                {plan.highlighted && (
                  <span className="absolute -top-3 right-6 rounded-full bg-amber-500 px-4 py-1 text-xs font-bold text-white">
                    POPULAR
                  </span>
                )}

                {/* Plan Icon */}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={25} />
                </div>

                {/* Plan Name */}
                <h3 className="mt-5 text-2xl font-bold text-slate-900">
                  {plan.name}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {plan.price}
                  </span>

                  {plan.price !== '$0' && (
                    <span className="ml-2 text-sm text-slate-500">/ month</span>
                  )}
                </div>

                {/* Features */}
                <div className="mb-7 space-y-4">
                  {plan.features.map(feature => (
                    <div
                      key={feature}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                    >
                      <Check
                        size={18}
                        className="mt-0.5 shrink-0 text-green-600"
                      />

                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Plan Button */}
                <Link
                  href={plan.href}
                  className={`mt-auto block rounded-xl px-5 py-3 text-center text-sm font-semibold transition ${
                    plan.highlighted
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {plan.button}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Support Message */}
        <p className="mt-10 text-center text-sm text-slate-500">
          Need help choosing a plan? Contact our support team.
        </p>
      </div>
    </section>
  );
}
