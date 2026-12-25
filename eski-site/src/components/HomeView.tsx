import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  BellOff,
  Cpu,
  FileUp,
  Globe2,
  HeartHandshake,
  Languages,
  Leaf,
  Navigation,
  Quote,
  School,
  Wrench,
} from 'lucide-react'
import type { AccreditationYear, ActivityType } from '../types/erasmus'
import { COUNTRY_FLAG_EMOJI, getYearStats } from '../utils/filters'
import { PhotorealisticEarthGlobe } from './PhotorealisticEarthGlobe'
import { CountryScrollShowcase } from './CountryScrollShowcase'
import { PhotoFilmstrip } from './PhotoFilmstrip'
import { SpotlightCard } from './SpotlightCard'

interface HomeViewProps {
  years: AccreditationYear[]
  onSelectYear: (year: number) => void
  onSelectYearWithActivity: (year: number, activity: ActivityType) => void
  onSelectYearWithTheme: (year: number, theme: string) => void
  onSelectMobility: (year: number, slug: string) => void
}

const THEMATIC_DOMAINS = [
  {
    icon: Cpu,
    title: 'Yapay Zekâ & STEAM',
    themeFilter: 'Yapay Zekâ',
    desc: "Sevilla'da ChatGPT destekli ders tasarımı, Chromebook ve Scratch; Deventer Saxion Üniversitesi'nde Prof. Piet Kommers ile AR & üretken yapay zekâ.",
    badge: 'İspanya · Hollanda',
    accent: 'text-sky-400',
    span: 'lg:col-span-7',
  },
  {
    icon: HeartHandshake,
    title: 'Özel Eğitim & Kapsayıcılık',
    themeFilter: 'Kapsayıcılık',
    desc: 'TEACCH piktogramları, duyusal sakinleşme köşeleri, Leerlingenzorg ve Varşova SAN Üniversitesi Farklılıkların Yönetimi eğitimi.',
    badge: 'İspanya · Portekiz · Polonya',
    accent: 'text-emerald-400',
    span: 'lg:col-span-5',
  },
  {
    icon: Leaf,
    title: 'Ekoloji & BioEscola',
    themeFilter: 'Sürdürülebilirlik',
    desc: 'Lousada böcek otelleri, Sevilla Huerto Escolar okul bostanı ve Hollanda’da çok yıllı kuşe kağıtlı ders kitabı döngüsü.',
    badge: 'Portekiz · İspanya · Hollanda',
    accent: 'text-lime-400',
    span: 'lg:col-span-4',
  },
  {
    icon: Languages,
    title: 'İki Dilli CLIL & VVTO',
    themeFilter: 'İki Dilli (CLIL)',
    desc: '4–6 yaşta başlayan erken İngilizce, müzik ve matematik derslerinde doğal yabancı dil maruziyeti ve CEFR B1–B2 hedefleri.',
    badge: 'İspanya · Hollanda · Portekiz',
    accent: 'text-amber-300',
    span: 'lg:col-span-4',
  },
  {
    icon: BellOff,
    title: 'Ödevsiz & Zilsiz Okul',
    themeFilter: 'Zilsiz Okul',
    desc: "Danimarka Fredensborg'da fırsat eşitliği için ödevsiz eğitim ve Meebook; Hollanda Deventer'de zilsiz ritim ve kapıda karşılama.",
    badge: 'Danimarka · Hollanda',
    accent: 'text-violet-300',
    span: 'lg:col-span-4',
  },
  {
    icon: Wrench,
    title: 'Mesleki Atölyeler & Kültürel Miras',
    themeFilter: '19 Mayıs Atatürk Evi',
    desc: "Zamość iç mimarlık atölyesi, Kavala elektrik-elektronik ve sağlık laboratuvarları, Budapeşte ve 19 Mayıs'ta Selanik Atatürk Evi ziyareti.",
    badge: 'Polonya · Yunanistan · Macaristan',
    accent: 'text-[#F5C26B]',
    span: 'lg:col-span-12',
  },
]

