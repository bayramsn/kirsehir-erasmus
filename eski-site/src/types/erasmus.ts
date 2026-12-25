export type ActivityType =
  | 'İşbaşı Gözlem'
  | 'Kurs'
  | 'Öğrenci Grup Hareketliliği'

export type KirsehirDistrict =
  | 'Merkez'
  | 'Kaman'
  | 'Mucur'
  | 'Akpınar'
  | 'Akçakent'
  | 'Çiçekdağı'

export type SchoolLevel = 'Anaokulu' | 'İlkokul' | 'Ortaokul' | 'Lise'

export interface KirsehirSchool {
  id: string
  name: string
  shortName: string
  district: KirsehirDistrict
  level: SchoolLevel
}

export interface Participant {
  name: string
  role: 'Öğretmen' | 'Öğrenci' | 'Refakatçi Öğretmen'
  schoolId: string
  rawSchoolName: string
}

export interface HostInstitution {
  id: string
  name: string
  localName?: string
  city: string
  country: string
  foundedYear?: string
  level: string
  type: string
  description: string
  highlights: string[]
  coordinates: [number, number] // [lon, lat]
  address?: string
}

export interface DayEntry {
  dayLabel: string
  title: string
  summary: string
  observations: string[]
  quote?: string
  culturalSite?: string
}

export interface EducationComparison {
  lessonDuration: string
  classSize: string
  uniformPolicy: string
  homeworkApproach: string
  digitalAndAI: string
  specialEducation: string
  standoutPractice: string
}

export interface GalleryImage {
  src: string
  page: number
  width: number
  height: number
  caption?: string
}

export interface Mobility {
  id: string
  slug: string
  order: number
  year: number
  country: string
  countryCode: string // ISO 3166-1 numeric for world-atlas matching
  iso2: string
  city: string
  displayLocation: string
  coordinates: [number, number] // [lon, lat]
  datesDisplay: string
  monthOrder: number // chronological order within accreditation year
  activityType: ActivityType
  title: string
  subtitle: string
  summary: string
  hostInstitutions: HostInstitution[]
  participants: Participant[]
  accompanyingNote?: string
  educationSystemOverview: string[]
  comparison: EducationComparison
  dailyLog: DayEntry[]
  culturalVisits: string[]
  keyTakeaways: string[]
  themes: string[]
  pdfPages: [number, number]
  coverImage: string
  gallery: GalleryImage[]
}

export interface Foreword {
  author: string
  role: string
  title: string
  paragraphs: string[]
}

export interface AccreditationYear {
  year: number
  status: 'published' | 'upcoming'
  projectCode?: string
  title: string
  subtitle: string
  periodLabel: string
  description: string
  expectedPdfNote?: string
  foreword?: Foreword
  mobilities: Mobility[]
}

export type PortalTab = 'map' | 'mobilities' | 'schools' | 'foreign'

export interface FilterState {
  search: string
  activityType: ActivityType | 'Tümü'
  country: string | 'Tümü'
  district: KirsehirDistrict | 'Tümü'
  schoolId: string | 'Tümü'
  hostId: string | 'Tümü'
  theme: string | 'Tümü'
}
