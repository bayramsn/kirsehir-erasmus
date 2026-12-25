import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Building2, Navigation, School, Users } from 'lucide-react'
import type { Mobility } from '../types/erasmus'
import { COUNTRY_FLAG_EMOJI } from '../utils/filters'
import { SpotlightCard } from './SpotlightCard'

interface CountryScrollShowcaseProps {
  mobilities: Mobility[]
  onSelectMobility: (slug: string) => void
  onDiveCity: (city: string) => void
}

interface CountryChapter {
  index: string
  country: string
  flag: string
  primaryCity: string
  coverImage: string
  headline: string
  description: string
  hosts: string[]
  mobilities: Mobility[]
  totalParticipants: number
  uniqueSchools: number
  highlights: string[]
}

export function CountryScrollShowcase({
  mobilities,
  onSelectMobility,
  onDiveCity,
}: CountryScrollShowcaseProps) {
  const chapters = useMemo<CountryChapter[]>(() => {
    const order = [
      'Portekiz',
      'Polonya',
      'İspanya',
      'Danimarka',
      'Macaristan',
      'Hollanda',
      'Yunanistan',
    ]
    return order
      .map((country, idx) => {
        const list = mobilities.filter((m) => m.country === country)
        if (!list.length) return null
        const hosts = Array.from(
          new Set(list.flatMap((m) => m.hostInstitutions.map((h) => h.name)))
        )
        const schools = new Set(list.flatMap((m) => m.participants.map((p) => p.schoolId)))
        const themes = Array.from(new Set(list.flatMap((m) => m.themes))).slice(0, 4)
        return {
          index: String(idx + 1).padStart(2, '0'),
          country,
          flag: COUNTRY_FLAG_EMOJI[country] ?? '🌍',
          primaryCity: list[0].city,
          coverImage: list[0].coverImage,
          headline: list[0].title,
          description: list[0].summary,
          hosts,
          mobilities: list,
          totalParticipants: list.reduce((s, m) => s + m.participants.length, 0),
          uniqueSchools: schools.size,
          highlights: themes,
        }
      })
      .filter(Boolean) as CountryChapter[]
  }, [mobilities])

  const [activeIdx, setActiveIdx] = useState(0)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])

  useEffect(() => {
    const els = cardRefs.current.filter(Boolean) as HTMLDivElement[]
    if (!els.length) return

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) {
          const i = Number(visible[0].target.getAttribute('data-idx'))
          if (Number.isFinite(i)) setActiveIdx(i)
        }
      },
      { rootMargin: '-32% 0px -38% 0px', threshold: [0.15, 0.4, 0.65] }
    )

    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [chapters.length])

  const active = chapters[activeIdx] ?? chapters[0]
  if (!active) return null

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="mb-10 sm:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-400">
            01 · Kaydırma Odaklı Avrupa Yolculuğu
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-white leading-tight">
            Yedi Ülke,{' '}
            <span className="font-serif-editorial italic font-semibold text-[#F5C26B]">
              Tek Akreditasyon
            </span>
          </h2>
        </div>
        <p className="text-sm text-slate-400 max-w-md leading-relaxed">
          Aşağı kaydırdıkça 2025 yılında ziyaret edilen her Avrupa ülkesi, ev sahibi kurumları ve
          sahadan fotoğraflarıyla sahneye çıkar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Sticky Visual Stage (Desktop) */}
        <div className="hidden lg:block lg:col-span-6 sticky top-24">
          <div className="rounded-[28px] overflow-hidden obsidian-card relative aspect-[4/3.6] shadow-2xl">
            <AnimatePresence initial={false}>
              <motion.div
                key={active.country}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <img
                  src={active.coverImage}
                  alt={active.country}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/35 to-[#050811]/25" />

                {/* Top Index */}
                <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#050811]/80 backdrop-blur-md border border-white/15 font-mono text-xs text-sky-300 tabular-nums">
                    {active.index} / 0{chapters.length}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#050811]/80 backdrop-blur-md border border-white/15 text-xs font-medium text-white">
                    {active.flag} {active.mobilities.length} hareketlilik
                  </span>
                </div>

                {/* Bottom Country Overlay */}
                <div className="absolute bottom-6 left-6 right-6 space-y-4">
                  <div>
                    <div className="font-serif-editorial italic text-5xl font-semibold text-white tracking-[-0.01em] drop-shadow">
                      {active.country}
                    </div>
                    <div className="text-xs text-slate-300 mt-1 flex items-center gap-2 font-mono">
                      <Building2 className="w-3.5 h-3.5 text-[#F5C26B]" />
                      <span className="truncate">{active.hosts[0]}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onDiveCity(active.primaryCity)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors cursor-pointer shadow-lg shadow-blue-600/30"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      3B Kürede Yakınlaş
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMobility(active.mobilities[0].slug)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#050811]/82 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer"
                    >
                      Raporu İncele
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Scrolling Narrative Cards */}
        <div className="lg:col-span-6 space-y-5 lg:space-y-7">
          {chapters.map((ch, idx) => {
            const isActive = idx === activeIdx
            return (
              <div
                key={ch.country}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                data-idx={idx}
              >
                <SpotlightCard
                  onClick={() => onSelectMobility(ch.mobilities[0].slug)}
                  className={`rounded-3xl p-6 sm:p-7 transition-all duration-300 ${
                    isActive
                      ? 'border-sky-400/45 bg-[#0D162B]/90'
                      : 'border-white/[0.07] opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Mobile Photo */}
                  <div className="lg:hidden mb-4 aspect-[16/9] rounded-2xl overflow-hidden relative">
                    <img
                      src={ch.coverImage}
                      alt={ch.country}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/80 via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#050811]/82 border border-white/15 font-mono text-[10px] text-sky-300">
                      {ch.index} / 0{chapters.length}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-[#F5C26B]">{ch.index}</span>
                        <h3 className="font-serif-editorial italic text-3xl font-semibold text-white">
                          {ch.flag} {ch.country}
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {ch.mobilities.map((m) => m.datesDisplay.split(' ')[0]).join(' · ')}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-sky-200">{ch.headline}</p>
                    <p className="text-xs sm:text-[13.5px] text-slate-400 leading-relaxed line-clamp-3">
                      {ch.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {ch.highlights.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-4 text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-sky-400" />
                          {ch.totalParticipants} katılımcı
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <School className="w-3.5 h-3.5 text-[#F5C26B]" />
                          {ch.uniqueSchools} Kırşehir okulu
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {ch.mobilities.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectMobility(m.slug)
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/25 text-sky-300 text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            {m.city.split(' ')[0]}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
