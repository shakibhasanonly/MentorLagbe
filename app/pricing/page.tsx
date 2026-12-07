'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Crown, GraduationCap, Users } from 'lucide-react';
import { authClient } from '@/lib/auth-client';

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Get started with MentorLagbe.',
    icon: GraduationCap,
    features: [
      'Browse available tuitions',
      'Apply for tuition opportunities',
      'Basic profile access',
      'Track application status',
    ],
    button: 'Get Started',
    href: '/sign-up',
    highlighted: false,
  },
  {
    name: 'Student Pro',
    price: '$10',
    description: 'More opportunities for your learning journey.',
    icon: GraduationCap,
    features: [
      'Everything in Free',
      'Access to Student Pro features',
      'Enhanced learning experience',
      'Priority support',
    ],
    button: 'Choose Student Pro',
    highlighted: true,
    role: 'student',
  },
  {
    name: 'Tutor Pro',
    price: '$15',
    description: 'Grow your tutoring opportunities.',
    icon: Users,
    features: [
      'Everything in Free',
      'Unlimited tuition posting',
      'Access to Tutor Pro features',
      'Grow your student network',
    ],
    button: 'Choose Tutor Pro',
    highlighted: false,
    role: 'tutor',
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [loadingPlan, setLoadingPlan] = useState('');

  const handleCheckout = async (planRole: string) => {
    if (!session?.user) {
      toast.info('Please sign in to continue.');
      router.push('/sign-in');
      return;
    }

    const user = session.user as typeof session.user & {
      role?: string;
    };

    if (user.role !== planRole) {
      toast.error(
        `This plan is only available for ${planRole === 'student' ? 'students' : 'tutors'}.`,
      );
      return;
    }

    try {
      setLoadingPlan(planRole);
      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error(
          'Authentication token not found. Please sign in again.',
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/payments/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.message || 'Unable to start checkout.');
      }

      window.location.assign(data.url);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
      setLoadingPlan('');
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F8FC] px-4 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            <Crown size={16} />
            Simple & Transparent Pricing
          </span>

          <h1 className="mt-5 text-3xl font-bold text-slate-900 sm:text-5xl">
            Choose Your Perfect Plan
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Whether you are a student or a tutor, find the right plan to make
            the most of MentorLagbe.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {plans.map(plan => {
            const Icon = plan.icon;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                  plan.highlighted
                    ? 'border-amber-400 bg-white ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 right-6 rounded-full bg-amber-500 px-4 py-1 text-xs font-bold text-white">
                    POPULAR
                  </span>
                )}

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon size={25} />
                </div>

                <h2 className="mt-5 text-2xl font-bold text-slate-900">
                  {plan.name}
                </h2>

                <p className="mt-2 min-h-12 text-sm text-slate-500">
                  {plan.description}
                </p>

                <div className="my-6">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {plan.price}
                  </span>

                  {plan.price !== '$0' && (
                    <span className="ml-2 text-sm text-slate-500">/ month</span>
                  )}
                </div>

                <div className="mb-7 space-y-4">
                  {plan.features.map(feature => (
                    <div
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <Check
                        size={18}
                        className="mt-0.5 shrink-0 text-green-600"
                      />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {plan.role ? (
                  <button
                    type="button"
                    onClick={() => handleCheckout(plan.role!)}
                    disabled={loadingPlan !== ''}
                    className={`mt-auto block w-full rounded-xl px-5 py-3 text-center text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      plan.highlighted
                        ? 'bg-amber-500 text-white hover:bg-amber-600'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {loadingPlan === plan.role
                      ? 'Redirecting to Stripe...'
                      : plan.button}
                  </button>
                ) : (
                  <Link
                    href={plan.href!}
                    className="mt-auto block rounded-xl bg-blue-700 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    {plan.button}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          Need help choosing a plan? Contact our support team.
        </p>
      </div>
    </main>
  );
}
