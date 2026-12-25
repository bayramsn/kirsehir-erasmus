import { motion } from 'framer-motion'
import { ArrowRight, Building2, Calendar, School, Users } from 'lucide-react'
import type { Mobility } from '../types/erasmus'
import { ActivityBadge } from './ActivityBadge'
import { SpotlightCard } from './SpotlightCard'
import { COUNTRY_FLAG_EMOJI } from '../utils/filters'

interface MobilitiesGridProps {
  mobilities: Mobility[]
  onSelectMobility: (slug: string) => void
  onResetFilters?: () => void
}

export function MobilitiesGrid({
  mobilities,
  onSelectMobility,
  onResetFilters,
}: MobilitiesGridProps) {
  if (mobilities.length === 0) {
    return (
      <div className="obsidian-card rounded-3xl p-12 text-center space-y-4">
        <div className="text-lg font-display font-bold text-white">
          Seçili filtrelere uygun hareketlilik bulunamadı
        </div>
        <p className="text-sm text-slate-400">
          Arama terimini veya ilçe/okul/ülke/tema filtrelerini değiştirerek tekrar deneyin.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-[#050811] text-xs font-bold cursor-pointer"
          >
            Tüm Filtreleri Sıfırla
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {mobilities.map((m, idx) => {
        const uniqueSchoolCount = new Set(m.participants.map((p) => p.schoolId)).size
        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.28) }}
          >
            <SpotlightCard
              onClick={() => onSelectMobility(m.slug)}
              className="rounded-2xl overflow-hidden flex flex-col h-full group"
            >
              <div className="relative aspect-[16/10] bg-[#0B1224] overflow-hidden">
                {m.coverImage && (
                  <img
                    src={m.coverImage}
                    alt={m.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/85 via-transparent to-[#050811]/30" />
                <div className="absolute top-3 left-3">
                  <ActivityBadge type={m.activityType} solid />
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold drop-shadow">
                    <span>{COUNTRY_FLAG_EMOJI[m.country] ?? '🌍'}</span>
                    {m.city}, {m.country}
                  </span>
                  <span className="text-[10.5px] font-mono bg-[#050811]/80 border border-white/15 px-2 py-0.5 rounded-full tabular-nums">
                    s. {m.pdfPages[0]}–{m.pdfPages[1]}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-sky-400" />
                    <span>{m.datesDisplay}</span>
                  </div>

                  <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] leading-snug text-white group-hover:text-sky-300 transition-colors">
                    {m.title}
                  </h3>

                  <div className="flex items-start gap-1.5 text-xs text-slate-300">
                    <Building2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#F5C26B]" />
                    <span className="line-clamp-1 font-medium">{m.hostInstitutions[0]?.name}</span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{m.summary}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {m.themes.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.07] text-[10.5px] font-medium text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/[0.07] text-xs">
                    <div className="flex items-center gap-3 text-slate-400 tabular-nums font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-sky-400" />
                        {m.participants.length}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <School className="w-3.5 h-3.5 text-[#F5C26B]" />
                        {uniqueSchoolCount}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-sky-400 group-hover:gap-1.5 transition-all">
                      Raporu Aç
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        )
      })}
    </div>
  )
}
