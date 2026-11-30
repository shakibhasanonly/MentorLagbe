'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import {
  ImagePlus,
  Loader2,
  Upload,
  BookOpen,
  MapPin,
  CalendarDays,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const subjects = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Science',
  'Higher Mathematics',
  'Accounting',
  'ICT',
  'Bangla',
  'Other',
];

const classLevels = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'SSC',
  'HSC',
  'University',
  'IELTS',
];

export default function PostTuitionPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [bannerImage, setBannerImage] = useState('');
  const [preview, setPreview] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    classLevel: '',
    mode: 'Online',
    location: '',
    monthlyFee: '',
    daysPerWeek: '5',
    description: '',
  });

  // Check login and tutor role
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace('/sign-in');
      return;
    }

    if (session.user.role !== 'tutor') {
      toast.error('Only tutors can post a tuition.');
      router.replace('/dashboard');
    }
  }, [isPending, session, router]);

  // Handle form fields
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle banner image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    setImageFile(file);
    setBannerImage('');

    const imagePreview = URL.createObjectURL(file);
    setPreview(imagePreview);
  };

  // Upload image to ImgBB
  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) {
      toast.error('Please select a banner image.');
      return null;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      toast.error('ImgBB API Key is missing.');
      return null;
    }

    try {
      setUploading(true);

      const uploadData = new FormData();
      uploadData.append('image', imageFile);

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

      const imageUrl = result.data.url;

      setBannerImage(imageUrl);
      toast.success('Banner image uploaded successfully!');

      return imageUrl;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Image upload failed.',
      );

      return null;
    } finally {
      setUploading(false);
    }
  };

  // Submit tuition
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

    if (!session?.user) {
      toast.error('Please sign in first.');
      router.push('/sign-in');
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.subject ||
      !formData.classLevel ||
      !formData.location.trim() ||
      !formData.description.trim()
    ) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const monthlyFee = Number(formData.monthlyFee);
    const daysPerWeek = Number(formData.daysPerWeek);

    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      toast.error('Please enter a valid monthly fee.');
      return;
    }

    if (!Number.isInteger(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7) {
      toast.error('Days per week must be between 1 and 7.');
      return;
    }

    setSubmitting(true);

    try {
      // Upload image before submitting the tuition
      let imageUrl = bannerImage;

      if (!imageUrl) {
        const uploadedUrl = await uploadImage();

        if (!uploadedUrl) {
          return;
        }

        imageUrl = uploadedUrl;
      }

      // Get BetterAuth JWT
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error('Session expired. Please sign in again.');
        return;
      }

      // Send tuition information to backend
      const response = await fetch(`${API_URL}/tuitions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          monthlyFee,
          daysPerWeek,
          bannerImage: imageUrl,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to post tuition.');
      }

      toast.success(
        'Tuition submitted successfully! Waiting for admin approval.',
      );

      router.push('/dashboard/tutor');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading and role check
  if (isPending || !session?.user || session.user.role !== 'tutor') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Page heading */}
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold text-indigo-600">
          TUTOR DASHBOARD
        </p>

        <h1 className="text-3xl font-bold text-slate-900">Post a Tuition</h1>

        <p className="mt-2 text-slate-500">
          Share your tuition requirements and connect with students.
        </p>
      </div>

      {/* Tuition form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        {/* Tuition title */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Tuition Title *
          </label>

          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Example: Mathematics Tutor Needed for Class 9"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Subject and class */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Subject *
            </label>

            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="">Select Subject</option>

              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Class Level *
            </label>

            <select
              name="classLevel"
              value={formData.classLevel}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="">Select Class</option>

              {classLevels.map(level => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mode and location */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Tuition Mode *
            </label>

            <select
              name="mode"
              value={formData.mode}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Location *
            </label>

            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Example: Dhanmondi, Dhaka"
                required
                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Monthly fee and days */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Monthly Fee (BDT) *
            </label>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-slate-500">
                ৳
              </span>

              <input
                name="monthlyFee"
                type="number"
                min="1"
                value={formData.monthlyFee}
                onChange={handleChange}
                placeholder="5000"
                required
                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Days Per Week *
            </label>

            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <select
                name="daysPerWeek"
                value={formData.daysPerWeek}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
              >
                {[1, 2, 3, 4, 5, 6, 7].map(day => (
                  <option key={day} value={day}>
                    {day} Days
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Description *
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the tuition requirements, schedule and other details..."
            rows={5}
            required
            className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>

        {/* Banner image */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Banner Image *
          </label>

          <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center transition hover:border-indigo-400 hover:bg-indigo-50">
            {preview ? (
              <img
                src={preview}
                alt="Tuition banner preview"
                className="max-h-56 w-full rounded-lg object-cover"
              />
            ) : (
              <>
                <ImagePlus className="mb-3 h-10 w-10 text-indigo-500" />

                <span className="font-semibold text-slate-700">
                  Choose a banner image
                </span>

                <span className="mt-1 text-sm text-slate-500">
                  PNG, JPG or JPEG (Maximum 5 MB)
                </span>
              </>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {imageFile && (
            <p className="mt-2 text-sm text-slate-500">
              Selected: {imageFile.name}
            </p>
          )}

          {uploading && (
            <p className="mt-2 flex items-center gap-2 text-sm text-indigo-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading image to ImgBB...
            </p>
          )}

          {bannerImage && (
            <p className="mt-2 text-sm font-medium text-green-600">
              Image uploaded successfully.
            </p>
          )}
        </div>

        {/* Approval notice */}
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0" />

            <p>
              Your tuition will be submitted for admin approval. It will appear
              in Browse Tuitions after approval.
            </p>
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={submitting || uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5" />
              Submit Tuition
            </>
          )}
        </button>
      </form>
    </div>
  );
}
