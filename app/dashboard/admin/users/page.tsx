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

  // Fetch all users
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

  // Load users after authentication is ready
  useEffect(() => {
    if (isPending || !userId) return;

    const timer = window.setTimeout(() => {
      void fetchUsers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, userId, fetchUsers]);

  // Refresh users
  const handleRefresh = () => {
    setLoading(true);
    void fetchUsers();
  };

  // Handle role selection
  const handleRoleChange = (userId: string, role: UserRole) => {
    setSelectedRoles(previous => ({
      ...previous,
      [userId]: role,
    }));
  };

  // Update user role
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

  // Search and role filtering
  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // Role badge
  const roleBadge = (role: UserRole) => {
    const styles: Record<UserRole, string> = {
      student: 'bg-blue-50 text-blue-700',
      tutor: 'bg-violet-50 text-violet-700',
      admin: 'bg-amber-50 text-amber-700',
    };

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[role]}`}
      >
        {role}
      </span>
    );
  };

  return (
    <DashboardLayout
      role="admin"
      title="Manage Users"
      description="View registered users and manage their platform roles."
    >
      <div className="space-y-6">
        {/* Page Header */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Registered Users
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage student, tutor, and admin accounts.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-indigo-700">
              <Users size={20} />

              <span className="text-sm font-semibold">
                {users.length} Total Users
              </span>
            </div>
          </div>
        </section>

        {/* User Statistics */}
        <section className="grid gap-4 sm:grid-cols-3">
          {/* Students */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UserRound size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">Students</p>

                <h3 className="text-2xl font-bold text-slate-900">
                  {users.filter(user => user.role === 'student').length}
                </h3>
              </div>
            </div>
          </div>

          {/* Tutors */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <GraduationCap size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">Tutors</p>

                <h3 className="text-2xl font-bold text-slate-900">
                  {users.filter(user => user.role === 'tutor').length}
                </h3>
              </div>
            </div>
          </div>

          {/* Admins */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <ShieldCheck size={21} />
              </div>

              <div>
                <p className="text-sm text-slate-500">Admins</p>

                <h3 className="text-2xl font-bold text-slate-900">
                  {users.filter(user => user.role === 'admin').length}
                </h3>
              </div>
            </div>
          </div>
        </section>

        {/* Users Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          {/* Search, Filter and Refresh */}
          <div className="mb-5 flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-slate-200 py-3 pr-4 pl-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <select
              value={roleFilter}
              onChange={event => setRoleFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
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
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Loading State */}
          {isPending || loading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="animate-spin text-indigo-600" size={28} />

              <span className="ml-3 text-sm text-slate-500">
                Loading users...
              </span>
            </div>
          ) : !userId ? (
            <div className="py-16 text-center">
              <ShieldCheck className="mx-auto text-slate-300" size={42} />

              <h3 className="mt-4 font-semibold text-slate-800">
                Sign in required
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Please sign in to access user management.
              </p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto text-slate-300" size={42} />

              <h3 className="mt-4 font-semibold text-slate-800">
                No users found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-4 font-semibold">User</th>

                    <th className="px-4 py-4 font-semibold">Current Role</th>

                    <th className="px-4 py-4 font-semibold">Plan</th>

                    <th className="px-4 py-4 font-semibold">Joined</th>

                    <th className="px-4 py-4 font-semibold">Update Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map(user => {
                    const isSelf = user.email.toLowerCase() === currentEmail;

                    const hasChanges = selectedRoles[user._id] !== user.role;

                    return (
                      <tr
                        key={user._id}
                        className="transition hover:bg-slate-50"
                      >
                        {/* User Information */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-600">
                                {user.name?.charAt(0).toUpperCase() || 'U'}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-slate-800">
                                {user.name}

                                {isSelf && (
                                  <span className="ml-2 text-xs font-normal text-indigo-600">
                                    (You)
                                  </span>
                                )}
                              </p>

                              <p className="text-xs text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Current Role */}
                        <td className="px-4 py-4">{roleBadge(user.role)}</td>

                        {/* User Plan */}
                        <td className="px-4 py-4">
                          <span className="text-sm font-medium capitalize text-slate-700">
                            {user.plan || 'free'}
                          </span>
                        </td>

                        {/* Joined Date */}
                        <td className="px-4 py-4 text-sm text-slate-500">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : 'N/A'}
                        </td>

                        {/* Update Role */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedRoles[user._id] || user.role}
                              disabled={isSelf || updatingId === user._id}
                              onChange={event =>
                                handleRoleChange(
                                  user._id,
                                  event.target.value as UserRole,
                                )
                              }
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-100"
                            >
                              <option value="student">Student</option>
                              <option value="tutor">Tutor</option>
                              <option value="admin">Admin</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleUpdateRole(user)}
                              disabled={
                                isSelf || !hasChanges || updatingId === user._id
                              }
                              title="Save role"
                              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Result Count */}
          <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Showing {filteredUsers.length} of {users.length} users
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
