import type { AccreditationYear } from '../../types/erasmus'
import { YEAR_2025 } from './2025'

export const ACCREDITATION_YEARS: AccreditationYear[] = [
  {
    year: 2021,
    status: 'upcoming',
    title: '2021 Erasmus+ Okul Eğitimi Akreditasyonu',
    subtitle: 'Akreditasyon başlangıç dönemi toplu raporu arşive eklenecek',
    periodLabel: '2021 Dönemi',
    description:
      "2021 yılı toplu rapor PDF belgesi sisteme aktarıldığında; o yıl ziyaret edilen Avrupa ülkeleri, yabancı ev sahibi okullar, Kırşehir'den katılan okullar, öğretmen ve öğrenci listeleri ile fotoğraf galerileri bu ekranda otomatik olarak yayınlanacaktır.",
    expectedPdfNote: '2021 Toplu Rapor PDF bekleniyor',
    mobilities: [],
  },
  {
    year: 2022,
    status: 'upcoming',
    title: '2022 Erasmus+ Okul Eğitimi Akreditasyonu',
    subtitle: 'İkinci dönem toplu raporu arşive eklenecek',
    periodLabel: '2022 Dönemi',
    description:
      "2022 yılı toplu rapor PDF belgesi sisteme aktarıldığında; tüm hareketlilik rotaları Avrupa haritası üzerinde, katılımcı okullar ve faaliyet türleriyle birlikte detaylı filtrelenebilir olarak erişime açılacaktır.",
    expectedPdfNote: '2022 Toplu Rapor PDF bekleniyor',
    mobilities: [],
  },
  {
    year: 2023,
    status: 'upcoming',
    title: '2023 Erasmus+ Okul Eğitimi Akreditasyonu',
    subtitle: 'Üçüncü dönem toplu raporu arşive eklenecek',
    periodLabel: '2023 Dönemi',
    description:
      "2023 yılı toplu rapor PDF belgesi sisteme aktarıldığında; işbaşı gözlem, kurs ve öğrenci grup hareketlilikleri, ülke bazlı eğitim karşılaştırmaları ve fotoğraf arşivleriyle bu alanda görüntülenecektir.",
    expectedPdfNote: '2023 Toplu Rapor PDF bekleniyor',
    mobilities: [],
  },
  {
    year: 2024,
    status: 'upcoming',
    title: '2024 Erasmus+ Okul Eğitimi Akreditasyonu',
    subtitle: 'Dördüncü dönem toplu raporu arşive eklenecek',
    periodLabel: '2024 Dönemi',
    description:
      "2024 yılı toplu rapor PDF belgesi sisteme aktarıldığında; önceki yıllarla kesintisiz karşılaştırma yapılabilen harita, okul ve yabancı kurum dizini bu bölümde otomatik olarak etkinleşecektir.",
    expectedPdfNote: '2024 Toplu Rapor PDF bekleniyor',
    mobilities: [],
  },
  YEAR_2025,
]

export const YEARS_BY_NUMBER: Record<number, AccreditationYear> = Object.fromEntries(
  ACCREDITATION_YEARS.map((y) => [y.year, y])
)
