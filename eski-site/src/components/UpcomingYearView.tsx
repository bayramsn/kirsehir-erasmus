import { ArrowLeft, ArrowRight, FileUp, Layers, MapPin, School } from 'lucide-react'
import { motion } from 'framer-motion'
import type { AccreditationYear } from '../types/erasmus'
import { SpotlightCard } from './SpotlightCard'

interface UpcomingYearViewProps {
  yearData: AccreditationYear
  onBack: () => void
  onOpen2025: () => void
}

export function UpcomingYearView({ yearData, onBack, onOpen2025 }: UpcomingYearViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white mb-8 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Tüm Yıllara Dön
      </button>

      <SpotlightCard hoverable={false} className="rounded-[32px] p-8 sm:p-12 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] font-mono text-[11px] uppercase tracking-wider text-sky-300">
          <FileUp className="w-3.5 h-3.5" />
          PDF Belgesi Bekleniyor
        </div>

        <div className="space-y-3">
          <div className="font-serif-editorial text-7xl sm:text-8xl font-bold text-white/25 tabular-nums leading-none">
            {yearData.year}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white">
            {yearData.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {yearData.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-1.5">
            <MapPin className="w-4 h-4 text-sky-400" />
            <div className="text-xs font-semibold text-white">3B Dünya &amp; Rotalar</div>
            <p className="text-[12px] text-slate-400 leading-relaxed">
              {yearData.year} yılında ziyaret edilen şehirler aynı NASA 3B Dünya küresinde Kırşehir
              bağlantılarıyla açılacak.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-1.5">
            <School className="w-4 h-4 text-[#F5C26B]" />
            <div className="text-xs font-semibold text-white">Okul &amp; Katılımcı Arşivi</div>
            <p className="text-[12px] text-slate-400 leading-relaxed">
              Kırşehir okulları, ilçe filtreleri ve yabancı kurumlar tek arama motorunda
              birleşecek.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-1.5">
            <Layers className="w-4 h-4 text-emerald-400" />
            <div className="text-xs font-semibold text-white">Hazır İçe Aktarma Aracı</div>
            <p className="text-[12px] text-slate-400 leading-relaxed">
              <code className="text-[10.5px] font-mono bg-black/40 px-1.5 py-0.5 rounded border border-white/10 text-sky-300">
                import_year_template.py
              </code>{' '}
              ile PDF paylaşıldığında dakikalar içinde yayına alınır.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpen2025}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-sky-50 text-[#050811] text-sm font-bold transition-colors cursor-pointer"
          >
            2025 3B Raporunu Keşfet
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Ana Ekrana Dön
          </button>
        </div>
      </SpotlightCard>
    </motion.div>
  )
}
