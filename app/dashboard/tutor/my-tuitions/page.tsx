'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import {
  BookOpen,
  Loader2,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  MapPin,
  CalendarDays,
  X,
  Save,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Tuition {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: 'Online' | 'Offline';
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage: string;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
  createdAt: string;
}

interface TuitionForm {
  title: string;
  subject: string;
  classLevel: string;
  mode: 'Online' | 'Offline';
  location: string;
  monthlyFee: string;
  daysPerWeek: string;
  bannerImage: string;
  description: string;
}

const emptyForm: TuitionForm = {
  title: '',
  subject: '',
  classLevel: '',
  mode: 'Online',
  location: '',
  monthlyFee: '',
  daysPerWeek: '5',
  bannerImage: '',
  description: '',
};

export default function MyTuitionsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingTuition, setEditingTuition] = useState<Tuition | null>(null);
  const [form, setForm] = useState<TuitionForm>(emptyForm);

  const fetchTuitions = async (token: string) => {
    const response = await fetch(`${API_URL}/tutor/my-tuitions`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load your tuitions');
    }

    setTuitions(result.data);
  };

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      return;
    }

    let cancelled = false;

    const loadTuitions = async () => {
      try {
        const tokenResponse = await authClient.token();

        if (tokenResponse.error || !tokenResponse.data?.token) {
          throw new Error('Please sign in again.');
        }

        if (cancelled) return;

        const response = await fetch(`${API_URL}/tutor/my-tuitions`, {
          headers: {
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to load your tuitions');
        }

        if (!cancelled) {
          setTuitions(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load your tuitions',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadTuitions();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, isPending]);

  const openEditModal = (tuition: Tuition) => {
    setEditingTuition(tuition);

    setForm({
      title: tuition.title,
      subject: tuition.subject,
      classLevel: tuition.classLevel,
      mode: tuition.mode,
      location: tuition.location || '',
      monthlyFee: String(tuition.monthlyFee),
      daysPerWeek: String(tuition.daysPerWeek),
      bannerImage: tuition.bannerImage,
      description: tuition.description,
    });
  };

  const closeEditModal = () => {
    setEditingTuition(null);
    setForm(emptyForm);
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingTuition) return;

    const requiresLocation = form.mode === 'Offline';

    if (requiresLocation && !form.location.trim()) {
      toast.error('Please enter a location for Offline tuition.');
      return;
    }

    setSaving(true);

    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Please sign in again.');
      }

      const response = await fetch(
        `${API_URL}/tutor/my-tuitions/${editingTuition._id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
          body: JSON.stringify({
            ...form,
            location: form.mode === 'Online' ? '' : form.location.trim(),
            monthlyFee: Number(form.monthlyFee),
            daysPerWeek: Number(form.daysPerWeek),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update tuition');
      }

      toast.success('Tuition updated successfully!');
      closeEditModal();

      await fetchTuitions(tokenResponse.data.token);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update tuition',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (tuition: Tuition) => {
    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Please sign in again.');
      }

      const response = await fetch(
        `${API_URL}/tutor/my-tuitions/${tuition._id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
          body: JSON.stringify({
            isActive: !tuition.isActive,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update status');
      }

      setTuitions(current =>
        current.map(item =>
          item._id === tuition._id
            ? { ...item, isActive: !item.isActive }
            : item,
        ),
      );

      toast.success(
        tuition.isActive
          ? 'Tuition closed successfully'
          : 'Tuition activated successfully',
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update status',
      );
    }
  };

  const handleDelete = async (tuition: Tuition) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tuition.title}"?`,
    );

    if (!confirmed) return;

    try {
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error('Please sign in again.');
      }

      const response = await fetch(
        `${API_URL}/tutor/my-tuitions/${tuition._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${tokenResponse.data.token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete tuition');
      }

      setTuitions(current => current.filter(item => item._id !== tuition._id));

      toast.success('Tuition deleted successfully');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete tuition',
      );
    }
  };

  const statusStyle = (status: Tuition['approvalStatus']) => {
    if (status === 'approved') {
      return 'bg-green-100 text-green-700';
    }

    if (status === 'rejected') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-amber-100 text-amber-700';
  };

  return (
    <DashboardLayout
      role="tutor"
      title="My Tuitions"
      description="View and manage all your tuition listings."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Your Tuition Listings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your posted tuition requests and their status.
            </p>
          </div>

          <span className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
            {tuitions.length} Tuitions
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-indigo-600" size={32} />
          </div>
        ) : tuitions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BookOpen className="mx-auto text-slate-400" size={42} />
            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No Tuitions Found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              You have not posted any tuition listings yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {tuitions.map(tuition => (
              <article
                key={tuition._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="h-48 shrink-0 bg-slate-100 sm:h-auto sm:w-40">
                    {tuition.bannerImage && (
                      <img
                        src={tuition.bannerImage}
                        alt={tuition.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(tuition.approvalStatus)}`}
                      >
                        {tuition.approvalStatus}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          tuition.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {tuition.isActive ? 'Active' : 'Closed'}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-slate-900">
                      {tuition.title}
                    </h3>

                    <p className="mt-1 text-sm text-indigo-600">
                      {tuition.subject} · {tuition.classLevel}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                      <p className="flex items-center gap-2">
                        {tuition.mode === 'Offline' ? (
                          <MapPin size={16} />
                        ) : (
                          <BookOpen size={16} />
                        )}
                        {tuition.mode === 'Online'
                          ? 'Online'
                          : `${tuition.location || 'Location not specified'} · Offline`}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {tuition.daysPerWeek} Days / Week
                      </p>

                      <p className="font-bold text-slate-900">
                        ৳{tuition.monthlyFee.toLocaleString('en-BD')} / Month
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button
                        onClick={() => openEditModal(tuition)}
                        className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleToggleStatus(tuition)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        {tuition.isActive ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                        {tuition.isActive ? 'Close' : 'Activate'}
                      </button>

                      <button
                        onClick={() => handleDelete(tuition)}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {editingTuition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Edit Tuition
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update your tuition information.
                </p>
              </div>

              <button
                onClick={closeEditModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close edit form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Tuition Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Subject
                  </label>
                  <input
                    required
                    value={form.subject}
                    onChange={e =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Class Level
                  </label>
                  <input
                    required
                    value={form.classLevel}
                    onChange={e =>
                      setForm({ ...form, classLevel: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Mode
                  </label>
                  <select
                    value={form.mode}
                    onChange={e => {
                      const selectedMode = e.target.value as
                        | 'Online'
                        | 'Offline';

                      setForm({
                        ...form,
                        mode: selectedMode,
                        location:
                          selectedMode === 'Online' ? '' : form.location,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                {form.mode === 'Offline' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Location
                    </label>
                    <input
                      required
                      value={form.location}
                      onChange={e =>
                        setForm({ ...form, location: e.target.value })
                      }
                      placeholder="Enter your tuition location"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                {form.mode === 'Online' && (
                  <div className="flex items-center rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
                    Online tuition selected. Location is not required.
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Monthly Fee (BDT)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.monthlyFee}
                    onChange={e =>
                      setForm({ ...form, monthlyFee: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Days Per Week
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="7"
                    value={form.daysPerWeek}
                    onChange={e =>
                      setForm({ ...form, daysPerWeek: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Banner Image URL
                  </label>
                  <input
                    required
                    type="url"
                    value={form.bannerImage}
                    onChange={e =>
                      setForm({ ...form, bannerImage: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
