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
  | 'Boztepe'
  | 'Bilinmiyor'

export type SchoolLevel = 'Anaokulu' | 'İlkokul' | 'Ortaokul' | 'Lise' | 'Özel Eğitim' | 'Bilim ve Sanat Merkezi'

export interface KirsehirSchool {
  id: string
  name: string
  district: KirsehirDistrict
  level: SchoolLevel
}

export interface Participant {
  name: string
  role: 'Öğretmen' | 'Öğrenci' | 'Refakatçi Öğretmen'
  schoolId: string
  rawSchoolName?: string
}

export interface HostInstitution {
  id?: string
  name: string
  localName?: string
  city: string
  country?: string
  foundedYear?: string
  level: string
  type: string
  description: string
  highlights: string[]
  coordinates?: [number, number] // [lon, lat]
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

export interface Mobility {
  id?: string
  slug: string
  order?: number
  year: number
  country: string
  countryCode: string // ISO 3166-1 numeric for world-atlas matching
  iso2?: string
  city: string
  displayLocation?: string
  coordinates: [number, number] // [lon, lat]
  datesDisplay: string
  monthOrder?: number // chronological order within accreditation year
  activityType: ActivityType
  title: string
  subtitle?: string
  summary: string
  hostInstitutions: HostInstitution[]
  participants: Participant[]
  accompanyingNote?: string
  educationSystemOverview: string[]
  comparison: Partial<EducationComparison>
  dailyLog: DayEntry[]
  culturalVisits: string[]
  keyTakeaways: string[]
  themes: string[]
  pdfPages: [number, number]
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

/** 2021-2024 veri dosyalarının kısa yazımı; veri.ts bunu Mobility'ye çevirir. */
type Kim = [okul: string, adlar: string][]
export interface Kayit {
  slug: string; kapak: string; alt: string; yon: 'ust' | 'alt' | 'sag'; kisa: string; kay?: number
  fikir: string; kare: string; kareAlt: string
  ulke: string; sehir: string; yer: [number, number]; tarih: string; tur: ActivityType
  baslik: string; ozet: string
  kurumlar: HostInstitution[]
  /** tur'a göre öğretmen ya da öğrenci; ogretmen ve refakat yalnızca karışık gruplarda */
  kim: Kim; ogretmen?: Kim; refakat?: Kim; not?: string
  gun: [etiket: string, baslik: string, ozet: string, gozlem: string[], ek?: { soz?: string }][]
  cevap: { sure?: string; sinif?: string; forma?: string; odev?: string; dijital?: string; ozel?: string; akilda: string }
  sistem: string[]; gezi: string[]; kalan: string[]; konular: string[]; sayfa: [number, number]
}
export type DersSatiri = [ad: string, slug: string, enAz: number, enCok: number]
export interface Donem {
  yil: number; proje: string; sayfa: number
  /** "kaç öğretmen, kaç öğrenci" adımının cümlesi */
  ogrenci: string
  ders?: { yazi: string; liste: DersSatiri[] }
  kayitlar: Kayit[]
}
