'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import {
  ReceiptText,
  Wallet,
  TrendingUp,
  RefreshCw,
  Search,
  CreditCard,
  Crown,
  UserRound,
  CalendarDays,
  ArrowUpRight,
  CircleCheck,
  Clock3,
  CircleX,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Receipt,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Transaction {
  _id: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  userRole?: string;
  email?: string;
  name?: string;
  role?: string;
  amount?: number;
  currency?: string;
  status?: string;
  paymentStatus?: string;
  plan?: string;
  planName?: string;
  packageName?: string;
  transactionId?: string;
  stripeSessionId?: string;
  sessionId?: string;
  paymentIntentId?: string;
  paidAt?: string;
  createdAt?: string;
}

const SUCCESS_STATUSES = ['success', 'succeeded', 'paid'];

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch Transactions
  const fetchTransactions = useCallback(async () => {
    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Authentication failed. Please sign in again.');
      }

      const response = await fetch(`${API_URL}/admin/transactions`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tokenResponse.data.token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch transactions.');
      }

      setTransactions(Array.isArray(result.data) ? result.data : []);
      setError('');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong.';

      setError(message);
      toast.error(message);
    }
  }, []);

  // Initial Loading
  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      await fetchTransactions();

      if (isMounted) {
        setLoading(false);
      }
    };

    void loadTransactions();

    return () => {
      isMounted = false;
    };
  }, [fetchTransactions]);

  // Refresh Transactions
  const handleRefresh = async () => {
    setLoading(true);
    setError('');

    await fetchTransactions();

    setLoading(false);
    toast.success('Transactions refreshed successfully!');
  };

  // Helpers
  const getStatus = (transaction: Transaction) =>
    (
      transaction.paymentStatus ||
      transaction.status ||
      'unknown'
    ).toLowerCase();

  const getUserName = (transaction: Transaction) =>
    transaction.userName || transaction.name || 'Unknown User';

  const getUserEmail = (transaction: Transaction) =>
    transaction.userEmail || transaction.email || 'N/A';

  const getPlanName = (transaction: Transaction) =>
    transaction.planName ||
    transaction.plan ||
    transaction.packageName ||
    'N/A';

  const getUserRole = (transaction: Transaction) =>
    (transaction.userRole || transaction.role || 'N/A').toLowerCase();

  const getTransactionId = (transaction: Transaction) =>
    transaction.transactionId ||
    transaction.paymentIntentId ||
    transaction.stripeSessionId ||
    transaction.sessionId ||
    transaction._id;

  const isSuccessful = (transaction: Transaction) =>
    SUCCESS_STATUSES.includes(getStatus(transaction));

  const formatAmount = (amount?: number, currency?: string) => {
    const value = Number(amount || 0);
    const currencyCode = (currency || 'USD').toUpperCase();

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(value);
    } catch {
      return `${currencyCode} ${value.toFixed(2)}`;
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return 'N/A';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'N/A';
    }

    return parsedDate.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatRole = (role: string) => {
    if (role === 'student') return 'Student';
    if (role === 'tutor') return 'Tutor';
    if (role === 'admin') return 'Admin';

    return role === 'n/a' ? 'N/A' : role;
  };

  // Filter Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const searchText = [
        getUserName(transaction),
        getUserEmail(transaction),
        getPlanName(transaction),
        getTransactionId(transaction),
        getUserRole(transaction),
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchText.includes(search.trim().toLowerCase());

      const status = getStatus(transaction);

      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, statusFilter]);

  // Statistics
  const successfulPayments = useMemo(
    () => transactions.filter(isSuccessful),
    [transactions],
  );

  const totalRevenue = useMemo(
    () =>
      successfulPayments.reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0,
      ),
    [successfulPayments],
  );

  const revenueCurrency = successfulPayments[0]?.currency || 'USD';

  const pendingPayments = transactions.filter(
    transaction => getStatus(transaction) === 'pending',
  ).length;

  // Role Icon
  const getRoleIcon = (role: string) => {
    if (role === 'student') return GraduationCap;
    if (role === 'tutor') return BookOpen;
    return ShieldCheck;
  };

  // Status Style
  const getStatusStyle = (status: string) => {
    if (SUCCESS_STATUSES.includes(status)) {
      return {
        label: status === 'paid' ? 'Paid' : 'Successful',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: CircleCheck,
      };
    }

    if (status === 'pending') {
      return {
        label: 'Pending',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: Clock3,
      };
    }

    if (status === 'failed') {
      return {
        label: 'Failed',
        className: 'bg-red-50 text-red-700 border-red-200',
        icon: CircleX,
      };
    }

    return {
      label: status,
      className: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: Receipt,
    };
  };

  return (
    <DashboardLayout
      role="admin"
      title="Transaction History"
      description="Monitor subscription payments and platform revenue."
    >
      <div className="mx-auto w-full max-w-7xl space-y-7 pb-10">
        {/* Page Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <ReceiptText size={21} />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Transaction History
              </h1>
            </div>

            <p className="mt-3 text-sm text-slate-500">
              Track subscription payments, successful transactions and platform
              revenue.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {/* Total Transactions */}
          <div className="group relative overflow-hidden rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-indigo-50 transition group-hover:scale-125" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Transactions
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
                  {transactions.length}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  All recorded payment transactions
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <ReceiptText size={23} />
              </div>
            </div>

            <div className="relative mt-5 flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
              <ArrowUpRight size={15} />
              Transaction Records
            </div>
          </div>

          {/* Successful Payments */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-50 transition group-hover:scale-125" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Successful Payments
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-emerald-600">
                  {successfulPayments.length}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  Successfully completed payments
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <CircleCheck size={23} />
              </div>
            </div>

            <div className="relative mt-5 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <ShieldCheck size={15} />
              Verified Payment Records
            </div>
          </div>

          {/* Total Revenue */}
          <div className="group relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 shadow-md shadow-indigo-200 transition hover:-translate-y-1 hover:shadow-lg sm:col-span-2 xl:col-span-1">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-20 border-white/10" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-100">
                  Total Revenue
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-white">
                  {formatAmount(totalRevenue, revenueCurrency)}
                </h2>

                <p className="mt-2 text-xs text-indigo-100">
                  From successful payments
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white">
                <Wallet size={23} />
              </div>
            </div>

            <div className="relative mt-5 flex items-center gap-1.5 text-xs font-semibold text-indigo-100">
              <TrendingUp size={15} />
              Platform Earnings
            </div>
          </div>
        </div>

        {/* Additional Overview */}
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-50 via-white to-violet-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
              <CreditCard size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-800">Payment Overview</h3>

              <p className="text-xs text-slate-500">
                Current transaction activity across MentorLagbe.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs text-slate-500">Pending Payments</p>
              <p className="mt-1 text-lg font-bold text-amber-600">
                {pendingPayments}
              </p>
            </div>

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div>
              <p className="text-xs text-slate-500">Success Rate</p>
              <p className="mt-1 text-lg font-bold text-indigo-700">
                {transactions.length > 0
                  ? `${Math.round(
                      (successfulPayments.length / transactions.length) * 100,
                    )}%`
                  : '0%'}
              </p>
            </div>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Table Header */}
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  All Transactions
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review and search all subscription payment records.
                </p>
              </div>

              <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                {filteredTransactions.length} Records
              </span>
            </div>

            {/* Search and Filter */}
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search name, email, plan or transaction ID..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <select
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="all">All Payment Statuses</option>
                <option value="paid">Paid</option>
                <option value="success">Success</option>
                <option value="succeeded">Succeeded</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading transactions...
              </p>
            </div>
          ) : error ? (
            /* Error State */
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <CircleX size={26} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Unable to Load Transactions
              </h3>

              <p className="mt-2 max-w-md text-sm text-red-500">{error}</p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : filteredTransactions.length === 0 ? (
            /* Empty State */
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                <ReceiptText size={30} />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                No Transactions Found
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {search || statusFilter !== 'all'
                  ? 'Try changing your search or payment status filter.'
                  : 'Payment records will appear here when transactions are available.'}
              </p>

              {(search || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                  className="mt-4 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Responsive Transaction Cards - Mobile */}
              <div className="space-y-3 px-3 py-4 sm:px-5 md:hidden">
                {filteredTransactions.map(transaction => {
                  const status = getStatus(transaction);
                  const statusStyle = getStatusStyle(status);
                  const StatusIcon = statusStyle.icon;

                  const role = getUserRole(transaction);
                  const RoleIcon = getRoleIcon(role);

                  const planName = getPlanName(transaction);
                  const isProPlan = planName.toLowerCase().includes('pro');

                  const transactionId = getTransactionId(transaction);

                  return (
                    <div
                      key={transaction._id}
                      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      {/* User */}
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <UserRound size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="break-words font-bold text-slate-800">
                            {getUserName(transaction)}
                          </p>
                          <p className="mt-1 break-all text-xs text-slate-500">
                            {getUserEmail(transaction)}
                          </p>
                        </div>
                      </div>

                      <div className="my-4 border-t border-slate-100" />

                      {/* Transaction Details */}
                      <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-4">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">User Role</p>
                          <span className="mt-1 inline-flex max-w-full items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            <RoleIcon size={12} className="shrink-0" />
                            <span className="break-words">
                              {formatRole(role)}
                            </span>
                          </span>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">
                            Plan Purchased
                          </p>
                          <p
                            className={`mt-1 flex min-w-0 items-center gap-1 text-sm font-semibold ${
                              isProPlan ? 'text-amber-600' : 'text-slate-600'
                            }`}
                          >
                            {isProPlan ? (
                              <Crown
                                size={14}
                                className="shrink-0"
                                fill="currentColor"
                              />
                            ) : (
                              <CreditCard size={14} className="shrink-0" />
                            )}
                            <span className="break-words">{planName}</span>
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">Amount</p>
                          <p className="mt-1 break-words text-sm font-bold text-slate-800">
                            {formatAmount(
                              transaction.amount,
                              transaction.currency,
                            )}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-400">
                            Payment Status
                          </p>
                          <span
                            className={`mt-1 inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-xs font-bold ${statusStyle.className}`}
                          >
                            <StatusIcon size={12} className="shrink-0" />
                            <span className="break-words">
                              {statusStyle.label}
                            </span>
                          </span>
                        </div>

                        <div className="col-span-2 min-w-0">
                          <p className="text-xs text-slate-400">
                            Transaction ID
                          </p>
                          <p
                            title={transactionId}
                            className="mt-1 break-all rounded-lg border border-slate-100 bg-slate-50 p-2 font-mono text-xs text-slate-600"
                          >
                            {transactionId}
                          </p>
                        </div>

                        <div className="col-span-2 min-w-0">
                          <p className="text-xs text-slate-400">Paid Date</p>
                          <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-600">
                            <CalendarDays
                              size={14}
                              className="shrink-0 text-indigo-400"
                            />
                            {formatDate(
                              transaction.paidAt || transaction.createdAt,
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Transaction Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">User</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Plan Purchased</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Transaction ID</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Paid Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredTransactions.map(transaction => {
                      const status = getStatus(transaction);
                      const statusStyle = getStatusStyle(status);
                      const StatusIcon = statusStyle.icon;

                      const role = getUserRole(transaction);
                      const RoleIcon = getRoleIcon(role);

                      const planName = getPlanName(transaction);
                      const isProPlan = planName.toLowerCase().includes('pro');

                      const transactionId = getTransactionId(transaction);

                      return (
                        <tr
                          key={transaction._id}
                          className="transition-colors hover:bg-indigo-50/40"
                        >
                          <td className="px-5 py-5">
                            <div className="flex min-w-48 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <UserRound size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="font-bold text-slate-800">
                                  {getUserName(transaction)}
                                </p>
                                <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                  {getUserEmail(transaction)}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                              <RoleIcon size={13} />
                              {formatRole(role)}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold ${
                                isProPlan ? 'text-amber-600' : 'text-slate-600'
                              }`}
                            >
                              {isProPlan ? (
                                <Crown size={15} fill="currentColor" />
                              ) : (
                                <CreditCard size={15} />
                              )}
                              {planName}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <span className="font-bold text-slate-800">
                              {formatAmount(
                                transaction.amount,
                                transaction.currency,
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              title={transactionId}
                              className="block max-w-44 truncate rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-500"
                            >
                              {transactionId}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyle.className}`}
                            >
                              <StatusIcon size={13} />
                              {statusStyle.label}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                              <CalendarDays
                                size={14}
                                className="text-indigo-400"
                              />
                              {formatDate(
                                transaction.paidAt || transaction.createdAt,
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-slate-500">
                  Showing{' '}
                  <span className="font-bold text-slate-800">
                    {filteredTransactions.length}
                  </span>{' '}
                  of{' '}
                  <span className="font-bold text-slate-800">
                    {transactions.length}
                  </span>{' '}
                  transactions
                </p>

                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <ShieldCheck size={14} className="text-emerald-600" />
                  Transaction records
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
