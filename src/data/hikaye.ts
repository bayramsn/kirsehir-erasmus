// Ana sayfadaki yolculuğun metinleri. Her fikir raporun belirtilen sayfasından alındı, fotoğraf aynı hareketliliğin bölümünden.
export const DURAKLAR: Record<string, { fikir: string; foto: string; alt: string }> = {
  'portekiz-lousada': { fikir: 'Lavabo, masa, sandalye: anasınıfındaki her şey çocuğun boyuna göre yapılmış.', foto: 's026-1', alt: 'Lousada’da alçak masalarda oturan küçük çocuklar' },
  'polonya-varsova': { fikir: 'Okullar birer mozaik. Farklılıkların nasıl yönetileceği burada çalıştaylarla işlendi.', foto: 's040-1', alt: 'İki öğretmen yerde ortak bir yapı kuruyor' },
  'ispanya-sevilla': { fikir: 'Her iki öğrenciye bir Chromebook: cihazı paylaşan, işi de birlikte yapıyor.', foto: 's046-1', alt: 'Sevilla’daki sınıfta gruplar hâlinde çalışan öğrenciler' },
  'portekiz-montijo': { fikir: 'Köşeler sistemi: anasınıfında trafik, tamir ve oyun için ayrı köşeler var.', foto: 's069-3', alt: 'Montijo’daki okulda köşelere ayrılmış sınıf' },
  'danimarka-fredensborg': { fikir: 'Mutfak da bir derslik. Öğrenciler yemeği ders saatinde pişiriyor.', foto: 's088-2', alt: 'Fredensborg Skole’nin mutfak dersliğinde öğrenciler' },
  'polonya-zamosc': { fikir: 'İnşaat bölümünün iç mimarlık atölyesinde not, yapılan işe bakılarak veriliyor.', foto: 's114-2', alt: 'Zamość’taki okulun bahçesinde ölçüm aletiyle çalışan kişi' },
  'macaristan-ogrenci': { fikir: 'Mucurlu on öğrenci, bir haftalığına Budapeşte’de bir okulun parçası oldu.', foto: 's124-1', alt: 'Budapeşte’deki okulun spor salonunda öğrenciler' },
  'macaristan-ogretmen': { fikir: 'Başka ülkelerden gelen çocuklar için ayrı bir uluslararası sınıf açılmış.', foto: 's132-1', alt: 'Budapeşte’de kalabalık bir ilkokul sınıfı' },
  'hollanda-leerschool': { fikir: 'Çarpım 12’lere kadar öğretiliyor. Çünkü 12; ikiye, üçe, dörde ve altıya bölünüyor.', foto: 's146-1', alt: 'Matematik dersinde kullanılan, üzerinde sayılar olan büyük zar' },
  'hollanda-steam-kurs': { fikir: '“Benim ideal şehrim” atölyesinde her grup kendi kentini tahta bloklarla kurdu.', foto: 's164-1', alt: 'Tahta bloklarla kurulmuş şehir modeli' },
  'yunanistan-ogrenci': { fikir: 'Fen Lisesi öğrencileri 19 Mayıs’ta Atatürk’ün doğduğu evi gezdi.', foto: 's178-2', alt: 'Selanik’teki Atatürk Evi' },
  'yunanistan-ogretmen': { fikir: 'Hafta, Kırşehirli bir öğretmenin piyano dinletisiyle açıldı.', foto: 's189-3', alt: 'Selanik’teki okulun sahnesinde öğrenci gösterisi' },
};
// Fotoğraf nehri: yolculukta kullanılmayan kareler.
export const NEHIR: [slug: string, ad: string, yazi: string][][] = [
  [['portekiz-lousada','s011-1','Lousada, anasınıfı'],['hollanda-leerschool','s137-1','Deventer Leerschool'],['yunanistan-ogretmen','s192-2','Beyaz Kule, Selanik'],['ispanya-sevilla','s047-2','Sevilla, okul duvarı'],['danimarka-fredensborg','s080-5','Fredensborg, okulun maketi'],['macaristan-ogrenci','s125-3','Budapeşte, parlamento'],['polonya-varsova','s043-2','Varşova, SAN'],['portekiz-montijo','s068-3','Sintra, Pena Sarayı']],
  [['portekiz-montijo','s071-1','Montijo, ağaç kitaplık'],['yunanistan-ogrenci','s181-2','Kavala, Mehmet Ali Paşa Evi'],['hollanda-steam-kurs','s167-1','Saxion Üniversitesi'],['polonya-zamosc','s111-3','Zamość, belediye binası'],['ispanya-sevilla','s047-3','Sevilla, merdivendeki sözler'],['danimarka-fredensborg','s103-2','Fredensborg, okul meyvesi'],['portekiz-lousada','s020-3','Románico merkezi'],['macaristan-ogretmen','s135-2','Kahramanlar Meydanı']],
  [['yunanistan-ogretmen','s197-1','Selanik, kilise içi'],['danimarka-fredensborg','s097-1','Fredensborg, müzik sınıfı'],['macaristan-ogrenci','s125-1','Budapeşte, kale kapısı'],['hollanda-leerschool','s147-1','Deventer, harf ipi'],['portekiz-lousada','s022-5','Lousada, öğrenci işi'],['hollanda-steam-kurs','s169-3','Saxion, sanal gerçeklik'],['yunanistan-ogrenci','s179-3','Beyaz Kule'],['portekiz-montijo','s073-3','Lizbon, Jerónimos']],
];
// Raporda dakika olarak yazan ders süreleri: [en kısa, en uzun]
export const DERS: [string, string, number, number][] = [
  ['Deventer', 'hollanda-leerschool', 40, 40], ['Zamość', 'polonya-zamosc', 45, 45], ['Budapeşte', 'macaristan-ogrenci', 45, 45],
  ['Kavala', 'yunanistan-ogrenci', 45, 45], ['Selanik', 'yunanistan-ogretmen', 45, 45], ['Montijo', 'portekiz-montijo', 45, 60], ['Lousada', 'portekiz-lousada', 45, 60],
];
export const GIRIS = 2.6, DURAK = 0.95, CIKIS = 1.5; // yolculuk uzunlukları, ekran yüksekliği cinsinden
