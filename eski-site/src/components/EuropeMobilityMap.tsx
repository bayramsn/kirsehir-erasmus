import { useMemo, useRef, useState } from 'react'
import { geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry } from 'geojson'
import worldData from 'world-atlas/countries-50m.json'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  School,
  Users,
  X,
} from 'lucide-react'
import type { Mobility } from '../types/erasmus'
import { SCHOOL_BY_ID } from '../data/schools'
import { ActivityBadge, getActivityColor } from './ActivityBadge'
import { COUNTRY_FLAG_EMOJI, KIRSEHIR_COORDS } from '../utils/filters'

interface EuropeMobilityMapProps {
  mobilities: Mobility[]
  allMobilities: Mobility[]
  onSelectMobility: (slug: string) => void
  onSelectCountry: (country: string) => void
}

interface CityCluster {
  cityKey: string
  city: string
  country: string
  countryCode: string
  coordinates: [number, number]
  mobilities: Mobility[]
}

const WIDTH = 920
const HEIGHT = 560
const TURKEY_CODE = '792'

const LABEL_OFFSET: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }> = {
  'Lousada (Porto)': { dx: -12, dy: -12, anchor: 'end' },
  'Montijo (Lizbon)': { dx: -12, dy: 16, anchor: 'end' },
  'Sevilla (Mairena del Aljarafe)': { dx: 0, dy: 22, anchor: 'middle' },
  Deventer: { dx: -12, dy: -10, anchor: 'end' },
  Fredensborg: { dx: 12, dy: -8, anchor: 'start' },
  Varşova: { dx: 0, dy: -14, anchor: 'middle' },
  'Zamość': { dx: 12, dy: 6, anchor: 'start' },
  Budapeşte: { dx: 0, dy: 22, anchor: 'middle' },
  Selanik: { dx: -12, dy: 18, anchor: 'end' },
  'Kavala & Selanik': { dx: 12, dy: -12, anchor: 'start' },
}

