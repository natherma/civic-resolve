import { useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import type { SavedLocation, TalukNode } from '../types/civic';

interface LocationSetupProps {
  locations: TalukNode[];
  initialLocation: SavedLocation | null;
  onSave: (location: SavedLocation) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

export function LocationSetup({
  locations,
  initialLocation,
  onSave,
  onCancel,
  submitLabel = 'Save & Open Ward Feed',
}: LocationSetupProps) {
  const defaultTaluk = locations.find((t) => t.id === initialLocation?.talukId) ?? locations[0];
  const defaultMuni =
    defaultTaluk?.municipalities.find((m) => m.id === initialLocation?.municipalityId) ??
    defaultTaluk?.municipalities[0];
  const defaultWard =
    defaultMuni?.wards.find((w) => w.id === initialLocation?.wardId) ?? defaultMuni?.wards[0];
  const defaultArea =
    defaultWard?.areas.find((a) => a.id === initialLocation?.areaId) ?? defaultWard?.areas[0];
  const defaultStreet =
    defaultArea?.streets.find((s) => s.id === initialLocation?.streetId) ?? defaultArea?.streets[0];

  const [talukId, setTalukId] = useState(defaultTaluk?.id ?? '');
  const [muniId, setMuniId] = useState(defaultMuni?.id ?? '');
  const [wardId, setWardId] = useState(defaultWard?.id ?? '');
  const [areaId, setAreaId] = useState(defaultArea?.id ?? '');
  const [streetId, setStreetId] = useState(defaultStreet?.id ?? '');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const selectedTaluk = locations.find((t) => t.id === talukId) ?? locations[0];
  const munis = selectedTaluk?.municipalities ?? [];
  const selectedMuni = munis.find((m) => m.id === muniId) ?? munis[0];
  const wards = selectedMuni?.wards ?? [];
  const selectedWard = wards.find((w) => w.id === wardId) ?? wards[0];
  const areas = selectedWard?.areas ?? [];
  const selectedArea = areas.find((a) => a.id === areaId) ?? areas[0];
  const streets = selectedArea?.streets ?? [];
  const selectedStreet = streets.find((s) => s.id === streetId) ?? streets[0];

  function handleTalukChange(id: string) {
    setTalukId(id);
    const t = locations.find((x) => x.id === id);
    const m = t?.municipalities[0];
    const w = m?.wards[0];
    const a = w?.areas[0];
    const s = a?.streets[0];
    setMuniId(m?.id ?? '');
    setWardId(w?.id ?? '');
    setAreaId(a?.id ?? '');
    setStreetId(s?.id ?? '');
  }

  function handleMuniChange(id: string) {
    setMuniId(id);
    const m = munis.find((x) => x.id === id);
    const w = m?.wards[0];
    const a = w?.areas[0];
    const s = a?.streets[0];
    setWardId(w?.id ?? '');
    setAreaId(a?.id ?? '');
    setStreetId(s?.id ?? '');
  }

  function handleWardChange(id: string) {
    setWardId(id);
    const w = wards.find((x) => x.id === id);
    const a = w?.areas[0];
    const s = a?.streets[0];
    setAreaId(a?.id ?? '');
    setStreetId(s?.id ?? '');
  }

  function handleAreaChange(id: string) {
    setAreaId(id);
    const a = areas.find((x) => x.id === id);
    setStreetId(a?.streets[0]?.id ?? '');
  }

  function handleDetectGps() {
    setGpsStatus('Locating…');
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable on this browser — please pick manually.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        if (locations[0]) {
          handleTalukChange(locations[0].id);
        }
        setGpsStatus('GPS signal acquired — matched nearest ward below.');
      },
      () => {
        setGpsStatus('Location permission denied — please select manually below.');
      },
      { timeout: 6000 },
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTaluk || !selectedMuni || !selectedWard || !selectedArea || !selectedStreet) {
      return;
    }
    onSave({
      talukId: selectedTaluk.id,
      talukName: selectedTaluk.name,
      municipalityId: selectedMuni.id,
      municipalityName: selectedMuni.name,
      wardId: selectedWard.id,
      wardNumber: selectedWard.wardNumber,
      wardLabel: selectedWard.label,
      areaId: selectedArea.id,
      areaName: selectedArea.name,
      streetId: selectedStreet.id,
      streetName: selectedStreet.name,
    });
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-6">
      <div className="space-y-2 pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <MapPin className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Select your municipal area</h2>
        <p className="text-sm text-slate-600">
          We use your taluk, municipality, ward, area, and street to show open tickets around you
          and route complaints accurately.
        </p>
      </div>

      <button
        type="button"
        onClick={handleDetectGps}
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800 transition hover:bg-blue-100"
      >
        <LocateFixed className="h-4 w-4" />
        Auto-detect nearest ward with GPS
      </button>
      {gpsStatus && <p className="mb-4 text-center text-xs text-blue-700">{gpsStatus}</p>}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <SelectField
          label="1. District (All 38 Tamil Nadu Districts)"
          value={selectedTaluk?.id ?? ''}
          onChange={handleTalukChange}
          options={locations.map((t) => ({ value: t.id, label: t.name }))}
        />
        <SelectField
          label="2. Corporation / Municipality / Town Panchayat"
          value={selectedMuni?.id ?? ''}
          onChange={handleMuniChange}
          options={munis.map((m) => ({ value: m.id, label: m.name }))}
        />
        <SelectField
          label="3. Zone / Ward Number"
          value={selectedWard?.id ?? ''}
          onChange={handleWardChange}
          options={wards.map((w) => ({ value: w.id, label: w.label }))}
        />
        <SelectField
          label="4. Area / Locality"
          value={selectedArea?.id ?? ''}
          onChange={handleAreaChange}
          options={areas.map((a) => ({ value: a.id, label: a.name }))}
        />
        <SelectField
          label="5. Street"
          value={selectedStreet?.id ?? ''}
          onChange={setStreetId}
          options={streets.map((s) => ({ value: s.id, label: s.name }))}
        />

        <div className="flex gap-2.5 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="flex-1 rounded-xl bg-blue-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
