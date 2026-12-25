// Sitenin tek veri kapısı: rapor, fotoğraflar, okullar ve gök haritası hesabı.
import { geoAzimuthalEquidistant } from 'd3-geo';
import { MOBILITIES_2025, YEAR_2025 } from './2025';
import { KIRSEHIR_SCHOOLS } from './schools';
import fotolar from './fotograflar.json';
import { Y2021 } from './2021';
import { Y2022 } from './2022';
import { Y2023 } from './2023';
import { Y2024 } from './2024';
import { DERS, DURAKLAR, NEHIR } from './hikaye';
import r2021 from './rapor-2021.json';
import r2022 from './rapor-2022.json';
import r2023 from './rapor-2023.json';
import r2024 from './rapor-2024.json';
import r2025 from './rapor.json';
import type { Donem, Kayit, Mobility } from './types';

/** Reşit olmayan öğrencilerin adları raporda açık yazıyor. false yapılırsa sitede baş harfleriyle görünür (KVKK). */
export const OGRENCI_ADLARI_ACIK = true;

export const site = {
  ad: 'Kırşehir Erasmus+',
  tamAd: 'Erasmus+ Okul Eğitimi Akreditasyonu',
  kurum: 'Kırşehir İl Millî Eğitim Müdürlüğü',
  uyari: 'Erasmus+ Programı kapsamında Avrupa Komisyonu tarafından desteklenmiştir. Ancak, burada ifade edilen görüşlerden Avrupa Komisyonu ve Türkiye Ulusal Ajansı sorumlu tutulamaz.',
};
/** Rapor kapağındaki logolar, aynı dosyalardan. */
export const KURUMLAR = [
  { dosya: 'erasmus', baslik: 'Erasmus+', rol: 'Okullara Avrupa’nın kapısını açan program.', ad: 'Erasmus+ Programı', url: 'https://erasmus-plus.ec.europa.eu/', w: 418, h: 86 },
  { dosya: 'ab-finanse', baslik: 'Avrupa Birliği', rol: '{n} yolculuğu finanse etti.', ad: 'Avrupa Komisyonu: Avrupa Birliği tarafından finanse edilmektedir', url: 'https://commission.europa.eu/', w: 178, h: 130 },
  { dosya: 'ulusal-ajans', baslik: 'Türkiye Ulusal Ajansı', rol: 'Programı Türkiye’de yürütüyor.', ad: 'Türkiye Ulusal Ajansı', url: 'https://www.ua.gov.tr/', w: 535, h: 282 },
  { dosya: 'turkiye-ab', baslik: 'Türkiye ve Avrupa Birliği', rol: 'İki bayrak yan yana: yolculuğun iki ucu.', ad: 'Avrupa Birliği Türkiye Delegasyonu', url: 'https://www.eeas.europa.eu/delegations/turkiye_tr', w: 266, h: 170 },
  { dosya: 'meb', baslik: 'Millî Eğitim Bakanlığı', rol: 'Yola çıkan {okul} okulun bağlı olduğu bakanlık.', ad: 'Türkiye Cumhuriyeti Millî Eğitim Bakanlığı', url: 'https://www.meb.gov.tr/', w: 405, h: 405 },
];
/** kok: 2025 için '', öteki yıllar için '/2024' gibi. Arşiv bütün yılların ortağı. */
export const menu = (kok: string) => [
  { ad: 'Hareketlilikler', yol: `${kok}/#hareketlilikler`, burada: '/hareketlilik/' },
  { ad: 'Okullar', yol: `${kok}/okullar/`, burada: `${kok}/okullar/` },
  { ad: 'Karşılaştırma', yol: `${kok}/karsilastirma/`, burada: `${kok}/karsilastirma/` },
  { ad: 'Arşiv', yol: '/arsiv/', burada: '/arsiv/' },
];

export type Foto = { ad: string; w: number; h: number; s: number };
type Sayfa = { b: string; g: string | null; p: string[] };
export const FOTO = fotolar as Record<string, Foto[]>;
const RAPOR = { 2021: r2021, 2022: r2022, 2023: r2023, 2024: r2024, 2025: r2025 } as unknown as Record<number, Record<string, Sayfa>>;

