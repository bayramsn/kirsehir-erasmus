import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Building2, Calendar, CheckCircle2, Globe2, Scale } from 'lucide-react'
import type { HostInstitution, Mobility } from '../types/erasmus'
import { COUNTRY_FLAG_EMOJI } from '../utils/filters'
import { SpotlightCard } from './SpotlightCard'

interface ForeignSchoolsViewProps {
  mobilities: Mobility[]
  onSelectMobility: (slug: string) => void
}

interface HostEntry {
  host: HostInstitution
  mobilities: Mobility[]
}

export function ForeignSchoolsView({
  mobilities,
  onSelectMobility,
}: ForeignSchoolsViewProps) {
  const hostEntries = useMemo<HostEntry[]>(() => {
    const map = new Map<string, HostEntry>()
    for (const m of mobilities) {
      for (const h of m.hostInstitutions) {
        const existing = map.get(h.id)
        if (existing) {
          if (!existing.mobilities.some((x) => x.id === m.id)) existing.mobilities.push(m)
        } else {
          map.set(h.id, { host: h, mobilities: [m] })
        }
      }
    }
    return Array.from(map.values())
  }, [mobilities])

  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-sky-400">
              Ev Sahibi Kurum Dizini
            </p>
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white mt-0.5">
              Yabancı Okullar &amp; Üniversiteler ({hostEntries.length})
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            2025 toplu raporunda gözlemlenen ve eğitim alınan tüm Avrupa kurumları
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hostEntries.map(({ host, mobilities: linked }, idx) => (
            <motion.div
              key={host.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
            >
              <SpotlightCard className="rounded-2xl p-6 flex flex-col justify-between gap-5 h-full">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-300">
                        <span>{COUNTRY_FLAG_EMOJI[host.country] ?? '🌍'}</span>
                        <span>
                          {host.city}, {host.country}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white leading-snug">
                        {host.name}
                      </h3>
                      {host.localName && (
                        <div className="text-xs text-slate-400">{host.localName}</div>
                      )}
                    </div>
                    {host.foundedYear && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-mono font-semibold text-[#F5C26B] tabular-nums shrink-0">
                        <Calendar className="w-3 h-3" />
                        {host.foundedYear}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.06] text-slate-200 font-medium">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      {host.type}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.04] text-slate-400 font-medium">
                      <Globe2 className="w-3 h-3" />
                      {host.level}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                    {host.description}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {host.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex flex-wrap gap-2">
                  {linked.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectMobility(m.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-500/15 hover:bg-sky-500 border border-sky-400/25 text-sky-300 hover:text-[#050811] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {m.datesDisplay} Raporu
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="space-y-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-sky-400 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" />
            Karşılaştırma Matrisi
          </p>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white mt-0.5">
            Avrupa Eğitim Sistemleri Karşılaştırması
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tüm veriler doğrudan 2025 yılı toplu raporundaki saha gözlemlerinden derlenmiştir.
          </p>
        </div>

        <div className="obsidian-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.04] border-b border-white/[0.08] text-[10.5px] font-mono uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4 sticky left-0 bg-[#0B1224] z-10">Ülke / Kurum</th>
                  <th className="py-3.5 px-4">Ders Süresi</th>
                  <th className="py-3.5 px-4">Sınıf Mevcudu</th>
                  <th className="py-3.5 px-4">Kıyafet</th>
                  <th className="py-3.5 px-4">Ödev &amp; Ölçme</th>
                  <th className="py-3.5 px-4">Dijital &amp; YZ</th>
                  <th className="py-3.5 px-4">Öne Çıkan Uygulama</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {mobilities.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => onSelectMobility(m.slug)}
                    className="hover:bg-sky-500/[0.07] transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 sticky left-0 bg-[#0B1224] group-hover:bg-[#101E3A] z-10 min-w-[200px]">
                      <div className="flex items-center gap-2 font-semibold text-white group-hover:text-sky-300">
                        <span>{COUNTRY_FLAG_EMOJI[m.country]}</span>
                        <span>{m.city}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {m.hostInstitutions[0]?.name}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-[160px]">
                      {m.comparison.lessonDuration}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-[150px]">
                      {m.comparison.classSize}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-[140px]">
                      {m.comparison.uniformPolicy}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-[170px]">
                      {m.comparison.homeworkApproach}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-[190px]">
                      {m.comparison.digitalAndAI}
                    </td>
                    <td className="py-3.5 px-4 text-[#F5C26B] font-medium max-w-[200px]">
                      {m.comparison.standoutPractice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
