import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { TalukNode } from '../../types/civic';

interface MasterDataTabProps {
  locations: TalukNode[];
  onLocationsChange: (next: TalukNode[]) => void;
}

export function MasterDataTab({ locations, onLocationsChange }: MasterDataTabProps) {
  const [talukId, setTalukId] = useState(locations[0]?.id ?? '');
  const [muniId, setMuniId] = useState(locations[0]?.municipalities[0]?.id ?? '');
  const [wardId, setWardId] = useState(locations[0]?.municipalities[0]?.wards[0]?.id ?? '');
  const [areaId, setAreaId] = useState(
    locations[0]?.municipalities[0]?.wards[0]?.areas[0]?.id ?? '',
  );
  const [newStreet, setNewStreet] = useState('');
  const [newWardNum, setNewWardNum] = useState('');
  const [newWardLabel, setNewWardLabel] = useState('');

  const selectedTaluk = locations.find((t) => t.id === talukId) ?? locations[0];
  const selectedMuni =
    selectedTaluk?.municipalities.find((m) => m.id === muniId) ?? selectedTaluk?.municipalities[0];
  const selectedWard =
    selectedMuni?.wards.find((w) => w.id === wardId) ?? selectedMuni?.wards[0];
  const selectedArea =
    selectedWard?.areas.find((a) => a.id === areaId) ?? selectedWard?.areas[0];

  function addStreet(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newStreet.trim();
    if (!trimmed || !selectedTaluk || !selectedMuni || !selectedWard || !selectedArea) return;
    const next = locations.map((t) =>
      t.id !== selectedTaluk.id
        ? t
        : {
            ...t,
            municipalities: t.municipalities.map((m) =>
              m.id !== selectedMuni.id
                ? m
                : {
                    ...m,
                    wards: m.wards.map((w) =>
                      w.id !== selectedWard.id
                        ? w
                        : {
                            ...w,
                            areas: w.areas.map((a) =>
                              a.id !== selectedArea.id
                                ? a
                                : {
                                    ...a,
                                    streets: [
                                      ...a.streets,
                                      { id: `s-${Date.now()}`, name: trimmed },
                                    ],
                                  },
                            ),
                          },
                    ),
                  },
            ),
          },
    );
    onLocationsChange(next);
    setNewStreet('');
  }

  function addWard(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(newWardNum);
    const label = newWardLabel.trim();
    if (!num || !label || !selectedTaluk || !selectedMuni) return;
    const newId = `w-${Date.now()}`;
    const next = locations.map((t) =>
      t.id !== selectedTaluk.id
        ? t
        : {
            ...t,
            municipalities: t.municipalities.map((m) =>
              m.id !== selectedMuni.id
                ? m
                : {
                    ...m,
                    wards: [
                      ...m.wards,
                      {
                        id: newId,
                        wardNumber: num,
                        label: `Ward ${num} — ${label}`,
                        areas: [
                          {
                            id: `a-${Date.now()}`,
                            name: `${label} Main`,
                            streets: [{ id: `s-${Date.now()}`, name: `${label} Main Road` }],
                          },
                        ],
                      },
                    ],
                  },
            ),
          },
    );
    onLocationsChange(next);
    setNewWardNum('');
    setNewWardLabel('');
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Add Ward */}
      <form
        onSubmit={addWard}
        className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5"
      >
        <h3 className="text-sm font-bold text-slate-900">Add New Ward</h3>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedTaluk?.id ?? ''}
            onChange={(e) => {
              setTalukId(e.target.value);
              const t = locations.find((x) => x.id === e.target.value);
              setMuniId(t?.municipalities[0]?.id ?? '');
            }}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
          >
            {locations.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            value={selectedMuni?.id ?? ''}
            onChange={(e) => setMuniId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
          >
            {(selectedTaluk?.municipalities ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            min={1}
            value={newWardNum}
            onChange={(e) => setNewWardNum(e.target.value)}
            placeholder="Ward #"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            value={newWardLabel}
            onChange={(e) => setNewWardLabel(e.target.value)}
            placeholder="Locality name (e.g. Peelamedu)"
            className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Ward
        </button>
      </form>

      {/* Add Street */}
      <form
        onSubmit={addStreet}
        className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5"
      >
        <h3 className="text-sm font-bold text-slate-900">Add Street to Area</h3>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedWard?.id ?? ''}
            onChange={(e) => {
              setWardId(e.target.value);
              const w = selectedMuni?.wards.find((x) => x.id === e.target.value);
              setAreaId(w?.areas[0]?.id ?? '');
            }}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
          >
            {(selectedMuni?.wards ?? []).map((w) => (
              <option key={w.id} value={w.id}>
                {w.label}
              </option>
            ))}
          </select>
          <select
            value={selectedArea?.id ?? ''}
            onChange={(e) => setAreaId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
          >
            {(selectedWard?.areas ?? []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <input
            value={newStreet}
            onChange={(e) => setNewStreet(e.target.value)}
            placeholder="Street name (e.g. Bharathi Park 3rd Cross)"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Street
          </button>
        </div>
      </form>

      {/* Current Hierarchy Tree */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 lg:col-span-2">
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          Configured Municipal Hierarchy
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {locations.map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="font-bold text-slate-900">{t.name} District</div>
              <div className="mt-2 space-y-2.5">
                {t.municipalities.map((m) => (
                  <div key={m.id} className="border-l-2 border-blue-600/40 pl-3">
                    <div className="font-semibold text-blue-800">{m.name}</div>
                    <div className="mt-1 space-y-1.5">
                      {m.wards.map((w) => (
                        <div key={w.id} className="text-slate-600">
                          <strong className="text-slate-800">{w.label}</strong>
                          <div className="pl-2 text-[11px] text-slate-500">
                            {w.areas
                              .map((a) => `${a.name} (${a.streets.length} streets)`)
                              .join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
