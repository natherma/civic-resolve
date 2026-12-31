import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  LocateFixed,
  MapPin,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../data/seed';
import type {
  CategoryId,
  CreateTicketInput,
  SavedLocation,
  Ticket,
} from '../../types/civic';
import { formatCoords, getCategory } from '../../utils/format';
import { compressImage } from '../../utils/image';
import { CategoryIcon } from '../ui/CategoryIcon';

interface ReportWizardProps {
  location: SavedLocation;
  tickets: Ticket[];
  onSubmit: (input: CreateTicketInput) => Promise<void>;
  onSupportExisting: (ticket: Ticket) => void;
  onChangeLocation: () => void;
  onCancel: () => void;
}

export function ReportWizard({
  location,
  tickets,
  onSubmit,
  onSupportExisting,
  onChangeLocation,
  onCancel,
}: ReportWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [categoryId, setCategoryId] = useState<CategoryId>('roads');
  const [subIssue, setSubIssue] = useState(CATEGORIES[0].subIssues[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(11.0168);
  const [lng, setLng] = useState(76.9558);
  const [gpsStatus, setGpsStatus] = useState('Default ward pin ready — tap to capture live GPS.');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoDataUrls, setPhotoDataUrls] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [ignoreDuplicate, setIgnoreDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedCat = getCategory(categoryId);

  const duplicateCandidate = useMemo(
    () =>
      tickets.find(
        (t) =>
          t.location.wardId === location.wardId &&
          t.categoryId === categoryId &&
          t.status !== 'Resolved',
      ),
    [tickets, location.wardId, categoryId],
  );

  function pickCategory(id: CategoryId) {
    setCategoryId(id);
    const cat = getCategory(id);
    setSubIssue(cat.subIssues[0]);
    setIgnoreDuplicate(false);
  }

  function handleCaptureGps() {
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable in this browser.');
      return;
    }
    setGpsStatus('Capturing exact coordinates…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGpsStatus('Live GPS pin captured accurately.');
      },
      () => {
        setGpsStatus('Permission denied — keeping default street pin.');
      },
      { enableHighAccuracy: true, timeout: 7000 },
    );
  }

  async function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const maxBytes = 5 * 1024 * 1024;
    const incoming = Array.from(e.target.files ?? []).slice(0, 3 - photoFiles.length);
    e.target.value = '';
    for (const file of incoming) {
      if (!allowed.includes(file.type)) {
        setUploadError('Only JPG, PNG, or WebP images are allowed.');
        continue;
      }
      if (file.size > maxBytes) {
        setUploadError('Each photo must be 5 MB or smaller.');
        continue;
      }
      const { file: compressed, previewUrl } = await compressImage(file);
      setPhotoDataUrls((prev) => [...prev.slice(0, 2), previewUrl]);
      setPhotoFiles((prev) => [...prev.slice(0, 2), compressed]);
    }
  }

  function removePhoto(index: number) {
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setPhotoDataUrls((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleFinalSubmit() {
    setSubmitting(true);
    try {
      await onSubmit({
        categoryId,
        subIssue,
        title: title.trim() || `${subIssue} on ${location.streetName}`,
        description:
          description.trim() || `${selectedCat.name} issue reported at ${location.streetName}.`,
        location,
        landmark,
        lat,
        lng,
        photoFiles,
        photoDataUrls,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={step === 1 ? onCancel : () => setStep((s) => (s - 1) as 1 | 2)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 1 ? 'Cancel' : 'Back'}
        </button>
        <span className="text-xs font-semibold text-slate-500">Step {step} of 3</span>
      </div>

      {/* Step Indicator */}
      <div className="mb-5 grid grid-cols-3 gap-2">
        {[
          { num: 1, label: 'Category' },
          { num: 2, label: 'Photo & GPS' },
          { num: 3, label: 'Confirm' },
        ].map((s) => (
          <div key={s.num} className="space-y-1.5">
            <div
              className={`h-1.5 rounded-full transition ${
                step >= s.num ? 'bg-blue-700' : 'bg-slate-200'
              }`}
            />
            <div
              className={`flex items-center gap-1 text-xs font-medium ${
                step === s.num ? 'text-blue-800' : 'text-slate-500'
              }`}
            >
              {step > s.num && <Check className="h-3.5 w-3.5 text-blue-700" />}
              <span>{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Step 1: Category & Sub-issue */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">What type of civic issue is it?</h2>
            <p className="text-xs text-slate-500">
              Your complaint automatically routes to the right municipal department.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CATEGORIES.map((c) => {
              const active = c.id === categoryId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCategory(c.id)}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <CategoryIcon categoryId={c.id} size="sm" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{c.shortName}</div>
                    <div className="text-[11px] text-slate-500">SLA {c.slaHours}h</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Specific Issue Type ({selectedCat.name})
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedCat.subIssues.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubIssue(sub)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    subIssue === sub
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
          >
            Continue to Photo & GPS
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Step 2: Photo & GPS & Details */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
            <CategoryIcon categoryId={categoryId} size="sm" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-blue-900">
                {selectedCat.name} · {subIssue}
              </div>
              <div className="text-xs text-blue-700">Routes to {selectedCat.defaultDeptName}</div>
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Short Headline
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g. ${subIssue} near ${location.streetName}`}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe severity, hazards, or how long it has been an issue…"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Nearby Landmark (Optional)
              </label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Opposite Govt School Gate"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {/* Photo Upload */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Photo Evidence (up to 3)
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
              {uploadError && (
                <p className="mb-2 text-xs font-medium text-rose-600">{uploadError}</p>
              )}
              <div className="flex flex-wrap gap-2.5">
                {photoDataUrls.map((url, idx) => (
                  <div key={idx} className="relative h-20 w-24 overflow-hidden rounded-xl border border-slate-200">
                    <img src={url} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-slate-900"
                      aria-label="Remove photo"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {photoDataUrls.length < 3 && (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-20 flex-1 min-w-[140px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-600 transition hover:border-blue-500 hover:bg-blue-50/40 hover:text-blue-800"
                  >
                    <Camera className="h-5 w-5" />
                    Add / Take Photo
                  </button>
                )}
              </div>
            </div>

            {/* GPS Pin Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                <div>
                  <div className="font-mono text-xs font-semibold text-slate-900">
                    {formatCoords(lat, lng)}
                  </div>
                  <div className="text-xs text-slate-500">{gpsStatus}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCaptureGps}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                Use Live GPS
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(3)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
          >
            Review Complaint
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Step 3: Duplicate Check + Final Confirm */}
      {step === 3 && (
        <div className="space-y-4">
          {duplicateCandidate && !ignoreDuplicate && (
            <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h3 className="text-sm font-bold text-amber-900">
                    Similar open ticket already exists in Ward {location.wardNumber}
                  </h3>
                  <p className="mt-1 text-xs text-amber-800">
                    <strong className="font-mono">{duplicateCandidate.ticketCode}:</strong>{' '}
                    {duplicateCandidate.title} ({duplicateCandidate.upvoteCount} residents affected)
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSupportExisting(duplicateCandidate)}
                  className="flex-1 rounded-xl bg-amber-700 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  Support Existing Ticket Instead
                </button>
                <button
                  type="button"
                  onClick={() => setIgnoreDuplicate(true)}
                  className="rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100/50"
                >
                  It&apos;s Different — File New
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <CategoryIcon categoryId={categoryId} size="lg" />
              <div>
                <div className="text-xs font-medium text-blue-700">
                  {selectedCat.name} · {subIssue}
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {title.trim() || `${subIssue} on ${location.streetName}`}
                </h3>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              {description.trim() || `${selectedCat.name} issue reported at ${location.streetName}.`}
            </p>

            {photoDataUrls.length > 0 && (
              <div className="flex gap-2 overflow-x-auto">
                {photoDataUrls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Preview ${idx + 1}`}
                    className="h-20 w-24 rounded-xl border border-slate-200 object-cover"
                  />
                ))}
              </div>
            )}

            <dl className="space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Address</dt>
                <dd className="text-right font-medium text-slate-900">
                  {location.streetName}, {location.areaName}, {location.wardLabel}
                  <button
                    type="button"
                    onClick={onChangeLocation}
                    className="ml-2 font-semibold text-blue-700 hover:underline"
                  >
                    Edit
                  </button>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Municipality</dt>
                <dd className="text-right font-medium text-slate-900">
                  {location.municipalityName} ({location.talukName})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">GPS Coordinates</dt>
                <dd className="font-mono text-slate-900">{formatCoords(lat, lng)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Assigned Dept</dt>
                <dd className="font-medium text-slate-900">{selectedCat.defaultDeptName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Public Privacy</dt>
                <dd className="font-medium text-emerald-700">Shown as &ldquo;Ward Resident&rdquo;</dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleFinalSubmit}
            className="w-full rounded-xl bg-blue-700 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? 'Submitting Ticket…' : 'Submit Complaint Ticket'}
          </button>
        </div>
      )}
    </div>
  );
}
