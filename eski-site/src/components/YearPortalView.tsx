import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Building2,
  Calendar,
  Compass,
  Globe2,
  LayoutGrid,
  Map as MapIcon,
  School,
} from 'lucide-react'
import type { AccreditationYear, FilterState, PortalTab } from '../types/erasmus'
import { filterMobilities, getYearStats } from '../utils/filters'
import { FilterBar } from './FilterBar'
import { EuropeMobilityMap } from './EuropeMobilityMap'
import { PhotorealisticEarthGlobe } from './PhotorealisticEarthGlobe'
import { MobilitiesGrid } from './MobilitiesGrid'
import { KirsehirSchoolsView } from './KirsehirSchoolsView'
import { ForeignSchoolsView } from './ForeignSchoolsView'

interface YearPortalViewProps {
  yearData: AccreditationYear
  activeTab: PortalTab
  filters: FilterState
  onChangeTab: (tab: PortalTab) => void
  onChangeFilters: (next: FilterState) => void
  onResetFilters: () => void
  onGoHome: () => void
  onSelectMobility: (slug: string) => void
}

export function YearPortalView({
  yearData,
  activeTab,
  filters,
  onChangeTab,
  onChangeFilters,
  onResetFilters,
  onGoHome,
  onSelectMobility,
}: YearPortalViewProps) {
  const [mapMode, setMapMode] = useState<'3d' | '2d'>('3d')
  const stats = useMemo(() => getYearStats(yearData.mobilities), [yearData.mobilities])
  const filtered = useMemo(
    () => filterMobilities(yearData.mobilities, filters),
    [yearData.mobilities, filters]
  )
  const filteredStats = useMemo(() => getYearStats(filtered), [filtered])

  const tabs: Array<{ id: PortalTab; label: string; shortLabel: string; icon: typeof MapIcon; count?: number }> = [
    { id: 'map', label: 'Harita & Genel Bakış', shortLabel: 'Harita', icon: MapIcon },
    { id: 'mobilities', label: 'Hareketlilikler', shortLabel: 'Faaliyetler', icon: LayoutGrid, count: filtered.length },
    { id: 'schools', label: 'Kırşehir Okulları', shortLabel: 'Okullar', icon: School, count: stats.schoolsCount },
    { id: 'foreign', label: 'Yabancı Okullar & Karşılaştırma', shortLabel: 'Yabancı Kurumlar', icon: Building2, count: stats.hostsCount },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Ana Ekran (2021–2025)
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {yearData.projectCode && (
              <span className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] font-mono text-[11px] text-sky-300">
                {yearData.projectCode}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-medium text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-[#F5C26B]" />
              {yearData.periodLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-sky-400">
              <Compass className="w-3.5 h-3.5" />
              Etkileşimli Akreditasyon Portalı
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white">
              {yearData.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {[
              { label: 'Hareketlilik', val: filteredStats.mobilitiesCount },
              { label: 'Ülke', val: filteredStats.countriesCount },
              { label: 'Şehir', val: filteredStats.citiesCount },
              { label: 'Katılımcı', val: filteredStats.totalParticipants },
            ].map((k) => (
              <div
                key={k.label}
                className="px-3.5 py-2 rounded-2xl obsidian-card min-w-[82px] text-center"
              >
                <div className="font-display text-lg font-extrabold text-white tabular-nums leading-tight">
                  {k.val}
                </div>
                <div className="text-[10px] font-mono uppercase text-slate-400">{k.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Segmented Tab Bar */}
        <div className="p-1.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] inline-flex flex-wrap sm:flex-nowrap gap-1 w-full sm:w-auto overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  isActive ? 'text-[#050811]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="portalTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-xl shadow-sm"
                  />
                )}
                <Icon
                  className={`w-4 h-4 relative z-10 ${isActive ? 'text-[#0052CC]' : 'text-sky-400'}`}
                />
                <span className="relative z-10 hidden md:inline">{tab.label}</span>
                <span className="relative z-10 md:hidden">{tab.shortLabel}</span>
                {tab.count !== undefined && (
                  <span
                    className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      isActive ? 'bg-black/10 text-[#050811]' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {(activeTab === 'map' || activeTab === 'mobilities') && (
        <FilterBar
          mobilities={yearData.mobilities}
          filteredCount={filtered.length}
          filters={filters}
          onChange={onChangeFilters}
          onReset={onResetFilters}
        />
      )}

      {activeTab === 'map' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.05] border border-white/[0.09]">
              <button
                type="button"
                onClick={() => setMapMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  mapMode === '3d'
                    ? 'bg-white text-[#050811] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                3B Dünya Küresi
              </button>
              <button
                type="button"
                onClick={() => setMapMode('2d')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  mapMode === '2d'
                    ? 'bg-white text-[#050811] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                2B Avrupa Haritası
              </button>
            </div>
            <span className="text-xs text-slate-400">
              {mapMode === '3d'
                ? 'Bir şehre tıklayarak yüzeye yakınlaşın ve raporu doğrudan açın'
                : 'Ülke veya şehir seçerek sağ panelden detayları inceleyin'}
            </span>
          </div>

          {mapMode === '3d' ? (
            <PhotorealisticEarthGlobe
              mobilities={filtered}
              onOpenMobility={onSelectMobility}
              mode="portal"
              fallback={
                <EuropeMobilityMap
                  mobilities={filtered}
                  allMobilities={yearData.mobilities}
                  onSelectMobility={onSelectMobility}
                  onSelectCountry={(country) =>
                    onChangeFilters({
                      ...filters,
                      country: filters.country === country ? 'Tümü' : country,
                    })
                  }
                />
              }
            />
          ) : (
            <EuropeMobilityMap
              mobilities={filtered}
              allMobilities={yearData.mobilities}
              onSelectMobility={onSelectMobility}
              onSelectCountry={(country) =>
                onChangeFilters({
                  ...filters,
                  country: filters.country === country ? 'Tümü' : country,
                })
              }
            />
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                Süzülen Hareketlilikler ({filtered.length})
              </h2>
              <button
                type="button"
                onClick={() => onChangeTab('mobilities')}
                className="text-xs font-semibold text-sky-400 hover:underline cursor-pointer"
              >
                Tüm Liste Görünümü →
              </button>
            </div>
            <MobilitiesGrid
              mobilities={filtered}
              onSelectMobility={onSelectMobility}
              onResetFilters={onResetFilters}
            />
          </div>
        </div>
      )}

      {activeTab === 'mobilities' && (
        <MobilitiesGrid
          mobilities={filtered}
          onSelectMobility={onSelectMobility}
          onResetFilters={onResetFilters}
        />
      )}

      {activeTab === 'schools' && (
        <KirsehirSchoolsView
          mobilities={yearData.mobilities}
          onSelectMobility={onSelectMobility}
          onFilterBySchoolOnMap={(schoolId) => {
            onChangeFilters({ ...filters, schoolId, district: 'Tümü', country: 'Tümü', theme: 'Tümü' })
            onChangeTab('map')
          }}
        />
      )}

      {activeTab === 'foreign' && (
        <ForeignSchoolsView
          mobilities={yearData.mobilities}
          onSelectMobility={onSelectMobility}
        />
      )}
    </motion.div>
  )
}
