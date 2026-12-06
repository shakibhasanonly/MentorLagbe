'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function PostTuitionPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [mode, setMode] = useState('');
  const [location, setLocation] = useState('');
  const [monthlyFee, setMonthlyFee] = useState('');
  const [daysPerWeek, setDaysPerWeek] = useState('');
  const [description, setDescription] = useState('');

  const [bannerImage, setBannerImage] = useState('');
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const requiresLocation = mode === 'Offline' || mode === 'Both';

  // Select image and upload to ImgBB
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setBannerImage('');

    const imagePreview = URL.createObjectURL(file);
    setPreview(imagePreview);

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      toast.error('ImgBB API Key is missing.');
      return;
    }

    try {
      setUploading(true);

      const uploadData = new FormData();
      uploadData.append('image', file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: 'POST',
          body: uploadData,
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.error?.message || 'Image upload failed.');
      }

      setBannerImage(result.data.url);
      toast.success('Banner image uploaded successfully!');
    } catch (error) {
      setBannerImage('');

      toast.error(
        error instanceof Error ? error.message : 'Image upload failed.',
      );
    } finally {
      setUploading(false);
    }
  };

  // Submit tuition
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (uploading) {
      toast.error('Please wait until image upload finishes.');
      return;
    }

    if (!bannerImage) {
      toast.error('Please upload a banner image first.');
      return;
    }

    if (
      !title.trim() ||
      !subject ||
      !classLevel ||
      !mode ||
      !monthlyFee ||
      !daysPerWeek ||
      !description.trim()
    ) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (requiresLocation && !location.trim()) {
      toast.error('Please enter a location for Offline or Both tuition.');
      return;
    }

    const fee = Number(monthlyFee);
    const days = Number(daysPerWeek);

    if (!Number.isFinite(fee) || fee <= 0) {
      toast.error('Please enter a valid monthly fee.');
      return;
    }

    if (!Number.isInteger(days) || days < 1 || days > 7) {
      toast.error('Please select valid days per week.');
      return;
    }

    try {
      setSubmitting(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        toast.error('Please sign in again.');
        return;
      }

      const tuitionData = {
        title: title.trim(),
        subject,
        classLevel,
        mode,
        location: requiresLocation ? location.trim() : '',
        monthlyFee: fee,
        daysPerWeek: days,
        description: description.trim(),
        bannerImage,
      };

      const response = await fetch(`${API_URL}/tuitions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tuitionData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to post tuition.');
      }

      toast.success(
        'Tuition submitted successfully! Waiting for admin approval.',
      );

      router.push('/dashboard/tutor/my-tuitions');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="tutor"
      title="Post a Tuition"
      description="Create a tuition listing and connect with students."
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Post a Tuition
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Create a tuition listing and connect with students.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          {/* Tuition Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Tuition Title *
            </label>

            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Need a Mathematics Tutor"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Subject and Class Level */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Subject *
              </label>

              <select
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select Subject</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
                <option value="Programming">Programming</option>
                <option value="IELTS">IELTS</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Class Level *
              </label>

              <select
                value={classLevel}
                onChange={e => setClassLevel(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select Class</option>
                <option value="Class 1-5">Class 1-5</option>
                <option value="Class 6-8">Class 6-8</option>
                <option value="Class 9-10">Class 9-10</option>
                <option value="HSC">HSC</option>
                <option value="University">University</option>
                <option value="Admission">Admission</option>
              </select>
            </div>
          </div>

          {/* Tuition Mode */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Tuition Mode *
              </label>

              <select
                value={mode}
                onChange={e => {
                  const selectedMode = e.target.value;
                  setMode(selectedMode);

                  if (selectedMode === 'Online') {
                    setLocation('');
                  }
                }}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select Mode</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Both">Both</option>
              </select>
            </div>

            {/* Location: Only Offline and Both */}
            {requiresLocation && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Location *
                </label>

                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Khulna"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            )}
          </div>

          {mode === 'Online' && (
            <p className="text-xs text-green-600">
              Online tuition selected. Location is not required.
            </p>
          )}

          {/* Monthly Fee and Days */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Monthly Fee (BDT) *
              </label>

              <input
                type="number"
                min="1"
                value={monthlyFee}
                onChange={e => setMonthlyFee(e.target.value)}
                placeholder="e.g. 5000"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Days Per Week *
              </label>

              <select
                value={daysPerWeek}
                onChange={e => setDaysPerWeek(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select Days</option>
                <option value="2">2 Days</option>
                <option value="3">3 Days</option>
                <option value="4">4 Days</option>
                <option value="5">5 Days</option>
                <option value="6">6 Days</option>
                <option value="7">7 Days</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description *
            </label>

            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the tuition requirements..."
              rows={5}
              required
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Banner Image */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Banner Image *
            </label>

            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageChange}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            />

            <p className="mt-2 text-xs text-gray-500">
              PNG, JPG or JPEG. Maximum file size: 5 MB.
            </p>

            {preview && (
              <div className="mt-4">
                <img
                  src={preview}
                  alt="Tuition banner preview"
                  className="h-52 w-full rounded-xl border border-gray-200 object-cover"
                />
              </div>
            )}

            {uploading && (
              <p className="mt-3 text-sm font-medium text-blue-600">
                Uploading image to ImgBB...
              </p>
            )}

            {bannerImage && !uploading && (
              <p className="mt-3 text-sm font-medium text-green-600">
                Image uploaded successfully.
              </p>
            )}
          </div>

          {/* Approval Notice */}
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Your tuition will remain pending until an admin reviews and approves
            it.
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading
              ? 'Uploading Image...'
              : submitting
                ? 'Submitting...'
                : 'Submit Tuition'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
