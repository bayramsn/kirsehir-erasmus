import type { FilterState, Mobility } from '../types/erasmus'
import { SCHOOL_BY_ID } from '../data/schools'

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  activityType: 'Tümü',
  country: 'Tümü',
  district: 'Tümü',
  schoolId: 'Tümü',
  hostId: 'Tümü',
  theme: 'Tümü',
}

export function normalizeTr(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/i̇/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function filterMobilities(mobilities: Mobility[], filters: FilterState): Mobility[] {
  const q = normalizeTr(filters.search)

  return mobilities.filter((m) => {
    if (filters.activityType !== 'Tümü' && m.activityType !== filters.activityType) {
      return false
    }
    if (filters.country !== 'Tümü' && m.country !== filters.country) {
      return false
    }
    if (filters.district !== 'Tümü') {
      const hasDistrict = m.participants.some(
        (p) => SCHOOL_BY_ID[p.schoolId]?.district === filters.district
      )
      if (!hasDistrict) return false
    }
    if (filters.schoolId !== 'Tümü') {
      const hasSchool = m.participants.some((p) => p.schoolId === filters.schoolId)
      if (!hasSchool) return false
    }
    if (filters.hostId !== 'Tümü') {
      const hasHost = m.hostInstitutions.some((h) => h.id === filters.hostId)
      if (!hasHost) return false
    }
    if (filters.theme !== 'Tümü') {
      const hasTheme = m.themes.includes(filters.theme)
      if (!hasTheme) return false
    }
    if (q) {
      const haystackParts: string[] = [
        m.title,
        m.subtitle,
        m.country,
        m.city,
        m.displayLocation,
        m.activityType,
        m.datesDisplay,
        m.summary,
        ...m.themes,
        ...m.culturalVisits,
        ...m.hostInstitutions.map((h) => `${h.name} ${h.localName ?? ''} ${h.city}`),
        ...m.participants.map((p) => {
          const s = SCHOOL_BY_ID[p.schoolId]
          return `${p.name} ${p.rawSchoolName} ${s?.name ?? ''} ${s?.district ?? ''}`
        }),
      ]
      const haystack = normalizeTr(haystackParts.join(' '))
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.activityType !== 'Tümü' ||
    filters.country !== 'Tümü' ||
    filters.district !== 'Tümü' ||
    filters.schoolId !== 'Tümü' ||
    filters.hostId !== 'Tümü' ||
    filters.theme !== 'Tümü'
  )
}

export function getYearStats(mobilities: Mobility[]) {
  const countries = new Set(mobilities.map((m) => m.country))
  const cities = new Set(mobilities.map((m) => m.city))
  const schools = new Set<string>()
  const districts = new Set<string>()
  const hosts = new Set<string>()
  let totalParticipants = 0
  let totalTeachers = 0
  let totalStudents = 0

  for (const m of mobilities) {
    for (const h of m.hostInstitutions) hosts.add(h.id)
    for (const p of m.participants) {
      totalParticipants++
      if (p.role === 'Öğrenci') totalStudents++
      else totalTeachers++
      schools.add(p.schoolId)
      const sc = SCHOOL_BY_ID[p.schoolId]
      if (sc) districts.add(sc.district)
    }
  }

  return {
    mobilitiesCount: mobilities.length,
    countriesCount: countries.size,
    citiesCount: cities.size,
    schoolsCount: schools.size,
    districtsCount: districts.size,
    hostsCount: hosts.size,
    totalParticipants,
    totalTeachers,
    totalStudents,
    jobShadowingCount: mobilities.filter((m) => m.activityType === 'İşbaşı Gözlem').length,
    courseCount: mobilities.filter((m) => m.activityType === 'Kurs').length,
    studentMobilityCount: mobilities.filter((m) => m.activityType === 'Öğrenci Grup Hareketliliği').length,
  }
}

export const COUNTRY_FLAG_EMOJI: Record<string, string> = {
  Portekiz: '🇵🇹',
  Polonya: '🇵🇱',
  İspanya: '🇪🇸',
  Danimarka: '🇩🇰',
  Macaristan: '🇭🇺',
  Hollanda: '🇳🇱',
  Yunanistan: '🇬🇷',
}

export const KIRSEHIR_COORDS: [number, number] = [34.1639, 39.1425] // [lon, lat]
