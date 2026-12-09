'use client';

import { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import {
  Search,
  Users,
  ShieldCheck,
  UserRound,
  GraduationCap,
  RefreshCw,
  Save,
  Crown,
  CalendarDays,
  UserCog,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

type UserRole = 'student' | 'tutor' | 'admin';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  bio?: string;
  plan?: string;
  createdAt?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ManageUsersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const userId = session?.user?.id;
  const currentEmail = session?.user?.email?.toLowerCase();

  const fetchUsers = useCallback(async () => {
    if (!userId) return;

    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Authentication failed. Please sign in again.');
      }

      const response = await fetch(`${API_URL}/admin/users`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tokenResponse.data.token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load users');
      }

      setUsers(result.data);

      const roles: Record<string, UserRole> = {};

      result.data.forEach((user: AdminUser) => {
        roles[user._id] = user.role;
      });

      setSelectedRoles(roles);
    } catch (error) {
      console.error('Manage users error:', error);

      toast.error(
        error instanceof Error ? error.message : 'Failed to load users',
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isPending || !userId) return;

    const timer = window.setTimeout(() => {
      void fetchUsers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, userId, fetchUsers]);

  const handleRefresh = () => {
    setLoading(true);
    void fetchUsers();
  };

  const handleRoleChange = (userId: string, role: UserRole) => {
    setSelectedRoles(previous => ({
      ...previous,
      [userId]: role,
    }));
  };

  const handleUpdateRole = async (user: AdminUser) => {
    const newRole = selectedRoles[user._id];

    if (!newRole || newRole === user.role) {
      toast.info('No role changes to save.');
      return;
    }

    if (user.email.toLowerCase() === currentEmail) {
      toast.error('You cannot change your own admin role.');
      return;
    }

    setUpdatingId(user._id);

    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Authentication failed. Please sign in again.');
      }

      const response = await fetch(`${API_URL}/admin/users/${user._id}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenResponse.data.token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update user role');
      }

      setUsers(previous =>
        previous.map(item =>
          item._id === user._id ? { ...item, role: newRole } : item,
        ),
      );

      toast.success(`User role updated to ${newRole} successfully.`);
    } catch (error) {
      console.error('Update user role error:', error);

      toast.error(
        error instanceof Error ? error.message : 'Failed to update role',
      );

      setSelectedRoles(previous => ({
        ...previous,
        [user._id]: user.role,
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const roleBadge = (role: UserRole) => {
    const styles: Record<UserRole, string> = {
      student: 'bg-blue-50 text-blue-700 ring-blue-100',
      tutor: 'bg-violet-50 text-violet-700 ring-violet-100',
      admin: 'bg-amber-50 text-amber-700 ring-amber-100',
    };

    return (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${styles[role]}`}
      >
        {role === 'admin' && <ShieldCheck size={13} className="mr-1.5" />}
        {role === 'tutor' && <GraduationCap size={13} className="mr-1.5" />}
        {role === 'student' && <UserRound size={13} className="mr-1.5" />}
        {role}
      </span>
    );
  };

  const studentCount = users.filter(user => user.role === 'student').length;
  const tutorCount = users.filter(user => user.role === 'tutor').length;
  const adminCount = users.filter(user => user.role === 'admin').length;

  const statCards = [
    {
      label: 'Total Users',
      value: users.length,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
      description: 'All registered accounts',
    },
    {
      label: 'Students',
      value: studentCount,
      icon: UserRound,
      color: 'bg-blue-50 text-blue-600',
      description: 'Learning accounts',
    },
    {
      label: 'Tutors',
      value: tutorCount,
      icon: GraduationCap,
      color: 'bg-violet-50 text-violet-600',
      description: 'Teaching accounts',
    },
    {
      label: 'Admins',
      value: adminCount,
      icon: ShieldCheck,
      color: 'bg-amber-50 text-amber-600',
      description: 'Platform administrators',
    },
  ];

  const renderUserDetails = (user: AdminUser) => {
    const isSelf = user.email.toLowerCase() === currentEmail;
    const hasChanges = selectedRoles[user._id] !== user.role;
    const isUpdating = updatingId === user._id;

    return (
      <>
        <div className="flex min-w-0 items-center gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 font-bold text-white shadow-sm">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold text-slate-800">
              {user.name || 'Unnamed User'}
              {isSelf && (
                <span className="ml-1 text-xs font-semibold text-indigo-600">
                  (You)
                </span>
              )}
            </p>
            <p className="break-all text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {roleBadge(user.role)}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
              user.plan === 'pro'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {user.plan === 'pro' && <Crown size={13} />}
            {user.plan || 'free'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={15} className="shrink-0 text-slate-400" />
          <span>
            Joined:{' '}
            {user.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : 'N/A'}
          </span>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Update User Role
          </label>

          <div className="flex min-w-0 gap-2">
            <select
              value={selectedRoles[user._id] || user.role}
              disabled={isSelf || isUpdating}
              onChange={event =>
                handleRoleChange(user._id, event.target.value as UserRole)
              }
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
            >
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
              <option value="admin">Admin</option>
            </select>

            <button
              type="button"
              onClick={() => handleUpdateRole(user)}
              disabled={isSelf || !hasChanges || isUpdating}
              title="Save role"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isUpdating ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              <span className="text-xs font-semibold">Save</span>
            </button>
          </div>

          {isSelf && (
            <p className="mt-2 text-xs text-slate-400">
              You cannot change your own admin role.
            </p>
          )}
        </div>
      </>
    );
  };

  return (
    <DashboardLayout
      role="admin"
      title="Manage Users"
      description="View registered users and manage their platform roles."
    >
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 overflow-x-hidden pb-8 sm:space-y-6">
        {/* Welcome Header */}
        <section className="relative overflow-hidden rounded-xl bg-linear-to-br from-indigo-700 via-indigo-600 to-violet-600 p-4 text-white shadow-lg shadow-indigo-200/50 sm:rounded-2xl sm:p-6 md:p-8">
          <div className="relative z-10 flex min-w-0 items-start gap-3 sm:items-center sm:gap-5">
            <div className="min-w-0 flex-1">
              <div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
                <Sparkles size={14} className="shrink-0" />
                PLATFORM MANAGEMENT
              </div>

              <h2 className="break-words text-xl font-bold sm:text-2xl md:text-3xl">
                Manage Platform Users
              </h2>

              <p className="mt-2 max-w-xl text-xs leading-5 text-indigo-100 sm:text-sm sm:leading-6">
                Monitor registered accounts and control student, tutor, and
                administrator roles from one place.
              </p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 sm:h-16 sm:w-16 sm:rounded-2xl">
              <UserCog size={25} className="sm:hidden" />
              <UserCog size={34} className="hidden sm:block" />
            </div>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-20 h-40 w-40 rounded-full border-[20px] border-white/10 sm:h-64 sm:w-64 sm:border-[30px]" />
          <div className="pointer-events-none absolute -bottom-28 right-10 h-40 w-40 rounded-full bg-violet-400/20 blur-3xl sm:right-36 sm:h-56 sm:w-56" />
        </section>

        {/* Statistics */}
        <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statCards.map(card => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:rounded-2xl sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`rounded-xl p-2.5 sm:p-3 ${card.color}`}>
                    <Icon size={21} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Overview
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-bold text-slate-900 sm:mt-4 sm:text-3xl">
                  {card.value.toLocaleString()}
                </h3>

                <p className="mt-1 font-semibold text-slate-700">
                  {card.label}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {card.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* User Management */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
          <div className="border-b border-slate-100 p-4 sm:p-6">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-900">
                  Registered Users
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Search accounts and update their platform roles.
                </p>
              </div>

              <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 sm:px-4 sm:text-sm">
                <Users size={16} />
                {users.length} Total Users
              </div>
            </div>

            {/* Search, Filter and Refresh */}
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:mt-5 md:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="relative min-w-0">
                <Search
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 py-3 pr-3 pl-10 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={roleFilter}
                onChange={event => setRoleFilter(event.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 md:w-auto"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="tutor">Tutors</option>
                <option value="admin">Admins</option>
              </select>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || !userId}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Loading / Empty States */}
          {isPending || loading ? (
            <div className="flex items-center justify-center px-4 py-16">
              <RefreshCw className="animate-spin text-indigo-600" size={26} />
              <span className="ml-3 text-sm text-slate-500">
                Loading users...
              </span>
            </div>
          ) : !userId ? (
            <div className="px-4 py-16 text-center">
              <ShieldCheck className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 font-semibold text-slate-800">
                Sign in required
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Please sign in to access user management.
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <Users className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 font-semibold text-slate-800">
                No users found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="grid min-w-0 grid-cols-1 gap-3 p-3 md:hidden">
                {filteredUsers.map(user => (
                  <article
                    key={user._id}
                    className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                  >
                    {renderUserDetails(user)}
                  </article>
                ))}
              </div>

              {/* Tablet and Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-4 font-semibold lg:px-5">User</th>
                      <th className="px-4 py-4 font-semibold lg:px-5">
                        Current Role
                      </th>
                      <th className="px-4 py-4 font-semibold lg:px-5">Plan</th>
                      <th className="px-4 py-4 font-semibold lg:px-5">
                        Joined
                      </th>
                      <th className="px-4 py-4 font-semibold lg:px-5">
                        Update Role
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map(user => (
                      <tr
                        key={user._id}
                        className="transition hover:bg-indigo-50/30"
                      >
                        <td className="px-4 py-4 lg:px-5">
                          <div className="flex min-w-0 items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name}
                                className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 font-bold text-white shadow-sm">
                                {user.name?.charAt(0).toUpperCase() || 'U'}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800">
                                {user.name}
                              </p>
                              <p className="max-w-[180px] truncate text-xs text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 lg:px-5">
                          {roleBadge(user.role)}
                        </td>

                        <td className="px-4 py-4 lg:px-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                              user.plan === 'pro'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {user.plan === 'pro' && <Crown size={13} />}
                            {user.plan || 'free'}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-500 lg:px-5">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : 'N/A'}
                          </span>
                        </td>

                        <td className="px-4 py-4 lg:px-5">
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedRoles[user._id] || user.role}
                              disabled={
                                user.email.toLowerCase() === currentEmail ||
                                updatingId === user._id
                              }
                              onChange={event =>
                                handleRoleChange(
                                  user._id,
                                  event.target.value as UserRole,
                                )
                              }
                              className="min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                            >
                              <option value="student">Student</option>
                              <option value="tutor">Tutor</option>
                              <option value="admin">Admin</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleUpdateRole(user)}
                              disabled={
                                user.email.toLowerCase() === currentEmail ||
                                selectedRoles[user._id] === user.role ||
                                updatingId === user._id
                              }
                              title="Save role"
                              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-600 p-2.5 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                              {updatingId === user._id ? (
                                <RefreshCw size={17} className="animate-spin" />
                              ) : (
                                <Save size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Result Count */}
          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-500 sm:px-5 sm:py-4">
            Showing{' '}
            <span className="font-semibold text-slate-700">
              {filteredUsers.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-slate-700">{users.length}</span>{' '}
            users
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