// Kapak: her hareketliliği en iyi anlatan kare. yon: haritadaki etiketin yıldıza göre yeri.
type Ek = { kapak: string; alt: string; yon: string; kisa: string };
const EK: Record<string, Ek> = {
  'portekiz-lousada': { kapak: 's007-1', alt: 'Kırşehirli öğretmenler Lousada’daki okulda Avrupa projeleri panosunun önünde', yon: 'ust', kisa: 'Lousada' },
  'polonya-varsova': { kapak: 's037-1', alt: 'Kurs grubu Varşova’da akşam ışıkları altındaki buz pistinin yanında', yon: 'sag', kisa: 'Varşova' },
  'ispanya-sevilla': { kapak: 's058-1', alt: 'Öğretmenler Mairena del Aljarafe’deki okulun kalp biçimli duvar resminin önünde', yon: 'alt', kisa: 'Sevilla' },
  'portekiz-montijo': { kapak: 's063-1', alt: 'Dokuz öğretmen Lizbon’da sarı LISBOA harflerinin arkasında', yon: 'ust', kisa: 'Montijo' },
  'danimarka-fredensborg': { kapak: 's083-1', alt: 'Öğretmen grubu Fredensborg Skole’nin çimenliğinden okula yürüyor', yon: 'ust', kisa: 'Fredensborg' },
  'polonya-zamosc': { kapak: 's111-1', alt: 'Öğretmenler ve öğrenciler Zamość’taki okulun merdivenlerinde', yon: 'sag', kisa: 'Zamość' },
  'macaristan-ogrenci': { kapak: 's126-1', alt: 'Mucur Fatih Ortaokulu öğrencileri Budapeşte’de parlamento binasının önünde', yon: 'alt', kisa: 'Budapeşte' },
  'macaristan-ogretmen': { kapak: 's131-1', alt: 'Öğretmenler Budapeşte’de bir sınıfta ders gözlüyor', yon: 'alt', kisa: 'Budapeşte' },
  'hollanda-leerschool': { kapak: 's140-1', alt: 'Öğretmenler Deventer Leerschool’un önünde Türk bayrağıyla', yon: 'ust', kisa: 'Deventer' },
  'hollanda-steam-kurs': { kapak: 's169-1', alt: 'Saxion Üniversitesi’nde renkli ışıklarla aydınlatılmış laboratuvar', yon: 'alt', kisa: 'Deventer' },
  'yunanistan-ogrenci': { kapak: 's175-1', alt: 'Denizden Kavala: kale, evler ve kıyı', yon: 'ust', kisa: 'Kavala' },
  'yunanistan-ogretmen': { kapak: 's188-1', alt: 'Öğretmenler Selanik’teki ilkokulun duvar resmi önünde proje pankartıyla', yon: 'alt', kisa: 'Selanik' },
};
// Archivo'nun genişlik ekseni: her ülke adı aynı ölçüyü doldurur (scripts/olc.mjs ile ölçüldü).
export const GENISLIK: Record<string, number> = { Portekiz: 107.5, Polonya: 110.2, İspanya: 112.7, Danimarka: 78.5, Macaristan: 74.7, Hollanda: 98.5, Yunanistan: 76.2, İtalya: 125, Malta: 125, Çekya: 125, Romanya: 92.5, Almanya: 100.2, Litvanya: 103.5, 'Kuzey Makedonya': 72.5 };

export const KIRSEHIR: [number, number] = [34.1639, 39.1425];
/** Kırşehir merkezli azimutal eş uzaklık: 1 birim = 1 km, merkezden uzaklıklar gerçek. */
export const gok = geoAzimuthalEquidistant().rotate([-KIRSEHIR[0], -KIRSEHIR[1]]).scale(6371).translate([0, 0]).clipAngle(62);

const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "27 Kasım-3 Aralık 2023" → gidiş gününün yıl başından beri ay sayısı (2023 * 12 + 10 + 27/31) */
export const ayNo = (t: string) => {
  const aylar = [...t.matchAll(/\p{L}+/gu)].map((a) => AY.indexOf(a[0])), yil = +t.slice(-4), gun = parseInt(t);
  if (!aylar.length || aylar.includes(-1) || !yil || !gun) throw new Error(`Tarih okunamadı: ${t}`);
  return (yil - +(aylar[0]! > aylar.at(-1)!)) * 12 + aylar[0]! + gun / 31;
};
const YON = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'];
const adi = (ad: string, rol: string) => rol !== 'Öğrenci' || OGRENCI_ADLARI_ACIK ? ad : ad.split(/\s+/).map((k) => k[0] + '.').join(' ');

