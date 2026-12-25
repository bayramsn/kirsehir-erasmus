import { useCallback, useEffect, useMemo, useState } from 'react'
import { ACCREDITATION_YEARS, YEARS_BY_NUMBER } from './data/years'
import type { ActivityType, FilterState, PortalTab } from './types/erasmus'
import { DEFAULT_FILTERS } from './utils/filters'
import { useLenis } from './hooks/useLenis'
import { Navbar } from './components/Navbar'
import { HomeView } from './components/HomeView'
import { UpcomingYearView } from './components/UpcomingYearView'
import { YearPortalView } from './components/YearPortalView'
import { MobilityDetailView } from './components/MobilityDetailView'
import { CommandSearch } from './components/CommandSearch'
import { Footer } from './components/Footer'

interface RouteState {
  year: number | null
  tab: PortalTab
  slug: string | null
}

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '').trim()
  if (!raw) return { year: null, tab: 'map', slug: null }
  const parts = raw.split('/').filter(Boolean)
  const yearNum = Number(parts[0])
  if (!Number.isFinite(yearNum) || !YEARS_BY_NUMBER[yearNum]) {
    return { year: null, tab: 'map', slug: null }
  }
  if (parts[1] === 'hareketlilik' && parts[2]) {
    return { year: yearNum, tab: 'map', slug: parts[2] }
  }
  if (parts[1] === 'faaliyetler') return { year: yearNum, tab: 'mobilities', slug: null }
  if (parts[1] === 'okullar') return { year: yearNum, tab: 'schools', slug: null }
  if (parts[1] === 'yabanci-kurumlar') return { year: yearNum, tab: 'foreign', slug: null }
  return { year: yearNum, tab: 'map', slug: null }
}

function buildHash(state: RouteState): string {
  if (state.year === null) return '#/'
  if (state.slug) return `#/${state.year}/hareketlilik/${state.slug}`
  if (state.tab === 'mobilities') return `#/${state.year}/faaliyetler`
  if (state.tab === 'schools') return `#/${state.year}/okullar`
  if (state.tab === 'foreign') return `#/${state.year}/yabanci-kurumlar`
  return `#/${state.year}`
}

export default function App() {
  useLenis()
  const [route, setRoute] = useState<RouteState>(() => parseHash())
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [searchOpen, setSearchOpen] = useState(false)

  const navigate = useCallback((next: RouteState) => {
    setRoute(next)
    const nextHash = buildHash(next)
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.dispatchEvent(new Event('erasmus-scroll-top'))
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const activeYear = route.year !== null ? YEARS_BY_NUMBER[route.year] : null

  const mobilityContext = useMemo(() => {
    if (!activeYear || !route.slug) return null
    const idx = activeYear.mobilities.findIndex((m) => m.slug === route.slug)
    if (idx === -1) return null
    return {
      mobility: activeYear.mobilities[idx],
      prev: idx > 0 ? activeYear.mobilities[idx - 1] : null,
      next: idx < activeYear.mobilities.length - 1 ? activeYear.mobilities[idx + 1] : null,
    }
  }, [activeYear, route.slug])

  const handleGoHome = () => navigate({ year: null, tab: 'map', slug: null })

  const handleSelectYear = (year: number) => {
    setFilters(DEFAULT_FILTERS)
    navigate({ year, tab: 'map', slug: null })
  }

  const handleSelectYearWithActivity = (year: number, activity: ActivityType) => {
    setFilters({ ...DEFAULT_FILTERS, activityType: activity })
    navigate({ year, tab: 'map', slug: null })
  }

  const handleSelectYearWithTheme = (year: number, theme: string) => {
    setFilters({ ...DEFAULT_FILTERS, theme })
    navigate({ year, tab: 'map', slug: null })
  }

  const handleSelectMobility = (year: number, slug: string) => {
    navigate({ year, tab: route.tab, slug })
  }

  const handleFilterBySchool = (year: number, schoolId: string) => {
    setFilters({ ...DEFAULT_FILTERS, schoolId })
    navigate({ year, tab: 'map', slug: null })
  }

  const handleFilterByHost = (year: number, hostId: string) => {
    setFilters({ ...DEFAULT_FILTERS, hostId })
    navigate({ year, tab: 'map', slug: null })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050811] text-[#F5F7FA]">
      <Navbar
        years={ACCREDITATION_YEARS}
        selectedYear={route.year}
        onGoHome={handleGoHome}
        onSelectYear={handleSelectYear}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">
        {!activeYear && (
          <HomeView
            years={ACCREDITATION_YEARS}
            onSelectYear={handleSelectYear}
            onSelectYearWithActivity={handleSelectYearWithActivity}
            onSelectYearWithTheme={handleSelectYearWithTheme}
            onSelectMobility={handleSelectMobility}
          />
        )}

        {activeYear && activeYear.status === 'upcoming' && (
          <UpcomingYearView
            yearData={activeYear}
            onBack={handleGoHome}
            onOpen2025={() => handleSelectYear(2025)}
          />
        )}

        {activeYear && activeYear.status === 'published' && mobilityContext && (
          <MobilityDetailView
            mobility={mobilityContext.mobility}
            prevMobility={mobilityContext.prev}
            nextMobility={mobilityContext.next}
            onBack={() => navigate({ year: activeYear.year, tab: route.tab, slug: null })}
            onSelectMobility={(slug) => handleSelectMobility(activeYear.year, slug)}
            onFilterBySchool={(schoolId) => handleFilterBySchool(activeYear.year, schoolId)}
          />
        )}

        {activeYear && activeYear.status === 'published' && !mobilityContext && (
          <YearPortalView
            yearData={activeYear}
            activeTab={route.tab}
            filters={filters}
            onChangeTab={(tab) => navigate({ year: activeYear.year, tab, slug: null })}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onGoHome={handleGoHome}
            onSelectMobility={(slug) => handleSelectMobility(activeYear.year, slug)}
          />
        )}
      </main>

      <Footer />

      <CommandSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        years={ACCREDITATION_YEARS}
        onSelectMobility={handleSelectMobility}
        onSelectSchool={handleFilterBySchool}
        onSelectHost={handleFilterByHost}
      />
    </div>
  )
}
