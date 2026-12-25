import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import type { ActivityType, FilterState, Mobility } from '../types/erasmus'
import { DISTRICTS, KIRSEHIR_SCHOOLS } from '../data/schools'
import { COUNTRY_FLAG_EMOJI, hasActiveFilters } from '../utils/filters'

interface FilterBarProps {
  mobilities: Mobility[]
  filteredCount: number
  filters: FilterState
  onChange: (next: FilterState) => void
  onReset: () => void
}

const ACTIVITY_OPTIONS: Array<ActivityType | 'Tümü'> = [
  'Tümü',
  'İşbaşı Gözlem',
  'Kurs',
  'Öğrenci Grup Hareketliliği',
]

export function FilterBar({
  mobilities,
  filteredCount,
  filters,
  onChange,
  onReset,
}: FilterBarProps) {
  const countries = Array.from(new Set(mobilities.map((m) => m.country))).sort((a, b) =>
    a.localeCompare(b, 'tr')
  )
  const countryCounts: Record<string, number> = {}
  for (const m of mobilities) {
    countryCounts[m.country] = (countryCounts[m.country] ?? 0) + 1
  }
  const hosts = Array.from(
    new Map(mobilities.flatMap((m) => m.hostInstitutions.map((h) => [h.id, h]))).values()
  ).sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  const themes = Array.from(new Set(mobilities.flatMap((m) => m.themes))).sort((a, b) =>
    a.localeCompare(b, 'tr')
  )
  const participatingSchoolIds = new Set(
    mobilities.flatMap((m) => m.participants.map((p) => p.schoolId))
  )
  const schoolOptions = KIRSEHIR_SCHOOLS.filter((s) => participatingSchoolIds.has(s.id))
    .filter((s) => filters.district === 'Tümü' || s.district === filters.district)
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  const active = hasActiveFilters(filters)

  return (
    <div className="obsidian-card rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Row 1: Search + Activity Type */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Öğretmen, öğrenci, Kırşehir okulu, yabancı okul, şehir veya tema ara…"
            className="w-full h-10 pl-10 pr-9 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/35 focus:border-sky-400/50 transition-all"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              aria-label="Aramayı temizle"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] overflow-x-auto shrink-0">
          {ACTIVITY_OPTIONS.map((opt) => {
            const isSelected = filters.activityType === opt
            const shortLabel = opt === 'Öğrenci Grup Hareketliliği' ? 'Öğrenci' : opt
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChange({ ...filters, activityType: opt })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-[#050811] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {shortLabel}
              </button>
            )
          })}
        </div>
      </div>

      {/* Row 2: 4 Dropdown Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <select
          aria-label="İlçe"
          value={filters.district}
          onChange={(e) =>
            onChange({
              ...filters,
              district: e.target.value as FilterState['district'],
              schoolId: 'Tümü',
            })
          }
          className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.09] text-xs font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/35 cursor-pointer"
        >
          <option value="Tümü">Tüm Kırşehir İlçeleri</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d} İlçesi
            </option>
          ))}
        </select>

        <select
          aria-label="Kırşehir Okulu"
          value={filters.schoolId}
          onChange={(e) => onChange({ ...filters, schoolId: e.target.value })}
          className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.09] text-xs font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/35 cursor-pointer"
        >
          <option value="Tümü">Tüm Gönderen Okullar ({schoolOptions.length})</option>
          {schoolOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.district})
            </option>
          ))}
        </select>

        <select
          aria-label="Yabancı Ev Sahibi Kurum"
          value={filters.hostId}
          onChange={(e) => onChange({ ...filters, hostId: e.target.value })}
          className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.09] text-xs font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/35 cursor-pointer"
        >
          <option value="Tümü">Tüm Yabancı Kurumlar ({hosts.length})</option>
          {hosts.map((h) => (
            <option key={h.id} value={h.id}>
              {COUNTRY_FLAG_EMOJI[h.country] ?? ''} {h.name} ({h.city})
            </option>
          ))}
        </select>

        <select
          aria-label="Tematik Alan"
          value={filters.theme}
          onChange={(e) => onChange({ ...filters, theme: e.target.value })}
          className="w-full h-9 px-3 rounded-xl bg-white/[0.05] border border-white/[0.09] text-xs font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/35 cursor-pointer"
        >
          <option value="Tümü">Tüm Alan &amp; Temalar ({themes.length})</option>
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Row 3: Country Quick Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ ...filters, country: 'Tümü' })}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer border ${
              filters.country === 'Tümü'
                ? 'bg-white text-[#050811] border-white'
                : 'bg-white/[0.04] text-slate-300 border-white/[0.09] hover:border-white/25 hover:text-white'
            }`}
          >
            Tüm Ülkeler
          </button>
          {countries.map((c) => {
            const isSelected = filters.country === c
            return (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ ...filters, country: isSelected ? 'Tümü' : c })}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-sky-500 text-[#050811] border-sky-400 font-semibold'
                    : 'bg-white/[0.04] text-slate-200 border-white/[0.09] hover:border-sky-400/50 hover:text-white'
                }`}
              >
                <span>{COUNTRY_FLAG_EMOJI[c] ?? '🌍'}</span>
                <span>{c}</span>
                <span className={`text-[10px] tabular-nums ${isSelected ? 'text-[#050811]/75' : 'text-slate-400'}`}>
                  {countryCounts[c]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 ml-auto">
          <span className="inline-flex items-center gap-1.5 tabular-nums font-mono">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
            <strong className="text-white">{filteredCount}</strong> / {mobilities.length}
          </span>
          {active && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-300 font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Sıfırla
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
