import {
  CheckCircle2,
  EyeOff,
  ImagePlus,
  Lock,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { api } from '../lib/api.ts';
import type {
  AuthUser,
  Department,
  PageView,
  ReportItem,
  ReportPriority,
} from '../types.ts';

interface ReportFormPageProps {
  departments: Department[];
  user: AuthUser | null;
  onNavigate: (page: PageView) => void;
  onRequireAuth: () => void;
  onSubmitted: (report: ReportItem) => void;
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp'];

export function ReportFormPage({
  departments,
  user,
  onNavigate,
  onRequireAuth,
  onSubmitted,
}: ReportFormPageProps) {
  const [title, setTitle] = useState('');
  const [departmentId, setDepartmentId] = useState<number>(
    departments[0]?.id ?? 1
  );
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<ReportPriority>('Medium');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdReport, setCreatedReport] = useState<ReportItem | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Please upload a PNG, JPEG, or WEBP image file.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image attachment must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setImageMime(file.type);
        setImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageMime(null);
    setImageName(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (title.trim().length < 5) {
      setError('Please provide a descriptive issue title (at least 5 characters).');
      return;
    }
    if (location.trim().length < 3) {
      setError('Please specify the campus location (e.g., Block B, Lab 2).');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please provide a detailed description (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createReport({
        title: title.trim(),
        description: description.trim(),
        departmentId,
        location: location.trim(),
        priority,
        isAnonymous,
        imageData: imagePreview ?? undefined,
        imageMime: imageMime ?? undefined,
        imageName: imageName ?? undefined,
      });

      setCreatedReport(res.report);
      setTitle('');
      setLocation('');
      setDescription('');
      setPriority('Medium');
      setIsAnonymous(false);
      clearImage();
      onSubmitted(res.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
          Report a Campus Issue
        </h1>
        <p className="text-sm text-[#526079]">
          Submit a verified facility or student experience issue to the relevant NUTECH
          operations department.
        </p>
      </div>

      {!user && (
        <div className="bg-white rounded-xl border border-[#356DFF]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#356DFF] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <h2 className="font-display text-sm font-bold text-[#101B35]">
                Student Sign-In Required to Submit
              </h2>
              <p className="text-xs text-[#526079]">
                Sign in or register your NUTECH student account to log issues and receive
                status updates. Even anonymous reports require verified sign-in for spam
                prevention.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-4 py-2.5 rounded-lg bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {createdReport && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-display text-sm font-bold text-emerald-950">
                Report {createdReport.referenceCode} Submitted Successfully
              </p>
              <p className="text-xs text-emerald-800">
                Routed to {createdReport.departmentName}. You can track progress in your
                Student Dashboard.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Track in Dashboard
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#101B35]/10 p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="issue-title"
            className="block text-sm font-semibold text-[#101B35]"
          >
            Issue Title
          </label>
          <input
            id="issue-title"
            type="text"
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Broken air conditioning unit in Academic Block A Room 302"
            className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="issue-dept"
              className="block text-sm font-semibold text-[#101B35]"
            >
              Department
            </label>
            <select
              id="issue-dept"
              value={departmentId}
              onChange={(e) => setDepartmentId(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="issue-location"
              className="block text-sm font-semibold text-[#101B35]"
            >
              Exact Location
            </label>
            <input
              id="issue-location"
              type="text"
              required
              maxLength={140}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Block B, 2nd Floor Lab 4"
              className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#101B35]">
            Urgency / Priority
          </span>
          <div className="grid grid-cols-3 gap-3">
            {(['Low', 'Medium', 'High'] as ReportPriority[]).map((level) => {
              const active = priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriority(level)}
                  aria-pressed={active}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#101B35] text-white border-[#101B35]'
                      : 'bg-[#F5F7FB] text-[#101B35] border-[#101B35]/15 hover:bg-white'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="issue-desc"
            className="block text-sm font-semibold text-[#101B35]"
          >
            Detailed Description
          </label>
          <textarea
            id="issue-desc"
            required
            rows={5}
            maxLength={2500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, when it started, and how it affects students or classes..."
            className="w-full p-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35] leading-relaxed"
          />
        </div>

        {/* Optional Image Upload */}
        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#101B35]">
            Photo Evidence (Optional · PNG, JPG, WEBP up to 2 MB)
          </span>
          {!imagePreview ? (
            <label className="flex items-center justify-center gap-3 px-4 py-6 rounded-xl border border-dashed border-[#101B35]/25 bg-[#F5F7FB] hover:bg-[#EAEFF7] transition-colors cursor-pointer">
              <ImagePlus className="w-5 h-5 text-[#356DFF]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#101B35]">
                Choose an image from your device
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="relative rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] p-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={imagePreview}
                  alt="Selected report attachment preview"
                  className="w-16 h-16 rounded-lg object-cover border border-[#101B35]/10 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#101B35] truncate">
                    {imageName}
                  </p>
                  <p className="text-xs text-[#526079]">{imageMime}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          )}
        </div>

        {/* Anonymous Toggle */}
        <div className="p-4 rounded-xl bg-[#F5F7FB] border border-[#101B35]/10 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <EyeOff className="w-5 h-5 text-[#101B35] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-0.5">
              <label
                htmlFor="anon-toggle"
                className="block text-sm font-semibold text-[#101B35] cursor-pointer"
              >
                Submit Anonymously
              </label>
              <p className="text-xs text-[#526079]">
                Your name and email are hidden from all students and public feeds.
                Authorized campus administrators retain audit accountability.
              </p>
            </div>
          </div>
          <input
            id="anon-toggle"
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="w-5 h-5 mt-0.5 accent-[#356DFF] cursor-pointer shrink-0"
          />
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="px-5 py-2.5 rounded-xl border border-[#101B35]/15 text-sm font-semibold text-[#101B35] hover:bg-[#F5F7FB] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Submitting Report...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
