import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, Compass, School, Search, User, X } from 'lucide-react'
import type { AccreditationYear } from '../types/erasmus'
import { KIRSEHIR_SCHOOLS } from '../data/schools'
import { COUNTRY_FLAG_EMOJI, normalizeTr } from '../utils/filters'

interface CommandSearchProps {
  isOpen: boolean
  onClose: () => void
  years: AccreditationYear[]
  onSelectMobility: (year: number, slug: string) => void
  onSelectSchool: (year: number, schoolId: string) => void
  onSelectHost: (year: number, hostId: string) => void
}

interface SearchResultItem {
  key: string
  category: 'Hareketlilik' | 'Yabancı Kurum' | 'Kırşehir Okulu' | 'Katılımcı'
  title: string
  subtitle: string
  action: () => void
}

export function CommandSearch({
  isOpen,
  onClose,
  years,
  onSelectMobility,
  onSelectSchool,
  onSelectHost,
}: CommandSearchProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 40)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const results = useMemo<SearchResultItem[]>(() => {
    const q = normalizeTr(query)
    const published = years.filter((y) => y.status === 'published')
    const items: SearchResultItem[] = []

    for (const y of published) {
      for (const m of y.mobilities) {
        const hay = normalizeTr(
          `${m.title} ${m.country} ${m.city} ${m.activityType} ${m.datesDisplay} ${m.themes.join(' ')}`
        )
        if (!q || hay.includes(q)) {
          items.push({
            key: `m-${m.id}`,
            category: 'Hareketlilik',
            title: m.title,
            subtitle: `${COUNTRY_FLAG_EMOJI[m.country] ?? ''} ${m.city}, ${m.country} · ${m.datesDisplay}`,
            action: () => {
              onSelectMobility(y.year, m.slug)
              onClose()
            },
          })
        }
      }

      const seenHosts = new Set<string>()
      for (const m of y.mobilities) {
        for (const h of m.hostInstitutions) {
          if (seenHosts.has(h.id)) continue
          seenHosts.add(h.id)
          const hay = normalizeTr(`${h.name} ${h.localName ?? ''} ${h.city} ${h.country} ${h.type}`)
          if (q && hay.includes(q)) {
            items.push({
              key: `h-${h.id}`,
              category: 'Yabancı Kurum',
              title: h.name,
              subtitle: `${COUNTRY_FLAG_EMOJI[h.country] ?? ''} ${h.city}, ${h.country} · ${h.level}`,
              action: () => {
                onSelectHost(y.year, h.id)
                onClose()
              },
            })
          }
        }
      }

      const activeSchoolIds = new Set(
        y.mobilities.flatMap((m) => m.participants.map((p) => p.schoolId))
      )
      for (const s of KIRSEHIR_SCHOOLS) {
        if (!activeSchoolIds.has(s.id)) continue
        const hay = normalizeTr(`${s.name} ${s.district} ${s.level}`)
        if (q && hay.includes(q)) {
          items.push({
            key: `s-${y.year}-${s.id}`,
            category: 'Kırşehir Okulu',
            title: s.name,
            subtitle: `${s.district} İlçesi · ${s.level}`,
            action: () => {
              onSelectSchool(y.year, s.id)
              onClose()
            },
          })
        }
      }

      if (q.length >= 2) {
        for (const m of y.mobilities) {
          for (const p of m.participants) {
            const hay = normalizeTr(`${p.name} ${p.rawSchoolName}`)
            if (hay.includes(q)) {
              items.push({
                key: `p-${m.id}-${p.name}`,
                category: 'Katılımcı',
                title: p.name,
                subtitle: `${p.role} · ${p.rawSchoolName} → ${m.city}`,
                action: () => {
                  onSelectMobility(y.year, m.slug)
                  onClose()
                },
              })
            }
          }
        }
      }
    }

    return items.slice(0, 18)
  }, [query, years, onSelectMobility, onSelectSchool, onSelectHost, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-start justify-center pt-[10vh] px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl shadow-2xl border border-white/15 bg-[#0A1122]/96 backdrop-blur-xl overflow-hidden text-white"
          >
            <div className="flex items-center gap-3 px-4 h-14 border-b border-white/[0.08]">
              <Search className="w-5 h-5 text-sky-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ülke, şehir, yabancı okul, Kırşehir okulu, öğretmen veya öğrenci ara…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  &ldquo;{query}&rdquo; için eşleşen kayıt bulunamadı.
                </div>
              ) : (
                <div className="space-y-1">
                  {!query && (
                    <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      2025 Hareketlilikleri — Yazmaya başlayın
                    </div>
                  )}
                  {results.map((item) => {
                    const Icon =
                      item.category === 'Hareketlilik'
                        ? Compass
                        : item.category === 'Yabancı Kurum'
                        ? Building2
                        : item.category === 'Kırşehir Okulu'
                        ? School
                        : User
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={item.action}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.07] text-left transition-colors cursor-pointer group"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-sky-400 shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-white truncate">{item.title}</div>
                          <div className="text-xs text-slate-400 truncate">{item.subtitle}</div>
                        </div>
                        <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 shrink-0">
                          {item.category}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