export function HomeView({
  years,
  onSelectYear,
  onSelectYearWithActivity,
  onSelectYearWithTheme,
  onSelectMobility,
}: HomeViewProps) {
  const year2025 = years.find((y) => y.year === 2025)!
  const stats = getYearStats(year2025.mobilities)
  const uniqueCities = Array.from(
    new Map(
      year2025.mobilities.map((m) => [m.city, { city: m.city, country: m.country }])
    ).values()
  )

  const timelineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  })
  const smoothScaleY = useSpring(timelineProgress, { stiffness: 120, damping: 24 })

  const triggerGlobeDive = (cityKey: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('erasmus-globe-dive', { detail: cityKey }))
    }, 280)
  }

  return (
    <div className="bg-[#050811] text-[#F5F7FA]">
      {/* STAGE 1 — Full-Bleed Asymmetric 3D Orbital Hero */}
      <section className="relative overflow-hidden bg-[#050811]">
        {/* 3D Globe Stage */}
        <PhotorealisticEarthGlobe
          mobilities={year2025.mobilities}
          onOpenMobility={(slug) => onSelectMobility(2025, slug)}
          mode="hero"
        />

        {/* Desktop Left Editorial Rail (Unobstructed from right-offset Earth!) */}
        <div className="lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:right-0 lg:z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 lg:py-0 flex flex-col lg:justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl space-y-5 lg:pb-16"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/[0.12] font-mono text-[10.5px] tracking-[0.08em] text-sky-300 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Kırşehir İl Millî Eğitim · KA121-SCH
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.035em] leading-[1.02] text-white">
              Avrupa&apos;ya Açılan{' '}
              <span className="block font-serif-editorial italic font-semibold text-[#F5C26B] text-[1.08em] leading-[0.98] mt-1">
                Eğitim Köprüleri
              </span>
            </h1>

            <p className="text-sm sm:text-[15.5px] text-slate-300 leading-relaxed max-w-md">
              2021–2025 Erasmus+ Okul Eğitimi Akreditasyonu etkileşimli arşivi. Kürede bir şehre
              tıklayın; kamera atmosferden süzülerek okul ve faaliyet raporunu açsın.
            </p>

            {/* Compact Live Telemetry Counters */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1 max-w-lg">
              {[
                { val: stats.countriesCount, label: 'Ülke' },
                { val: stats.citiesCount, label: 'Şehir' },
                { val: stats.mobilitiesCount, label: 'Hareketlilik' },
                { val: stats.totalParticipants, label: 'Katılımcı' },
                { val: stats.schoolsCount, label: 'Okul' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl bg-[#0B1224]/75 backdrop-blur-md border border-white/[0.1] px-2.5 py-2 text-center"
                >
                  <div className="font-display font-extrabold text-base sm:text-lg text-white tabular-nums leading-tight">
                    {s.val}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono uppercase">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectYear(2025)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-sky-50 text-[#050811] text-sm font-bold shadow-xl shadow-white/10 transition-all cursor-pointer active:scale-[0.98]"
              >
                2025 Portalına Gir
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#kesif"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] text-white text-sm font-medium backdrop-blur-md transition-colors"
              >
                Hikâyeyi Keşfet
                <ArrowDown className="w-4 h-4 text-sky-400" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom Inset Quick-Dive Dock (Cleanly positioned inside viewport, never clipped!) */}
        <div className="lg:absolute lg:bottom-6 lg:left-0 lg:right-0 lg:z-20 px-4 sm:px-6 lg:px-8 pb-6 lg:pb-0">
          <div className="max-w-7xl mx-auto">
            <div className="glass-obsidian rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#F5C26B] shrink-0">
                <Navigation className="w-3 h-3" />
                Hızlı Dalış
              </span>
              {uniqueCities.map(({ city, country }) => {
                const shortCity = city
                  .replace(' (Mairena del Aljarafe)', '')
                  .replace(' (Porto)', '')
                  .replace(' (Lizbon)', '')
                  .replace(' & Selanik', '')
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => triggerGlobeDive(city)}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-sky-500/25 border border-white/[0.08] hover:border-sky-400/50 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shrink-0"
                  >
                    <span>{COUNTRY_FLAG_EMOJI[country] ?? '🌍'}</span>
                    <span>{shortCity}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 2 — Scroll-Driven 7-Country Sticky Scrollytelling */}
      <div id="kesif" className="border-t border-white/[0.06] cosmic-grain">
        <CountryScrollShowcase
          mobilities={year2025.mobilities}
          onSelectMobility={(slug) => onSelectMobility(2025, slug)}
          onDiveCity={triggerGlobeDive}
        />
      </div>

      {/* STAGE 3 — Dual-Lane Scroll-Driven Authentic Photo Filmstrip */}
      <div className="border-t border-white/[0.06] bg-gradient-to-b from-[#050811] via-[#070D1C] to-[#050811]">
        <PhotoFilmstrip
          mobilities={year2025.mobilities}
          onSelectMobility={(slug) => onSelectMobility(2025, slug)}
        />
      </div>

      {/* STAGE 4 — 6 Thematic Domains Spotlight Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-400">
              03 · Pedagojik Odak Alanları
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-white">
              Projelerin{' '}
              <span className="font-serif-editorial italic font-semibold text-[#F5C26B]">
                Tematik Mimarisi
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['İşbaşı Gözlem', 'Kurs', 'Öğrenci Grup Hareketliliği'] as const).map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => onSelectYearWithActivity(2025, act)}
                className="px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-slate-200 cursor-pointer transition-colors"
              >
                {act === 'Öğrenci Grup Hareketliliği' ? 'Öğrenci Hareketliliği' : act}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
          {THEMATIC_DOMAINS.map((dom, idx) => (
            <motion.div
              key={dom.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.35, delay: idx * 0.03 }}
              className={dom.span}
            >
              <SpotlightCard
                onClick={() => onSelectYearWithTheme(2025, dom.themeFilter)}
                className="rounded-3xl p-6 sm:p-7 h-full flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center ${dom.accent}`}
                    >
                      <dom.icon className="w-5 h-5" />
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-400 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07]">
                      {dom.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white tracking-[-0.015em]">
                    {dom.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{dom.desc}</p>
                </div>

                <div className="text-xs font-semibold text-sky-400 inline-flex items-center gap-1.5">
                  Bu alandaki raporları süz <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STAGE 5 — 2021–2025 Scroll-Rail Accreditation Chronicle */}
      <section
        id="yillar"
        ref={timelineRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/[0.06] space-y-12"
      >
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-400">
            04 · Beş Yıllık Akreditasyon Kronolojisi
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-white">
            2021&apos;den 2025&apos;e{' '}
            <span className="font-serif-editorial italic font-semibold text-[#F5C26B]">
              Kurumsal Hafıza
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Şu an diskte yalnızca <strong className="text-white">2025 TOPLU RAPOR (2).pdf</strong>{' '}
            bulunmaktadır. 2021–2024 dönem PDF&apos;leri eklendiğinde aynı 3B Dünya küresi ve
            kronolojiye otomatik aktarılır.
          </p>
        </div>

        <div className="relative pl-7 sm:pl-12">
          {/* Background Rail */}
          <div className="absolute left-2.5 sm:left-4 top-2 bottom-2 w-px bg-white/10" />
          {/* Scroll-Driven Luminous Progress Rail */}
          <motion.div
            style={{ scaleY: smoothScaleY, originY: 0 }}
            className="absolute left-2.5 sm:left-4 top-2 bottom-2 w-[2px] -ml-[0.5px] bg-gradient-to-b from-sky-400 via-[#F5C26B] to-emerald-400 shadow-[0_0_16px_rgba(96,165,250,0.65)]"
          />

          <div className="space-y-5">
            {years.map((y) => {
              const isPublished = y.status === 'published'
              return (
                <div key={y.year} className="relative">
                  {/* Rail node */}
                  <span
                    className={`absolute -left-[22px] sm:-left-[37px] top-7 w-3.5 h-3.5 rounded-full border-2 ${
                      isPublished
                        ? 'bg-emerald-400 border-[#050811] shadow-[0_0_18px_rgba(52,211,153,0.9)]'
                        : 'bg-[#0B1224] border-white/25'
                    }`}
                  />

                  <SpotlightCard
                    onClick={() => onSelectYear(y.year)}
                    className={`rounded-3xl p-6 sm:p-8 ${
                      isPublished ? 'border-emerald-400/30' : 'border-white/[0.08]'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-2.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-serif-editorial text-4xl sm:text-5xl font-bold text-white tabular-nums leading-none">
                            {y.year}
                          </span>
                          {isPublished ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Yayında · 199 Sayfa · Tam Metin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] text-slate-300 text-xs font-medium">
                              <FileUp className="w-3.5 h-3.5 text-slate-400" />
                              PDF İçe Aktarmaya Hazır
                            </span>
                          )}
                          {y.projectCode && (
                            <span className="font-mono text-[11px] text-sky-300 bg-sky-500/10 border border-sky-400/20 px-2.5 py-0.5 rounded-full">
                              {y.projectCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                          {y.subtitle}
                        </p>
                      </div>

                      <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                        {isPublished ? (
                          <div className="flex items-center gap-4 text-xs font-mono text-slate-300 tabular-nums">
                            <span>{stats.mobilitiesCount} hareketlilik</span>
                            <span>{stats.totalParticipants} katılımcı</span>
                            <span>{stats.schoolsCount} okul</span>
                          </div>
                        ) : (
                          <span className="text-[11px] font-mono text-slate-500">
                            {y.expectedPdfNote}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            isPublished ? 'text-[#F5C26B]' : 'text-sky-400'
                          }`}
                        >
                          {isPublished ? '3B Portalı & Tam Raporu Aç' : 'Arşiv Yuvasını Gör'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* STAGE 6 — Director's Foreword Editorial Spread */}
      {year2025.foreword && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/[0.06]">
          <SpotlightCard hoverable={false} className="rounded-[32px] p-8 sm:p-12 lg:p-14">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-4 space-y-4">
                <span className="w-12 h-12 rounded-2xl bg-[#F5C26B]/15 border border-[#F5C26B]/30 text-[#F5C26B] flex items-center justify-center">
                  <Quote className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#F5C26B]">
                    2025 Toplu Raporu · {year2025.foreword.title}
                  </div>
                  <h2 className="font-serif-editorial text-4xl font-semibold text-white mt-2 leading-tight">
                    {year2025.foreword.author}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">{year2025.foreword.role}</p>
                </div>
                <div className="pt-3 flex items-center gap-2 text-xs font-mono text-slate-500">
                  <Globe2 className="w-3.5 h-3.5 text-sky-400" />
                  <School className="w-3.5 h-3.5 text-[#F5C26B]" />
                  <span>PDF Sayfa 2 · Birebir Aktarım</span>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-5 text-[15px] sm:text-base text-slate-300 leading-[1.82]">
                {year2025.foreword.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'font-serif-editorial italic text-2xl sm:text-[26px] text-white leading-[1.45]'
                        : ''
                    }
                  >
                    {idx === 0
                      ? `“${p}`
                      : idx === year2025.foreword!.paragraphs.length - 1
                      ? `${p}”`
                      : p}
                  </p>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </section>
      )}
    </div>
  )
}
