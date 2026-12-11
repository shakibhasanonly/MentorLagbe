'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { authClient } from '@/lib/auth-client';

type UserRole = 'student' | 'tutor' | 'admin';
type UserPlan = 'free' | 'pro';

type DashboardLayoutProps = {
  children: ReactNode;
  role: UserRole;
  title: string;
  description: string;
};

export default function DashboardLayout({
  children,
  role,
  title,
  description,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userPlan, setUserPlan] = useState<UserPlan>('free');

  const { data: session } = authClient.useSession();

  const currentUser = session?.user as
    | {
        name?: string;
        image?: string | null;
        role?: string;
        plan?: UserPlan;
      }
    | undefined;

  useEffect(() => {
    if (!session?.user) return;

    let isMounted = true;

    const fetchUserPlan = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error) {
          console.error('Failed to get JWT token:', error);
          return;
        }

        const token = data?.token;

        if (!token) {
          console.error('JWT token not found');
          return;
        }

        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (isMounted && response.ok && result.success) {
          setUserPlan(result.user?.plan === 'pro' ? 'pro' : 'free');
        } else if (!response.ok) {
          console.error('Failed to fetch user:', result);
        }
      } catch (error) {
        console.error('Failed to fetch user plan:', error);
      }
    };

    fetchUserPlan();

    return () => {
      isMounted = false;
    };
  }, [session?.user]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <Sidebar
        role={role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        userName={currentUser?.name}
        userImage={currentUser?.image}
        userRole={currentUser?.role || role}
        userPlan={userPlan}
      />

      <div className="min-w-0 flex-1">
        <Topbar
          title={title}
          description={description}
          onMenuClick={() => setSidebarOpen(true)}
          onSidebarToggle={() => setSidebarCollapsed(prev => !prev)}
          isSidebarCollapsed={sidebarCollapsed}
        />

        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
