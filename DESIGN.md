# Kırşehir Erasmus+

## Brief
Konu: Kırşehir İl Millî Eğitim Müdürlüğü'nün 2021-2025 Erasmus+ okul akreditasyonu raporları (beş rapor, 628 sayfa).
Yıllar: 2025 kökte (`/`), ötekiler `/2024/` ... `/2021/` altında aynı şablonla. Yıl verisi `src/data/<yıl>.ts` + `rapor-<yıl>.json`; `veri.ts` hepsini tek biçime çevirir. Yeni yıl: iki dosya, `DONEMLER`'e bir satır, `scripts/fotograflar.py <yıl> "<pdf>"`. Halka hep 12 yıldızdır; eksik hareketlilik kadar yıldız harita açılırken söner.
Okur: öğretmenler, okul müdürleri, veliler, Ulusal Ajans, ev sahibi okullar.
İşi: 12 hareketliliği bulunur, okunur ve karşılaştırılır kılmak. Dil: Türkçe.
Varsayımlar: üretim adresi belli değil (`astro.config.mjs`).

## Concept Card
Fikir: 12 hareketlilik, Avrupa bayrağındaki 12 yıldız. Halka Kırşehir merkezli bir gök haritasına açılır.
Metafor: gözlem. Hareketliliklerin çoğu "işbaşı gözlem".
İmza: halkadaki her yıldız kaydırdıkça gerçek uzaklığına ve yönüne uçar (src/motion/gok.ts).
Duygu: açık, meraklı, özgüvenli.
Fiil: "yıldızdan açılmak" (beş köşeli AB yıldızı; kullanıcı kararı, 2026-12-24).
Kare: kobalt zeminde sarı halka ve ERASMUS+ OKUL EĞİTİMİ AKREDİTASYONU başlığı.

## Sistem
Renk: kireçtaşı #E9EEF0, mürekkep #07243A, kobalt #0B3BD9, yıldız #FFD21F, turkuaz #00716F. Degrade yok, gölge yok, köşe yarıçapı 0.
Yazı: tek aile, Archivo (genişlik + ağırlık ekseni). Ülke adları genişlik ekseniyle aynı ölçüyü doldurur.
Kurum logoları rapordaki özgün dosyalardır (`public/logo`): rengi, oranı değişmez, beyaz zeminde durur, kendi sitesine gider. Sorumluluk notu girişte, kurumlar sahnesinde ve altbilgide yazar.
Hareket: açılış expo.out; yıldız açılışı power3.inOut 1.5 sn; üzerine gelince yıldız 72 derece döner ve büyür.
Boşta hareket: halka yavaşça döner, haritada yıldızlar göz kırpar. Azaltılmış harekette ikisi de durur, harita açık gelir.

## Bölüm aileleri
Ana sayfa: poster (halka), yolculuk (harita + 12 durak), veri (88 yıldız), kurumlar ("Bu yolu kim açtı?": yıldız büyür, içinden logo açılır, yerine oturur), dizin (12 satır), fotoğraf nehri, çubuk veri (ders süresi), mektup (önsöz), final (altbilgi).
Hareketlilik: poster, künye, günlük, soru-cevap, sayfa sayfa rapor (fotoğraf anlatıldığı sayfanın yanında), sonraki.

## Fotoğraf kuralı
PDF'te şablondan kalma, sayfada görünmeyen kareler var. `scripts/fotograflar.py` yalnızca sayfada gerçekten görünen kareleri alır.