export type Hareketlilik = ReturnType<typeof kur>;
function kur(m: Mobility, e: Ek, [ilk, ay]: [number, number]) {
  const [x, y] = gok(m.coordinates)!, km = Math.round(Math.hypot(x, y));
  const aci = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
  const foto = FOTO[m.slug]!;
  const kapak = foto.find((f) => f.ad === e.kapak)!;
  if (!kapak) throw new Error(`Kapak yok: ${m.slug}/${e.kapak}`);
  const sayfalar = Array.from({ length: m.pdfPages[1] - m.pdfPages[0] + 1 }, (_, i) => m.pdfPages[0] + i)
    .map((no) => ({ no, ...(RAPOR[m.year]![no] ?? { b: '', g: null, p: [] }), foto: foto.filter((f) => f.s === no) }))
    .filter((s) => s.p.length || s.foto.length);
  return {
    ...m, participants: m.participants.map((p) => ({ ...p, name: adi(p.name, p.role) })),
    x, y, km, aci, takvim: (ayNo(m.datesDisplay) - ilk) / ay, yonAdi: YON[Math.round(aci / 45) % 8]!, foto, kapak, kapakAlt: e.alt, yon: e.yon, kisa: e.kisa,
    sayfalar, yol: `/hareketlilik/${m.slug}/`,
  };
}

const KOD: Record<string, string> = { İtalya: '380', Malta: '470', Çekya: '203', Romanya: '642', Almanya: '276', 'Kuzey Makedonya': '807', Litvanya: '440', Yunanistan: '300', Macaristan: '348', Portekiz: '620', İspanya: '724', Danimarka: '208', Hollanda: '528' };
/** "Ayşe Leyya Doğan" → "Ayşe Leyya DOĞAN"; çift soyadlar veri dosyasında zaten büyük harfle yazılır. */
const soyad = (ad: string) => { const k = ad.trim().split(' '); if (!k.some((x) => x.length > 2 && x === x.toLocaleUpperCase('tr'))) k.push(k.pop()!.toLocaleUpperCase('tr')); return k.join(' '); };
function ac(k: Kayit, yil: number): Mobility {
  const kim = (liste: Kayit['kim'] = [], role: Mobility['participants'][number]['role']) => liste.flatMap(([schoolId, adlar]) => adlar.split(', ').map((ad) => ({ name: soyad(ad), role, schoolId })));
  const { sure, sinif, forma, odev, dijital, ozel, akilda } = k.cevap;
  if (!KOD[k.ulke]) throw new Error(`Ülke kodu yok: ${k.ulke}`);
  return {
    slug: k.slug, year: yil, country: k.ulke, countryCode: KOD[k.ulke]!, city: k.sehir, coordinates: k.yer, datesDisplay: k.tarih, activityType: k.tur,
    title: k.baslik, summary: k.ozet, hostInstitutions: k.kurumlar, accompanyingNote: k.not,
    participants: [...kim(k.kim, k.tur === 'Öğrenci Grup Hareketliliği' ? 'Öğrenci' : 'Öğretmen'), ...kim(k.refakat, 'Refakatçi Öğretmen'), ...kim(k.ogretmen, 'Öğretmen')],
    educationSystemOverview: k.sistem, culturalVisits: k.gezi, keyTakeaways: k.kalan, themes: k.konular, pdfPages: k.sayfa,
    comparison: { lessonDuration: sure, classSize: sinif, uniformPolicy: forma, homeworkApproach: odev, digitalAndAI: dijital, specialEducation: ozel, standoutPractice: akilda },
    dailyLog: k.gun.map(([dayLabel, title, summary, observations, ek]) => ({ dayLabel, title, summary, observations, quote: ek?.soz })),
  };
}

export const OKULLAR = KIRSEHIR_SCHOOLS;
export const okulu = Object.fromEntries(OKULLAR.map((o) => [o.id, o]));
/** İlçesi bilinmeyen okullar için ekranda görünen ad */
export const ilceAdi = (d: string) => (d === 'Bilinmiyor' ? 'İlçesi yazılmamış' : d);

