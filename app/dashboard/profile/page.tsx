'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Image from 'next/image';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import {
  Crown,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Camera,
  UserRound,
  Mail,
  Phone,
  FileText,
  Save,
  X,
  Shield,
  Users,
  ClipboardCheck,
  ChartNoAxesCombined,
  LockKeyhole,
} from 'lucide-react';

type UserRole = 'student' | 'tutor' | 'admin';
type UserPlan = 'free' | 'pro';

type ProfileData = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: string;
  role: UserRole;
  plan: UserPlan;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function ProfileForm({
  initialData,
  accountRole,
  userPlan,
}: {
  initialData: ProfileData;
  accountRole: UserRole;
  userPlan: UserPlan;
}) {
  const [name, setName] = useState(initialData.name);
  const [email] = useState(initialData.email);
  const [phone, setPhone] = useState(initialData.phone);
  const [bio, setBio] = useState(initialData.bio);
  const [image, setImage] = useState(initialData.image);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const roleDetails = {
    student: {
      label: 'Student',
      icon: GraduationCap,
      description: 'Learning and finding the right tutor',
    },
    tutor: {
      label: 'Tutor',
      icon: BookOpen,
      description: 'Teaching and sharing knowledge',
    },
    admin: {
      label: 'Platform Administrator',
      icon: ShieldCheck,
      description: 'Managing the MentorLagbe platform',
    },
  };

  const RoleIcon = roleDetails[accountRole].icon;
  const isAdmin = accountRole === 'admin';

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      toast.error('ImgBB API key is missing. Check your .env.local file.');
      e.target.value = '';
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: 'POST',
          body: formData,
        },
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error('ImgBB returned an invalid response.');
      }

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.error?.message || 'ImgBB upload failed.');
      }

      setImage(result.data.url);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Image upload error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Image upload failed.',
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    setImage('');
    toast.success(
      'Profile image removed. Save changes to update your profile.',
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter your full name.');
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error('Authentication token not found.');
      }

      const response = await fetch(`${API_URL}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          image,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update profile.');
      }

      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      role={accountRole}
      title="My Profile"
      description="Manage your personal information and account preferences."
    >
      <div className="mx-auto min-w-0 w-full max-w-5xl space-y-5 overflow-hidden pb-10">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and account preferences.
          </p>
        </div>

        {/* Premium Profile Header */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 shadow-lg sm:p-9">
          <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full border-35 border-white/5" />
          <div className="absolute -bottom-24 right-36 h-64 w-64 rounded-full border-35 border-white/5" />

          <div className="relative flex min-w-0 flex-col items-center gap-5 sm:flex-row sm:gap-6">
            {/* Profile Picture and Badge */}
            <div className="relative z-10 flex shrink-0 flex-col items-center gap-2 pb-3">
              {/* Profile Picture Wrapper */}
              <div className="relative h-28 w-28 sm:h-32 sm:w-32">
                {/* Profile Picture */}
                <div className="absolute inset-0 overflow-hidden rounded-full border-4 border-white/30 bg-white/15 shadow-xl">
                  {image ? (
                    <Image
                      src={image}
                      alt={name || 'Profile'}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="text-4xl font-bold text-white sm:text-5xl">
                        {name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Admin / Pro Badge */}
                {isAdmin ? (
                  <div className="absolute -bottom-1 -right-1 z-20 flex h-10 w-10 items-center justify-center rounded-full border-4 border-indigo-700 bg-amber-400 text-amber-950 shadow-lg">
                    <ShieldCheck size={19} strokeWidth={2.8} />
                  </div>
                ) : userPlan === 'pro' ? (
                  <div className="absolute -bottom-1 -right-1 z-20 flex h-10 w-10 items-center justify-center rounded-full border-4 border-indigo-700 bg-amber-400 text-amber-950 shadow-lg">
                    <Crown size={19} fill="currentColor" />
                  </div>
                ) : null}

                {/* Change Profile Picture Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute right-0 top-1 z-30 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-white text-indigo-700 shadow-md transition hover:bg-indigo-50"
                  aria-label="Change profile picture"
                >
                  <Camera size={17} />
                </button>
              </div>
            </div>

            {/* Name and Role */}
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <p className="mb-1 text-sm font-medium text-indigo-100">
                {isAdmin
                  ? 'Welcome, Platform Authority'
                  : 'Welcome to MentorLagbe'}
              </p>

              <h2 className="wrap-break-word text-2xl font-bold text-white sm:text-3xl">
                {name || 'Your Name'}
              </h2>

              <p className="mt-2 flex items-center justify-center gap-2 break-all text-sm text-indigo-100 sm:justify-start">
                <Mail size={15} className="shrink-0" />
                {email}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold text-white">
                  <RoleIcon size={15} />
                  {roleDetails[accountRole].label}
                </span>

                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400 px-4 py-2 text-xs font-extrabold text-amber-950">
                    <Crown size={14} fill="currentColor" />
                    PLATFORM AUTHORITY
                  </span>
                ) : userPlan === 'pro' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400 px-4 py-2 text-xs font-extrabold text-amber-950">
                    <Crown size={14} fill="currentColor" />
                    PRO MEMBER
                  </span>
                ) : (
                  <span className="rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold text-white">
                    FREE PLAN
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="min-w-0 space-y-5 lg:col-span-1">
            {/* Account Role */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Shield size={21} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Account Role</h3>
                  <p className="text-xs text-slate-500">Your account type</p>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <RoleIcon size={23} />
                  </div>
                  <div className="min-w-0">
                    <p className="wrap-break-word text-base font-bold text-indigo-800">
                      {roleDetails[accountRole].label}
                    </p>
                    <p className="mt-0.5 text-xs text-indigo-600">
                      {roleDetails[accountRole].description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Executive Access */}
            {isAdmin ? (
              <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
                <div className="bg-linear-to-br from-[#211B4B] via-[#302568] to-[#49358A] p-5 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-400/15 text-amber-300">
                      <Crown size={22} fill="currentColor" />
                    </div>
                    <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-[10px] font-extrabold tracking-wider text-amber-300">
                      EXCLUSIVE ACCESS
                    </span>
                  </div>

                  <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-indigo-200">
                    Account Access
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold text-white">
                    Executive Access
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-indigo-100">
                    Full platform management privileges.
                  </p>
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Users size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        User Management
                      </p>
                      <p className="text-xs text-slate-500">
                        Manage platform accounts
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <ClipboardCheck size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Tuition Approval
                      </p>
                      <p className="text-xs text-slate-500">
                        Review tuition submissions
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <ChartNoAxesCombined size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Platform Overview
                      </p>
                      <p className="text-xs text-slate-500">
                        Monitor platform activity
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                      <LockKeyhole size={15} />
                      Administrator privileges enabled
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Student and Tutor Subscription */
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Crown size={21} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Subscription</h3>
                    <p className="text-xs text-slate-500">Your current plan</p>
                  </div>
                </div>

                {userPlan === 'pro' ? (
                  <div className="rounded-xl border border-amber-200 bg-linear-to-br from-amber-50 to-yellow-50 p-4">
                    <div className="flex items-center gap-2">
                      <Crown
                        size={23}
                        className="text-amber-600"
                        fill="currentColor"
                      />
                      <span className="text-lg font-extrabold text-amber-800">
                        PRO Member
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-amber-700">
                      Enjoy your premium MentorLagbe membership benefits.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-bold text-slate-700">Free Plan</p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      You are currently using the free membership plan.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Personal Information */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-2">
            <div className="mb-7 border-b border-slate-100 pb-5">
              <h3 className="text-xl font-bold text-slate-900">
                Personal Information
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Update your personal details and profile picture.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="min-w-0 space-y-5">
              {/* Profile Picture Upload */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Profile Picture
                </label>

                <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-3 sm:flex-row sm:items-center sm:p-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {image ? (
                      <Image
                        src={image}
                        alt="Profile preview"
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <UserRound size={34} className="text-slate-300" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">
                      Upload a profile photo
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      JPG, PNG, GIF or other image formats. Maximum file size 5
                      MB.
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Camera size={15} />
                        {uploading ? 'Uploading...' : 'Choose Image'}
                      </button>

                      {image && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          disabled={uploading}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <X size={15} />
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />

                {uploading && (
                  <p className="mt-2 text-sm font-medium text-indigo-600">
                    Uploading image to ImgBB...
                  </p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <UserRound size={16} className="text-indigo-500" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  maxLength={100}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Mail size={16} className="text-indigo-500" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Your registered email address cannot be changed here.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Phone size={16} className="text-indigo-500" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  maxLength={20}
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <FileText size={16} className="text-indigo-500" />
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Tell us a little about yourself..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {bio.length}/500
                </p>
              </div>

              {/* Save Button */}
              <div className="border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Save size={17} />
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error('Authentication token not found.');
        }

        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok || !result.success || !result.user) {
          throw new Error(result.message || 'Failed to load profile.');
        }

        if (cancelled) return;

        const user = result.user;

        setProfile({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          bio: user.bio || '',
          image: user.image || '',
          role:
            user.role === 'tutor' || user.role === 'admin'
              ? user.role
              : 'student',
          plan: user.plan === 'pro' ? 'pro' : 'free',
        });
      } catch (error) {
        if (cancelled) return;

        console.error('Profile loading error:', error);
        setLoadError(true);

        toast.error(
          error instanceof Error ? error.message : 'Failed to load profile.',
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [session, isPending]);

  if (isPending || (session && loading)) {
    return (
      <DashboardLayout
        role="student"
        title="My Profile"
        description="Loading your profile information."
      >
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm font-medium text-slate-500">
            Loading profile...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (!session) {
    return (
      <DashboardLayout
        role="student"
        title="My Profile"
        description="Sign in to view your profile."
      >
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-slate-600">
            Please sign in to view your profile.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile || loadError) {
    return (
      <DashboardLayout
        role="student"
        title="My Profile"
        description="Unable to load profile information."
      >
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
          <p className="text-sm text-slate-600">
            Unable to load profile information.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <ProfileForm
      initialData={profile}
      accountRole={profile.role}
      userPlan={profile.plan}
    />
  );
}
