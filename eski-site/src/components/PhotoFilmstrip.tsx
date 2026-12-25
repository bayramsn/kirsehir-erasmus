import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import type { Mobility } from '../types/erasmus'
import { COUNTRY_FLAG_EMOJI } from '../utils/filters'

interface PhotoFilmstripProps {
  mobilities: Mobility[]
  onSelectMobility: (slug: string) => void
}

export function PhotoFilmstrip({ mobilities, onSelectMobility }: PhotoFilmstripProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const xTop = useTransform(scrollYProgress, [0, 1], ['0%', '-16%'])
  const xBottom = useTransform(scrollYProgress, [0, 1], ['-14%', '2%'])

  const rowA = mobilities.slice(0, 6)
  const rowB = mobilities.slice(6, 12)

  return (
    <section ref={sectionRef} className="py-16 sm:py-24 overflow-hidden space-y-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-400">
            02 · Sahadan Görsel Bellek
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white mt-1">
            107 Seçilmiş{' '}
            <span className="font-serif-editorial italic font-semibold text-[#F5C26B]">
              Gerçek Kare
            </span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 max-w-sm">
          Doğrudan 2025 toplu raporundan süzülmüş otantik saha fotoğrafları. Bir kareye tıklayarak
          ilgili raporu ve tüm galeriyi açın.
        </p>
      </div>

      {/* Top Lane — drifts left as user scrolls */}
      <motion.div style={{ x: xTop }} className="flex gap-4 w-max pl-4 sm:pl-10">
        {[...rowA, ...rowA].map((m, i) => (
          <button
            key={`a-${m.id}-${i}`}
            type="button"
            onClick={() => onSelectMobility(m.slug)}
            className="group relative w-[280px] sm:w-[360px] aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shrink-0 cursor-pointer"
          >
            <img
              src={m.coverImage}
              alt={m.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/88 via-[#050811]/15 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5 text-left">
              <div className="text-[10.5px] font-mono text-sky-300 flex items-center gap-1.5">
                <span>{COUNTRY_FLAG_EMOJI[m.country]}</span>
                <span>
                  {m.city.split(' ')[0]} · {m.datesDisplay}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                {m.hostInstitutions[0]?.name}
              </div>
            </div>
          </button>
        ))}
      </motion.div>

      {/* Bottom Lane — drifts right as user scrolls */}
      <motion.div style={{ x: xBottom }} className="flex gap-4 w-max pl-4 sm:pl-10">
        {[...rowB, ...rowB].map((m, i) => (
          <button
            key={`b-${m.id}-${i}`}
            type="button"
            onClick={() => onSelectMobility(m.slug)}
            className="group relative w-[280px] sm:w-[360px] aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shrink-0 cursor-pointer"
          >
            <img
              src={m.coverImage}
              alt={m.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/88 via-[#050811]/15 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5 text-left">
              <div className="text-[10.5px] font-mono text-[#F5C26B] flex items-center gap-1.5">
                <span>{COUNTRY_FLAG_EMOJI[m.country]}</span>
                <span>
                  {m.city.split(' ')[0]} · {m.datesDisplay}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                {m.hostInstitutions[0]?.name}
              </div>
            </div>
          </button>
        ))}
      </motion.div>
    </section>
  )
}