export type Yil = ReturnType<typeof kurYil>;
function kurYil(yil: number, proje: string, sayfa: number, ham: Mobility[], ek: Record<string, Ek>, durak: typeof DURAKLAR, d: Pick<Donem, 'ogrenci' | 'ders'>, onsoz: string[], nehir?: typeof NEHIR) {
  const no = ham.map((m) => Math.floor(ayNo(m.datesDisplay))), ilk = Math.min(...no), ay = Math.max(...no) - ilk + 1;
  const H = ham.map((m) => kur(m, ek[m.slug]!, [ilk, ay])), kisiler = H.flatMap((m) => m.participants);
  for (const p of kisiler) if (!okulu[p.schoolId]) throw new Error(`Okul yok: ${yil} ${p.schoolId}`);
  const okullar = OKULLAR.filter((o) => kisiler.some((p) => p.schoolId === o.id)), ilceler = [...new Set(okullar.map((o) => o.district))];
  const SAYI = {
    hareketlilik: H.length, ulke: new Set(H.map((m) => m.country)).size, katilimci: kisiler.length,
    ogrenci: kisiler.filter((p) => p.role === 'Öğrenci').length, ogretmen: kisiler.filter((p) => p.role !== 'Öğrenci').length,
    okul: okullar.length, ilce: ilceler.filter((x) => x !== 'Bilinmiyor').length, foto: H.reduce((t, m) => t + m.foto.length, 0),
  };
  return {
    yil, kok: yil === SON ? '' : `/${yil}`, ad: `${site.ad} ${yil}`, proje, sayfa, H, okullar, ilceler, SAYI, durak, ...d,
    AYLAR: Array.from({ length: ay }, (_, i) => AY[(ilk + i) % 12]!),
    // Elle seçilmemiş yıllarda nehir: her hareketlilikten, kapakta ve yolculukta kullanılmayan üç kare.
    nehir: nehir ?? [0, 1, 2].map((s) => H.flatMap((m) => {
      const f = m.foto.filter((f) => f !== m.kapak && f.ad !== durak[m.slug]!.foto && Math.max(f.w, f.h) >= 400), n = f[Math.floor(((s + 0.5) * f.length) / 3)];
      return n && (f.length > 2 || s < f.length) ? [[m.slug, n.ad, `${m.kisa}, sayfa ${n.s}`] as (typeof NEHIR)[number][number]] : [];
    })),
    onsoz: { author: YEAR_2025.foreword!.author, role: YEAR_2025.foreword!.role, paragraphs: onsoz },
    aciklama: `Kırşehir’in ${yil} Erasmus+ okul akreditasyonu: ${H.length} hareketlilik, ${SAYI.ulke} ülke, ${SAYI.katilimci} katılımcı. Rapordaki bütün gözlemler, fotoğraflar ve okullar.`,
  };
}
const SON = 2025;
/** Yeniden eskiye. Her yılın kendi ana sayfası, okulları ve karşılaştırması var. */
export const DONEMLER: Yil[] = [
  kurYil(SON, YEAR_2025.projectCode!, 199, MOBILITIES_2025, EK, DURAKLAR, {
    ogrenci: 'Öğrencilerin onu Mucur Fatih Ortaokulu’ndan Budapeşte’ye, yedisi Fen Lisesi’nden Kavala ve Selanik’e gitti.',
    ders: { yazi: 'Aynı soru, yedi okul. Montijo’da 9. sınıftan sonra, Lousada’da ise kademeye göre süre uzuyor.', liste: DERS },
  }, YEAR_2025.foreword!.paragraphs, NEHIR),
  ...[Y2024, Y2023, Y2022, Y2021].map((d) => kurYil(
    d.yil, d.proje, d.sayfa, d.kayitlar.map((k) => ac(k, d.yil)), Object.fromEntries(d.kayitlar.map((k) => [k.slug, k])),
    Object.fromEntries(d.kayitlar.map((k) => [k.slug, { fikir: k.fikir, foto: k.kare, alt: k.kareAlt }])), d,
    RAPOR[d.yil]![2]!.p.map((p) => p.replace(/^“|”$/g, '')),
  )),
];
/** Yıl sayfalarının ortak yolları: 2025 kökte, ötekiler /2024/ altında */
export const yilYollari = () => DONEMLER.map((d) => ({ params: { yil: d.kok.slice(1) || undefined }, props: { d } }));
/** Bir yılın sayfasından öteki yılın aynı sayfasına */
export const yilYolu = (d: Yil, burasi: string) => `${d.kok}/${burasi.match(/(okullar|karsilastirma)\/$/)?.[0] ?? ''}`;

const YAZI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
/** 12 → "on iki" (0-19) */
export const yazi = (n: number) => (n < 10 ? YAZI[n]! : n === 10 ? 'on' : `on ${YAZI[n - 10]}`);
export const bas = (s: string) => s[0]!.toLocaleUpperCase('tr') + s.slice(1);
/** k: 560 px küçük kare, o: 960 px orta boy (yalnızca kapaklar) */
export const src = (slug: string, f: Foto, k: boolean | 'o' = false) => `/foto/${slug}/${f.ad}${k === 'o' ? '-o' : k ? '-k' : ''}.webp`;
export const tr = (n: number) => n.toLocaleString('tr-TR');
/** "Kırşehir'e 3.576 km, batı" */
export const ara = (m: Hareketlilik) => `${tr(m.km)} km ${m.yonAdi}`;
