import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Building2, MapPin, School, Search, Users } from 'lucide-react'
import type { KirsehirDistrict, Mobility, SchoolLevel } from '../types/erasmus'
import { DISTRICTS, SCHOOL_BY_ID, SCHOOL_LEVELS } from '../data/schools'
import { COUNTRY_FLAG_EMOJI, normalizeTr } from '../utils/filters'
import { SpotlightCard } from './SpotlightCard'

interface KirsehirSchoolsViewProps {
  mobilities: Mobility[]
  onSelectMobility: (slug: string) => void
  onFilterBySchoolOnMap: (schoolId: string) => void
}

export function KirsehirSchoolsView({
  mobilities,
  onSelectMobility,
  onFilterBySchoolOnMap,
}: KirsehirSchoolsViewProps) {
  const [district, setDistrict] = useState<KirsehirDistrict | 'Tümü'>('Tümü')
  const [level, setLevel] = useState<SchoolLevel | 'Tümü'>('Tümü')
  const [search, setSearch] = useState('')

  const schoolRows = useMemo(() => {
    const map = new Map<
      string,
      {
        schoolId: string
        name: string
        district: KirsehirDistrict
        level: SchoolLevel
        mobilities: Mobility[]
        participants: Array<{ name: string; role: string; city: string; country: string; slug: string }>
        countries: Set<string>
        hosts: Set<string>
      }
    >()

    for (const m of mobilities) {
      for (const p of m.participants) {
        const meta = SCHOOL_BY_ID[p.schoolId]
        if (!meta) continue
        let row = map.get(p.schoolId)
        if (!row) {
          row = {
            schoolId: meta.id,
            name: meta.name,
            district: meta.district,
            level: meta.level,
            mobilities: [],
            participants: [],
            countries: new Set(),
            hosts: new Set(),
          }
          map.set(p.schoolId, row)
        }
        if (!row.mobilities.some((x) => x.id === m.id)) row.mobilities.push(m)
        row.participants.push({
          name: p.name,
          role: p.role,
          city: m.city,
          country: m.country,
          slug: m.slug,
        })
        row.countries.add(m.country)
        for (const h of m.hostInstitutions) row.hosts.add(`${h.name} (${h.city})`)
      }
    }

    const q = normalizeTr(search)
    return Array.from(map.values())
      .filter((r) => district === 'Tümü' || r.district === district)
      .filter((r) => level === 'Tümü' || r.level === level)
      .filter((r) => {
        if (!q) return true
        const hay = normalizeTr(
          `${r.name} ${r.district} ${r.level} ${r.participants.map((p) => p.name).join(' ')} ${Array.from(r.countries).join(' ')}`
        )
        return hay.includes(q)
      })
      .sort((a, b) => b.participants.length - a.participants.length || a.name.localeCompare(b.name, 'tr'))
  }, [mobilities, district, level, search])

  return (
    <div className="space-y-6">
      <div className="obsidian-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Okul adı, katılımcı veya ülke ara…"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/35"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] overflow-x-auto">
            {(['Tümü', ...SCHOOL_LEVELS] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  level === lv ? 'bg-white text-[#050811]' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Tümü', ...DISTRICTS] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDistrict(d)}
                className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                  district === d
                    ? 'bg-sky-500 text-[#050811] border-sky-400 font-semibold'
                    : 'bg-white/[0.04] text-slate-300 border-white/[0.09] hover:border-white/25 hover:text-white'
                }`}
              >
                {d === 'Tümü' ? 'Tüm İlçeler' : d}
              </button>
            ))}
          </div>
          <div className="text-xs font-mono text-slate-400 tabular-nums">
            <strong className="text-white">{schoolRows.length}</strong> Kırşehir okulu
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {schoolRows.map((row, idx) => (
          <motion.div
            key={row.schoolId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: Math.min(idx * 0.025, 0.25) }}
          >
            <SpotlightCard className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300 flex items-center justify-center shrink-0">
                      <School className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-white leading-snug">
                        {row.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.07] text-[11px] font-medium text-slate-200">
                          {row.district}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.04] text-[11px] font-medium text-slate-400">
                          {row.level}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-2xl font-extrabold text-white tabular-nums leading-none">
                      {row.participants.length}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                      katılım
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from(row.countries).map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-200 text-[11px] font-semibold"
                    >
                      <span>{COUNTRY_FLAG_EMOJI[c]}</span>
                      {c}
                    </span>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3 text-sky-400" /> Katılımcılar
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {row.participants.map((p, i) => (
                      <button
                        key={`${p.name}-${p.slug}-${i}`}
                        type="button"
                        onClick={() => onSelectMobility(p.slug)}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-sky-500/20 border border-white/[0.08] text-xs text-slate-100 hover:text-sky-200 transition-colors cursor-pointer"
                      >
                        {p.name}{' '}
                        <span className="text-[10px] text-slate-400">→ {p.city.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-[#F5C26B]" /> Yabancı Kurumlar
                  </div>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {Array.from(row.hosts).map((h) => (
                      <li key={h} className="truncate">
                        • {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onFilterBySchoolOnMap(row.schoolId)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Kürede Bu Okulu Göster
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMobility(row.mobilities[0].slug)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  {row.mobilities.length} rapor
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
