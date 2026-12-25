import { Globe2, Search } from 'lucide-react'
import type { AccreditationYear } from '../types/erasmus'

interface NavbarProps {
  years: AccreditationYear[]
  selectedYear: number | null
  onGoHome: () => void
  onSelectYear: (year: number) => void
  onOpenSearch: () => void
}

export function Navbar({
  years,
  selectedYear,
  onGoHome,
  onSelectYear,
  onOpenSearch,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left group shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform">
            <Globe2 className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <div className="font-display font-bold text-[13.5px] sm:text-sm tracking-[-0.02em] text-white">
              Kırşehir MEM · Erasmus+
            </div>
            <div className="text-[10.5px] text-slate-400 font-mono hidden sm:block">
              AKREDİTASYON · 2021–2025
            </div>
          </div>
        </button>

        {/* Year Switcher */}
        <nav
          aria-label="Akreditasyon yılları"
          className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.05] border border-white/[0.08]"
        >
          {years.map((y) => {
            const isActive = selectedYear === y.year
            const isPublished = y.status === 'published'
            return (
              <button
                key={y.year}
                type="button"
                onClick={() => onSelectYear(y.year)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tabular-nums transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-white text-[#050811] shadow-sm'
                    : isPublished
                    ? 'text-white/90 hover:text-white hover:bg-white/10'
                    : 'text-slate-400 hover:text-white/80'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isPublished
                      ? isActive
                        ? 'bg-emerald-500'
                        : 'bg-emerald-400'
                      : 'bg-slate-600'
                  }`}
                />
                {y.year}
              </button>
            )
          })}
        </nav>

        {/* Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-xs text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <Search className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Ara…</span>
          <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white/[0.06] rounded border border-white/[0.08]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Mobile Year Strip */}
      <div className="md:hidden border-t border-white/[0.06] px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {years.map((y) => {
          const isActive = selectedYear === y.year
          const isPublished = y.status === 'published'
          return (
            <button
              key={y.year}
              type="button"
              onClick={() => onSelectYear(y.year)}
              className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-[#050811]'
                  : isPublished
                  ? 'bg-white/10 text-white border border-white/15'
                  : 'bg-white/[0.04] text-slate-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPublished ? (isActive ? 'bg-emerald-600' : 'bg-emerald-400') : 'bg-slate-600'
                }`}
              />
              {y.year}
            </button>
          )
        })}
      </div>
    </header>
  )
}