export function EuropeMobilityMap({
  mobilities,
  allMobilities,
  onSelectMobility,
  onSelectCountry,
}: EuropeMobilityMapProps) {
  const [selectedCityKey, setSelectedCityKey] = useState<string | null>(null)
  const [hoveredCityKey, setHoveredCityKey] = useState<string | null>(null)
  const [hoveredCountryCode, setHoveredCountryCode] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<[number, number]>([0, 0])
  const dragRef = useRef<{ x: number; y: number; startPan: [number, number] } | null>(null)

  const countriesGeo = useMemo(() => {
    const topo = worldData as unknown as Topology<{ countries: GeometryCollection }>
    return feature(topo, topo.objects.countries) as FeatureCollection<Geometry>
  }, [])

  const { projection, pathGen } = useMemo(() => {
    const proj = geoMercator()
      .center([12.5, 48.2])
      .scale(680)
      .translate([WIDTH / 2 - 12, HEIGHT / 2 - 10])
    return { projection: proj, pathGen: geoPath(proj) }
  }, [])

  const kirsehirPoint = useMemo<[number, number]>(() => {
    return projection(KIRSEHIR_COORDS) ?? [0, 0]
  }, [projection])

  const visitedCodesAll = useMemo(
    () => new Set(allMobilities.map((m) => m.countryCode)),
    [allMobilities]
  )
  const visitedCodesFiltered = useMemo(
    () => new Set(mobilities.map((m) => m.countryCode)),
    [mobilities]
  )

  const codeToCountryName = useMemo(() => {
    const map: Record<string, string> = {}
    for (const m of allMobilities) map[m.countryCode] = m.country
    return map
  }, [allMobilities])

  const clusters = useMemo<CityCluster[]>(() => {
    const byCity = new Map<string, CityCluster>()
    for (const m of mobilities) {
      const existing = byCity.get(m.city)
      if (existing) existing.mobilities.push(m)
      else {
        byCity.set(m.city, {
          cityKey: m.city,
          city: m.city,
          country: m.country,
          countryCode: m.countryCode,
          coordinates: m.coordinates,
          mobilities: [m],
        })
      }
    }
    return Array.from(byCity.values())
  }, [mobilities])

  const activeCluster = useMemo(() => {
    if (!selectedCityKey) return null
    return clusters.find((c) => c.cityKey === selectedCityKey) ?? null
  }, [clusters, selectedCityKey])

  const makeArcPath = (from: [number, number], to: [number, number]) => {
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1])
    const cx = (from[0] + to[0]) / 2
    const cy = (from[1] + to[1]) / 2 - Math.min(dist * 0.24, 110)
    return `M ${from[0].toFixed(1)} ${from[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`
  }

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return
    dragRef.current = { x: e.clientX, y: e.clientY, startPan: pan }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setPan([
      Math.max(-280 * (zoom - 1), Math.min(280 * (zoom - 1), dragRef.current.startPan[0] + dx)),
      Math.max(-200 * (zoom - 1), Math.min(200 * (zoom - 1), dragRef.current.startPan[1] + dy)),
    ])
  }

  const handlePointerUp = () => {
    dragRef.current = null
  }

  const resetView = () => {
    setZoom(1)
    setPan([0, 0])
  }

  const zoomBy = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(2.6, Number((prev + delta).toFixed(2))))
      if (next === 1) setPan([0, 0])
      return next
    })
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Dark-Obsidian Vector Map Stage */}
      <div className="xl:col-span-8 obsidian-card rounded-3xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-3 bg-[#090F1E]">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
            <span className="text-xs sm:text-sm font-semibold text-white">
              Avrupa Hareketlilik Haritası (2B Vektör)
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
              İşbaşı Gözlem
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              Kurs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              Öğrenci
            </span>
          </div>
        </div>

        <div className="relative bg-[#070E1F] flex-1 min-h-[340px] sm:min-h-[460px] overflow-hidden select-none">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className={`w-full h-full block ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            <defs>
              <radialGradient id="obsidianOcean" cx="50%" cy="45%" r="68%">
                <stop offset="0%" stopColor="#0D1936" />
                <stop offset="100%" stopColor="#060B18" />
              </radialGradient>
            </defs>
            <rect width={WIDTH} height={HEIGHT} fill="url(#obsidianOcean)" />

            <g
              transform={`translate(${WIDTH / 2 + pan[0]}, ${HEIGHT / 2 + pan[1]}) scale(${zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`}
              style={{
                transition: dragRef.current ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Country Polygons (Unique key fix: `${id}-${i}`) */}
              <g>
                {countriesGeo.features.map((feat, i) => {
                  const id = String(feat.id ?? i)
                  const isTurkey = id === TURKEY_CODE
                  const isVisitedAll = visitedCodesAll.has(id)
                  const isVisitedFiltered = visitedCodesFiltered.has(id)
                  const isHovered = hoveredCountryCode === id
                  const isSelectedCountry = activeCluster && activeCluster.countryCode === id

                  let fill = '#111A2E'
                  let stroke = '#1E2D4A'
                  if (isTurkey) {
                    fill = '#2B2418'
                    stroke = '#8C6D37'
                  } else if (isSelectedCountry) {
                    fill = '#2563EB'
                    stroke = '#93C5FD'
                  } else if (isVisitedFiltered) {
                    fill = isHovered ? '#1D4ED8' : '#173A7A'
                    stroke = isHovered ? '#93C5FD' : '#3B82F6'
                  } else if (isVisitedAll) {
                    fill = '#132038'
                    stroke = '#233457'
                  }

                  const d = pathGen(feat)
                  if (!d) return null
                  return (
                    <path
                      key={`${id}-${i}`}
                      d={d}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelectedCountry || isHovered ? 1.15 : 0.65}
                      className={isVisitedFiltered ? 'cursor-pointer transition-colors duration-200' : ''}
                      onMouseEnter={() => {
                        if (isVisitedFiltered) setHoveredCountryCode(id)
                      }}
                      onMouseLeave={() => {
                        if (hoveredCountryCode === id) setHoveredCountryCode(null)
                      }}
                      onClick={() => {
                        if (isVisitedFiltered && codeToCountryName[id]) {
                          const cName = codeToCountryName[id]
                          const matching = clusters.filter((c) => c.country === cName)
                          if (matching.length === 1) setSelectedCityKey(matching[0].cityKey)
                          else onSelectCountry(cName)
                        }
                      }}
                    />
                  )
                })}
              </g>

              {/* Glowing Curved Arcs */}
              <g pointerEvents="none">
                {clusters.map((cluster) => {
                  const pt = projection(cluster.coordinates)
                  if (!pt) return null
                  const isFocused =
                    selectedCityKey === cluster.cityKey ||
                    hoveredCityKey === cluster.cityKey ||
                    hoveredCountryCode === cluster.countryCode
                  const primaryColor = getActivityColor(cluster.mobilities[0].activityType)
                  return (
                    <path
                      key={`arc-${cluster.cityKey}`}
                      d={makeArcPath(kirsehirPoint, pt)}
                      fill="none"
                      stroke={primaryColor}
                      strokeWidth={isFocused ? 2.4 : 1.35}
                      strokeDasharray={isFocused ? 'none' : '4 4'}
                      strokeLinecap="round"
                      opacity={selectedCityKey || hoveredCityKey ? (isFocused ? 1 : 0.2) : 0.85}
                      style={{ transition: 'opacity 0.22s, stroke-width 0.22s' }}
                    />
                  )
                })}
              </g>

              {/* Kırşehir Origin */}
              <g transform={`translate(${kirsehirPoint[0]}, ${kirsehirPoint[1]})`} pointerEvents="none">
                <circle r="7" fill="#F5C26B" opacity="0.35" className="kirsehir-pulse" />
                <circle r="5.5" fill="#F5C26B" stroke="#050811" strokeWidth="2" />
                <g transform="translate(0, 18)">
                  <rect x="-28" y="-8" width="56" height="15" rx="7.5" fill="#050811" stroke="#F5C26B" strokeWidth="0.7" />
                  <text
                    textAnchor="middle"
                    y="3"
                    fill="#F5C26B"
                    fontSize="8.5"
                    fontWeight="700"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    Kırşehir
                  </text>
                </g>
              </g>

              {/* City Pins */}
              <g>
                {clusters.map((cluster) => {
                  const pt = projection(cluster.coordinates)
                  if (!pt) return null
                  const isSelected = selectedCityKey === cluster.cityKey
                  const isHovered = hoveredCityKey === cluster.cityKey
                  const primaryColor = getActivityColor(cluster.mobilities[0].activityType)
                  const count = cluster.mobilities.length
                  const labelCfg = LABEL_OFFSET[cluster.city] ?? {
                    dx: 10,
                    dy: -10,
                    anchor: 'start' as const,
                  }
                  const shortCity = cluster.city
                    .replace(' (Mairena del Aljarafe)', '')
                    .replace(' (Porto)', '')
                    .replace(' (Lizbon)', '')
                    .replace(' & Selanik', '')

                  return (
                    <g
                      key={`pin-${cluster.cityKey}`}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredCityKey(cluster.cityKey)}
                      onMouseLeave={() => setHoveredCityKey(null)}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedCityKey(isSelected ? null : cluster.cityKey)
                      }}
                    >
                      {(isSelected || isHovered) && (
                        <circle r={count > 1 ? 16 : 13} fill={primaryColor} opacity="0.28" />
                      )}
                      <circle
                        r={isSelected ? 10 : count > 1 ? 9 : 6.5}
                        fill={primaryColor}
                        stroke="#050811"
                        strokeWidth={2}
                      />
                      {count > 1 && (
                        <text
                          textAnchor="middle"
                          y="3.3"
                          fill="#FFFFFF"
                          fontSize="8.8"
                          fontWeight="800"
                          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                        >
                          {count}
                        </text>
                      )}
                      <text
                        x={labelCfg.dx}
                        y={labelCfg.dy}
                        textAnchor={labelCfg.anchor}
                        fontSize={isSelected || isHovered ? '10.5' : '9.5'}
                        fontWeight={isSelected || isHovered ? '800' : '600'}
                        fill={isSelected ? '#FFFFFF' : '#E2E8F0'}
                        stroke="#050811"
                        strokeWidth="3.2"
                        paintOrder="stroke"
                        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                      >
                        {shortCity}
                      </text>
                    </g>
                  )
                })}
              </g>
            </g>
          </svg>

          {/* Zoom Controls */}
          <div className="absolute bottom-3.5 right-3.5 flex flex-col gap-1 glass-obsidian p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => zoomBy(0.35)}
              aria-label="Yakınlaştır"
              className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomBy(-0.35)}
              aria-label="Uzaklaştır"
              className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={resetView}
                aria-label="Görünümü sıfırla"
                className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-sky-400 cursor-pointer border-t border-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {hoveredCountryCode && codeToCountryName[hoveredCountryCode] && !hoveredCityKey && (
            <div className="pointer-events-none absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full glass-obsidian text-white text-xs font-medium flex items-center gap-1.5">
              <span>{COUNTRY_FLAG_EMOJI[codeToCountryName[hoveredCountryCode]]}</span>
              {codeToCountryName[hoveredCountryCode]}
            </div>
          )}
        </div>
      </div>

      {/* Right Dark Inspector Panel */}
      <div className="xl:col-span-4 obsidian-card rounded-3xl p-5 flex flex-col max-h-[600px]">
        <AnimatePresence mode="wait">
          {activeCluster ? (
            <motion.div
              key={activeCluster.cityKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col h-full min-h-0"
            >
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-white/[0.08]">
                <div>
                  <div className="text-xs font-mono text-sky-300 flex items-center gap-1.5">
                    <span>{COUNTRY_FLAG_EMOJI[activeCluster.country] ?? '🌍'}</span>
                    {activeCluster.country}
                  </div>
                  <h3 className="font-serif-editorial text-2xl font-semibold text-white">
                    {activeCluster.city}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    {activeCluster.mobilities.length} hareketlilik kaydı
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCityKey(null)}
                  aria-label="Seçimi kapat"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pt-4 space-y-4 pr-1">
                {activeCluster.mobilities.map((m) => {
                  const uniqueSchools = Array.from(
                    new Set(m.participants.map((p) => SCHOOL_BY_ID[p.schoolId]?.shortName ?? p.rawSchoolName))
                  )
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-white/[0.04] border border-white/[0.08] overflow-hidden"
                    >
                      {m.coverImage && (
                        <div className="aspect-[16/9] overflow-hidden relative">
                          <img src={m.coverImage} alt={m.title} className="w-full h-full object-cover" />
                          <div className="absolute top-2.5 left-2.5">
                            <ActivityBadge type={m.activityType} solid />
                          </div>
                        </div>
                      )}
                      <div className="p-4 space-y-3">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                            <Calendar className="w-3 h-3 text-sky-400" />
                            {m.datesDisplay}
                          </div>
                          <h4 className="font-display text-[15px] font-bold text-white mt-1 leading-snug">
                            {m.title}
                          </h4>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-start gap-1.5 text-slate-200">
                            <Building2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-sky-400" />
                            <span className="font-medium">
                              {m.hostInstitutions.map((h) => h.name).join(' · ')}
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5 text-slate-400">
                            <School className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                            <span>
                              {uniqueSchools.slice(0, 4).join(', ')}
                              {uniqueSchools.length > 4 ? ` +${uniqueSchools.length - 4} okul` : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-400 tabular-nums">
                            <Users className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                            <span>{m.participants.length} katılımcı</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {m.participants.slice(0, 6).map((p) => (
                            <span
                              key={p.name}
                              className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.08] text-[10.5px] text-slate-200"
                            >
                              {p.name}
                            </span>
                          ))}
                          {m.participants.length > 6 && (
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.03] text-[10.5px] text-slate-400">
                              +{m.participants.length - 6} kişi
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectMobility(m.slug)}
                          className="w-full h-9 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#050811] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          Detaylı Raporu Aç
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="default-list"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col h-full min-h-0"
            >
              <div className="pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-sky-400">
                  <MapPin className="w-3.5 h-3.5" />
                  Aktif Destinasyonlar
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Haritadan veya listeden bir şehir seçerek ev sahibi okulu ve katılımcıları açın.
                </p>
              </div>
              <div className="flex-1 overflow-y-auto pt-3 space-y-2 pr-1">
                {clusters.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Seçili filtrelerde gösterilecek şehir yok.
                  </div>
                ) : (
                  clusters.map((cluster) => (
                    <button
                      key={cluster.cityKey}
                      type="button"
                      onMouseEnter={() => setHoveredCityKey(cluster.cityKey)}
                      onMouseLeave={() => setHoveredCityKey(null)}
                      onClick={() => setSelectedCityKey(cluster.cityKey)}
                      className="w-full p-3 rounded-2xl bg-white/[0.04] hover:bg-sky-500/15 border border-white/[0.06] hover:border-sky-400/40 text-left flex items-center gap-3 transition-all cursor-pointer group"
                    >
                      <span className="text-xl shrink-0">
                        {COUNTRY_FLAG_EMOJI[cluster.country] ?? '🌍'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-white group-hover:text-sky-300 truncate">
                          {cluster.city}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {cluster.mobilities.map((m) => m.hostInstitutions[0]?.name).join(' · ')}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] font-bold text-white tabular-nums shrink-0">
                        {cluster.mobilities.length}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
