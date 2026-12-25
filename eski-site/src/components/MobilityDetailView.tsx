import { useMemo, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileText,
  Images,
  Landmark,
  MapPin,
  Quote,
  School,
  Search,
  Users,
} from 'lucide-react'
import type { Mobility } from '../types/erasmus'
import { SCHOOL_BY_ID } from '../data/schools'
import fulltextData from '../data/years/2025-fulltext.json'
import { ActivityBadge } from './ActivityBadge'
import { LightboxModal } from './LightboxModal'
import { SpotlightCard } from './SpotlightCard'
import { COUNTRY_FLAG_EMOJI, normalizeTr } from '../utils/filters'

interface FullTextPage {
  page: number
  lines: string[]
}

const FULLTEXT_BY_SLUG = fulltextData as Record<string, FullTextPage[]>

interface MobilityDetailViewProps {
  mobility: Mobility
  prevMobility: Mobility | null
  nextMobility: Mobility | null
  onBack: () => void
  onSelectMobility: (slug: string) => void
  onFilterBySchool: (schoolId: string) => void
}

export function MobilityDetailView({
  mobility: m,
  prevMobility,
  nextMobility,
  onBack,
  onSelectMobility,
  onFilterBySchool,
}: MobilityDetailViewProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [showFullText, setShowFullText] = useState(false)
  const [fullTextQuery, setFullTextQuery] = useState('')
  const uniqueSchoolCount = new Set(m.participants.map((p) => p.schoolId)).size

  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroImgY = useTransform(heroScroll, [0, 1], ['0%', '14%'])
  const heroImgScale = useTransform(heroScroll, [0, 1], [1, 1.07])

  const timelineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: tlScroll } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  })
  const tlScaleY = useSpring(tlScroll, { stiffness: 120, damping: 24 })

  const rawPages = FULLTEXT_BY_SLUG[m.slug] ?? []
  const filteredPages = useMemo(() => {
    const q = normalizeTr(fullTextQuery)
    if (!q) return rawPages
    return rawPages.filter((p) => normalizeTr(p.lines.join(' ')).includes(q))
  }, [rawPages, fullTextQuery])

  return (
    <motion.div
      key={m.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10"
    >
      {/* Breadcrumb & Prev/Next */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {m.year} Portalına Dön
        </button>

        <div className="flex items-center gap-2 text-xs">
          {prevMobility && (
            <button
              type="button"
              onClick={() => onSelectMobility(prevMobility.slug)}
              className="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] hover:border-sky-400/40 text-white font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{prevMobility.city.split(' ')[0]}</span>
            </button>
          )}
          {nextMobility && (
            <button
              type="button"
              onClick={() => onSelectMobility(nextMobility.slug)}
              className="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] hover:border-sky-400/40 text-white font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="hidden sm:inline">{nextMobility.city.split(' ')[0]}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Hero Header */}
      <header ref={heroRef} className="space-y-6">
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <ActivityBadge type={m.activityType} size="md" solid />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-xs font-medium text-white">
              <span>{COUNTRY_FLAG_EMOJI[m.country]}</span>
              {m.displayLocation}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] font-mono text-xs text-slate-300 tabular-nums">
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              PDF s. {m.pdfPages[0]}–{m.pdfPages[1]}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-[-0.03em] leading-[1.08] text-white">
            {m.title}
          </h1>
          <p className="font-serif-editorial italic text-xl sm:text-2xl text-slate-300 leading-relaxed max-w-3xl">
            {m.subtitle}
          </p>
        </div>

        {/* Scroll-Linked Parallax Hero Image */}
        {m.coverImage && (
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="relative w-full aspect-[16/9] rounded-[28px] overflow-hidden obsidian-card cursor-zoom-in group block"
          >
            <motion.img
              style={{ y: heroImgY, scale: heroImgScale }}
              src={m.coverImage}
              alt={m.title}
              className="w-full h-full object-cover will-change-transform"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/55 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-[#050811]/82 backdrop-blur-md border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5">
              <Images className="w-3.5 h-3.5 text-sky-400" />
              {m.gallery.length} Fotoğrafı Büyüt
            </div>
          </button>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Calendar, label: 'Tarih', value: m.datesDisplay },
            { icon: MapPin, label: 'Şehir & Ülke', value: `${m.city}, ${m.country}` },
            { icon: Users, label: 'Katılımcı', value: `${m.participants.length} kişi` },
            { icon: School, label: 'Gönderen Okul', value: `${uniqueSchoolCount} Kırşehir okulu` },
          ].map((meta) => (
            <div key={meta.label} className="rounded-2xl obsidian-card p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase text-slate-400">
                <meta.icon className="w-3.5 h-3.5 text-sky-400" />
                {meta.label}
              </div>
              <div className="text-sm font-bold text-white leading-snug">{meta.value}</div>
            </div>
          ))}
        </div>
      </header>

      {/* Summary & Themes */}
      <SpotlightCard hoverable={false} className="rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Faaliyet Özeti</h2>
        <p className="text-[15px] text-slate-300 leading-[1.78]">{m.summary}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {m.themes.map((t) => (
            <span
              key={t}
              className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-200 text-xs font-semibold"
            >
              {t}
            </span>
          ))}
        </div>
      </SpotlightCard>

      {/* Host Institutions */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#F5C26B]" />
          Ev Sahibi Yabancı Kurumlar
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {m.hostInstitutions.map((h) => (
            <SpotlightCard key={h.id} hoverable={false} className="rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{h.name}</h3>
                  {h.localName && (
                    <div className="text-xs text-slate-400 mt-0.5">{h.localName}</div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {h.foundedYear && (
                    <span className="px-3 py-1 rounded-full bg-[#F5C26B]/15 border border-[#F5C26B]/30 font-mono text-xs font-semibold text-[#F5C26B] tabular-nums">
                      Kuruluş: {h.foundedYear}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white/[0.06] text-xs font-medium text-slate-300">
                    {h.level}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{h.description}</p>
              {h.address && (
                <div className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  {h.address}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-2 pt-1">
                {h.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 rounded-xl bg-white/[0.04] border border-white/[0.07] px-3.5 py-2.5 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Education System Comparison */}
      <SpotlightCard hoverable={false} className="rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-white">
          {m.country} Eğitim Sistemi &amp; Gözlem Notları
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
          {m.educationSystemOverview.map((line, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-2 shrink-0" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {[
            { label: 'Ders Süresi', value: m.comparison.lessonDuration },
            { label: 'Sınıf Mevcudu', value: m.comparison.classSize },
            { label: 'Kıyafet Politikası', value: m.comparison.uniformPolicy },
            { label: 'Ödev & Değerlendirme', value: m.comparison.homeworkApproach },
            { label: 'Dijital & Yapay Zekâ', value: m.comparison.digitalAndAI },
            { label: 'Özel Eğitim & Kapsayıcılık', value: m.comparison.specialEducation },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-2xl bg-white/[0.04] border border-white/[0.07] p-4 space-y-1"
            >
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {c.label}
              </div>
              <div className="text-xs sm:text-[13px] font-medium text-white leading-snug">
                {c.value}
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>

      {/* Participants */}
      <SpotlightCard hoverable={false} className="rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            Katılımcılar &amp; Kırşehir Okulları ({m.participants.length})
          </h2>
          <span className="text-xs text-slate-400">
            Bir okula tıklayarak o okulun tüm rotalarını süzün
          </span>
        </div>

        {m.accompanyingNote && (
          <div className="rounded-2xl bg-amber-500/12 border border-amber-400/30 px-4 py-3 text-xs text-amber-200">
            <strong>Not:</strong> {m.accompanyingNote}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          {m.participants.map((p, idx) => {
            const school = SCHOOL_BY_ID[p.schoolId]
            return (
              <button
                key={`${p.name}-${idx}`}
                type="button"
                onClick={() => onFilterBySchool(p.schoolId)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-sky-500/15 border border-white/[0.07] hover:border-sky-400/35 text-left transition-all cursor-pointer group"
              >
                <span className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-xs font-mono font-bold text-sky-300 tabular-nums shrink-0">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-white group-hover:text-sky-200 truncate">
                    {p.name}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {school ? `${school.name} · ${school.district}` : p.rawSchoolName}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/[0.07] text-[10px] font-semibold text-slate-300 shrink-0">
                  {p.role}
                </span>
              </button>
            )
          })}
        </div>
      </SpotlightCard>

      {/* Scroll-Rail Daily Timeline */}
      <section ref={timelineRef} className="space-y-5">
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white">
          Faaliyet &amp; Gözlem Akışı
        </h2>
        <div className="relative pl-6 sm:pl-9">
          <div className="absolute left-2 top-3 bottom-3 w-px bg-white/10" />
          <motion.div
            style={{ scaleY: tlScaleY, originY: 0 }}
            className="absolute left-2 top-3 bottom-3 w-[2px] -ml-[0.5px] bg-gradient-to-b from-sky-400 via-[#F5C26B] to-emerald-400"
          />
          <div className="space-y-4">
            {m.dailyLog.map((day, i) => (
              <div key={`${day.dayLabel}-${i}`} className="relative">
                <span className="absolute -left-[21px] sm:-left-[33px] top-7 w-3 h-3 rounded-full bg-sky-400 ring-4 ring-[#050811]" />
                <div className="obsidian-card rounded-3xl p-6 sm:p-7 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 font-mono text-xs font-bold text-sky-300">
                      {day.dayLabel}
                    </span>
                    {day.culturalSite && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                        <Landmark className="w-3.5 h-3.5 text-[#F5C26B]" />
                        {day.culturalSite}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{day.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{day.summary}</p>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {day.observations.map((obs, j) => (
                      <li key={j} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-2 shrink-0" />
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                  {day.quote && (
                    <blockquote className="mt-2 rounded-2xl bg-white/[0.04] border-l-2 border-[#F5C26B] px-4 py-3 font-serif-editorial italic text-lg text-slate-100 flex items-start gap-2.5">
                      <Quote className="w-4 h-4 text-[#F5C26B] shrink-0 mt-1" />
                      <span>“{day.quote}”</span>
                    </blockquote>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Takeaways & Cultural Visits */}
      <div className="grid md:grid-cols-12 gap-5">
        <SpotlightCard hoverable={false} className="md:col-span-7 rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            Temel Kazanımlar &amp; Uyarlama Önerileri
          </h2>
          <ul className="space-y-2.5">
            {m.keyTakeaways.map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </SpotlightCard>

        <SpotlightCard hoverable={false} className="md:col-span-5 rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#F5C26B]" />
            Kültürel Ziyaretler
          </h2>
          <div className="flex flex-wrap gap-2">
            {m.culturalVisits.map((site) => (
              <span
                key={site}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-slate-200"
              >
                {site}
              </span>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Photo Gallery */}
      {m.gallery.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white flex items-center gap-2">
              <Images className="w-5 h-5 text-sky-400" />
              Rapor Fotoğraf Galerisi ({m.gallery.length})
            </h2>
            <span className="text-xs text-slate-400">Tam ekran incelemek için tıklayın</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {m.gallery.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxIdx(i)}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0B1224] border border-white/10 cursor-zoom-in group"
              >
                <img
                  src={img.src}
                  alt={`${m.title} — Sayfa ${img.page}`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-[#050811]/82 border border-white/15 font-mono text-white text-[10px] font-medium tabular-nums">
                  s. {img.page}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Verbatim PDF Full-Text Reader */}
      {rawPages.length > 0 && (
        <section className="obsidian-card rounded-3xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFullText((v) => !v)}
            className="w-full p-6 sm:p-7 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-sky-400">
                <FileText className="w-3.5 h-3.5" />
                %100 Birebir Arşiv Metni
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Orijinal PDF Raporunun Tam Metni (Sayfa {m.pdfPages[0]}–{m.pdfPages[1]} ·{' '}
                {rawPages.length} sayfa)
              </h2>
              <p className="text-xs text-slate-400">
                {m.slug === 'hollanda-leerschool'
                  ? 'Not: PDF s. 158 kapanış sayfasında diğer bölümlerden farklı olarak 2025-1-TR01-KA121-SCH-000223667 kodu basılıdır.'
                  : 'Orijinal 2025 toplu raporundaki her satır eksiksiz ve aranabilir olarak yer alır.'}
              </p>
            </div>
            <span
              className={`w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0 transition-transform ${
                showFullText ? 'rotate-180' : ''
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </span>
          </button>

          {showFullText && (
            <div className="border-t border-white/[0.08] p-5 sm:p-7 space-y-5 bg-[#060B17]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullTextQuery}
                  onChange={(e) => setFullTextQuery(e.target.value)}
                  placeholder="Bu bölümün tüm sayfalarında kelime ara…"
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.05] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/35"
                />
              </div>
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredPages.map((pg) => (
                  <div
                    key={pg.page}
                    className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4 sm:p-5 space-y-2"
                  >
                    <div className="text-[11px] font-mono font-bold text-[#F5C26B] tabular-nums">
                      Sayfa {pg.page}
                    </div>
                    <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                      {pg.lines.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
                {filteredPages.length === 0 && (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Bu terim bölüm sayfalarında bulunamadı.
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      <LightboxModal
        images={m.gallery}
        index={lightboxIdx}
        title={m.title}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </motion.div>
  )
}
