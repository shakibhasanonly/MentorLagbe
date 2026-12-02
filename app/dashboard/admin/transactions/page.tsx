'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Transaction {
  _id: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  email?: string;
  name?: string;
  amount?: number;
  currency?: string;
  status?: string;
  paymentStatus?: string;
  plan?: string;
  packageName?: string;
  sessionId?: string;
  paymentIntentId?: string;
  paidAt?: string;
  createdAt?: string;
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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

  // Initial data loading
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

  // Manual refresh
  const handleRefresh = async () => {
    setLoading(true);
    setError('');

    await fetchTransactions();

    setLoading(false);
    toast.success('Transactions refreshed successfully!');
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const searchText = [
        transaction.userName,
        transaction.name,
        transaction.userEmail,
        transaction.email,
        transaction.plan,
        transaction.packageName,
        transaction._id,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const status = (
        transaction.status ||
        transaction.paymentStatus ||
        'unknown'
      ).toLowerCase();

      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, statusFilter]);

  const successfulPayments = transactions.filter(transaction => {
    const status = (
      transaction.status ||
      transaction.paymentStatus ||
      ''
    ).toLowerCase();

    return ['success', 'succeeded', 'paid'].includes(status);
  });

  const totalRevenue = successfulPayments.reduce(
    (total, transaction) => total + Number(transaction.amount || 0),
    0,
  );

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

    return parsedDate.toLocaleString();
  };

  return (
    <DashboardLayout
      role="admin"
      title="Transactions"
      description="Monitor all payment transactions and revenue."
    >
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Transactions
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {transactions.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Successful Payments
            </p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {successfulPayments.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
            <p className="text-sm font-medium text-slate-500">Total Revenue</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              ${totalRevenue.toFixed(2)}
            </h2>
          </div>
        </div>

        {/* Payment History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Payment History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and search all payment records.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {/* Search and Filter */}
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by name, email, plan or ID..."
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="succeeded">Succeeded</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              <p className="mt-3 text-sm text-slate-500">
                Loading transactions...
              </p>
            </div>
          ) : error ? (
            /* Error */
            <div className="py-12 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredTransactions.length === 0 ? (
            /* Empty State */
            <div className="py-16 text-center">
              <p className="font-semibold text-slate-700">
                No transactions found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Payment records will appear here when available.
              </p>
            </div>
          ) : (
            /* Transactions Table */
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Payment ID</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map(transaction => {
                    const status = (
                      transaction.status ||
                      transaction.paymentStatus ||
                      'Unknown'
                    ).toLowerCase();

                    const isSuccessful = [
                      'success',
                      'succeeded',
                      'paid',
                    ].includes(status);

                    return (
                      <tr
                        key={transaction._id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-800">
                            {transaction.userName || transaction.name || 'N/A'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.userEmail ||
                              transaction.email ||
                              'N/A'}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-slate-700">
                          {transaction.plan || transaction.packageName || 'N/A'}
                        </td>

                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {formatAmount(
                            transaction.amount,
                            transaction.currency,
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isSuccessful
                                ? 'bg-green-100 text-green-700'
                                : status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : status === 'failed'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-4 py-4 font-mono text-xs text-slate-500">
                          {transaction.paymentIntentId ||
                            transaction.sessionId ||
                            transaction._id}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                          {formatDate(
                            transaction.paidAt || transaction.createdAt,
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <p className="mt-4 text-xs text-slate-500">
                Showing {filteredTransactions.length} of {transactions.length}{' '}
                transactions
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
