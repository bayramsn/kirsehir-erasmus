"""Rapordaki fotoğrafları hareketliliklere dağıtır: python scripts/fotograflar.py 2025 "rapor.pdf"
Yalnızca kapakların 960 px kopyası için: python scripts/fotograflar.py kapak
PDF'te şablondan kalma, başka ülkelere ait GÖRÜNMEYEN görseller var. Bu yüzden her görsel,
sayfanın gerçek görüntüsüyle karşılaştırılır; sayfada görünmeyen hiçbir kare siteye girmez."""
import io, json, os, re, sys
from multiprocessing import Pool
import pymupdf as fitz, numpy as np
from PIL import Image

YIL, PDF = (sys.argv[1:] + [None, None])[:2]
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BOLUMLER = {'2025': [('portekiz-lousada',4,33),('polonya-varsova',34,43),('ispanya-sevilla',44,59),('portekiz-montijo',60,73),
 ('danimarka-fredensborg',74,103),('polonya-zamosc',104,116),('macaristan-ogrenci',117,127),('macaristan-ogretmen',128,136),
 ('hollanda-leerschool',137,158),('hollanda-steam-kurs',159,171),('yunanistan-ogrenci',172,184),('yunanistan-ogretmen',185,198)],
 '2021': [('2021-floransa',4,13),('2021-malta-kapsayici',14,29),('2021-kavala-ogrenci',30,39),('2021-malta-zorbalik',40,47),
  ('2021-budapeste-ogrenci',48,60),('2021-prag',61,70),('2021-kavala-ogretmen',71,78),('2021-bukres',79,91),('2021-budapeste-kurs',92,99)],
 '2022': [('2022-kavala',4,13),('2022-budapeste-ogrenci',14,26),('2022-bukres',27,39),('2022-lousada',40,50),('2022-prag-gozlem',51,59),
  ('2022-gelsenkirchen',60,69),('2022-budapeste-ogretmen',70,79),('2022-prag-kurs',80,85),('2022-uskup',86,99)],
 '2023': [('2023-uskup',4,15),('2023-gatteo',16,27),('2023-bukres',28,42),('2023-lousada',43,55),('2023-sevilla',56,67),
  ('2023-budapeste',68,78),('2023-venedik',79,88)],
 '2024': [('2024-budapeste',4,13),('2024-gelsenkirchen',14,24),('2024-siauliai',25,40),('2024-kavala',41,57),('2024-fredensborg',58,92),
  ('2024-snagov',93,106),('2024-deventer',107,129),('2024-malta',130,143)]}
BOLUM = BOLUMLER.get(YIL, [])
KAPAK_STOK = YIL in ('2021', '2022')  # bu yılların bölüm kapakları hazır şehir görseli, çoğu başka ülkenin
DPI = 100
EN_AZ = 420 if YIL == '2025' else 140  # eski raporlarda gerçek fotoğraflar da küçültülmüş
# Gözle ayıklananlar: stok/çizim/dekor ve komşu ülkeden sızan şablon kalıntıları
HARIC = {
    # logo, renk geçişi, tekrar ve Malta bölümüne sızan Deventer kareleri
    '2022-lousada/s046-1',
    '2022-gelsenkirchen/s061-1',
    '2022-uskup/s087-1',
    '2023-uskup/s004-2', '2023-uskup/s004-3',
    '2023-bukres/s038-2',
    '2023-venedik/s079-3',
    '2024-malta/s130-2', '2024-malta/s141-2', '2024-malta/s142-1', '2024-malta/s142-2', '2024-malta/s142-3', '2024-malta/s143-7',

    # 2023-2024: hazır görseller ve başka bölümden kalmış kareler
    '2023-uskup/s006-1', '2023-uskup/s011-1',
    '2023-gatteo/s018-1', '2023-gatteo/s023-1',
    '2023-bukres/s030-1', '2023-bukres/s035-1',
    '2023-lousada/s045-1', '2023-lousada/s050-1', '2023-lousada/s047-1',
    '2023-sevilla/s058-1', '2023-sevilla/s062-1',
    '2023-budapeste/s070-1', '2023-budapeste/s074-1',
    '2023-venedik/s081-1', '2023-venedik/s086-1', '2023-venedik/s088-2',
    '2024-budapeste/s008-1',
    '2024-deventer/s122-2', '2024-deventer/s125-1', '2024-deventer/s126-1', '2024-deventer/s127-1', '2024-deventer/s127-2',
    '2024-malta/s139-1', '2024-malta/s130-1', '2024-malta/s132-1', '2024-malta/s137-1', '2024-malta/s141-1',
    'portekiz-lousada/s022-1','portekiz-lousada/s032-1','ispanya-sevilla/s059-1','ispanya-sevilla/s059-2',
 'portekiz-montijo/s069-1','danimarka-fredensborg/s078-1','polonya-zamosc/s113-1','hollanda-leerschool/s151-3','hollanda-steam-kurs/s159-2'}
KIRP = {'2022-lousada/s047-1': (0.15, 0.15, 0.85, 0.85), '2022-lousada/s047-2': (0.15, 0.15, 0.85, 0.85), '2024-siauliai/s037-2': (0, 0.22, 1, 0.79),
  'portekiz-lousada/s008-1': (.13, .18, .79, .78)}  # rapordaki bant çerçevesini at

def ac(doc, xref):
    return Image.open(io.BytesIO(doc.extract_image(xref)['image'])).convert('RGB')

def sayfa(p):
    doc = fitz.open(PDF); pg = doc[p-1]; z = DPI/72
    pm = pg.get_pixmap(dpi=DPI)
    R = np.frombuffer(pm.samples, np.uint8).reshape(pm.h, pm.w, pm.n)[:, :, :3].astype(np.float32)
    out = []
    for inf in pg.get_image_info(xrefs=True):
        if not inf['xref'] or min(inf['width'], inf['height']) < EN_AZ: continue
        a, b, c, d, e, f = inf['transform']
        im = ac(doc, inf['xref'])
        if im.convert('L').resize((64, 64)).entropy() < 5.3: continue
        W, H = int(np.hypot(a, b)*z), int(np.hypot(c, d)*z)
        if min(W, H) < 40: continue
        sm = np.asarray(im.resize((W, H)), np.float32)
        ok = n = 0; G = 10; h = max(10, min(W, H)//G)//2
        for gy in range(G):
            for gx in range(G):
                u, v = (gx+.5)/G, (gy+.5)/G
                x, y = (a*u+c*v+e)*z, (b*u+d*v+f)*z   # görsel noktasının sayfadaki konumu
                ix, iy = int(u*W), int(v*H)
                P = sm[max(iy-h, 0):iy+h, max(ix-h, 0):ix+h]
                if P.shape[:2] != (2*h, 2*h) or P.std() < 6: continue
                best = -1
                for dy in (-2, 0, 2):
                    for dx in (-2, 0, 2):
                        X, Y = int(x)+dx, int(y)+dy
                        if X < h or Y < h: continue
                        Q = R[Y-h:Y+h, X-h:X+h]
                        if Q.shape != P.shape: continue
                        p0, q0 = P-P.mean(), Q-Q.mean()
                        den = np.sqrt((p0**2).sum()*(q0**2).sum())
                        if den: best = max(best, float((p0*q0).sum()/den))
                n += 1; ok += best > .8
        out.append((p, inf['xref'], im.width, im.height, ok, n, round(np.degrees(np.arctan2(b, a))/90) % 4))
    return out

def dhash(im):
    g = np.asarray(im.convert('L').resize((9, 8)), int)
    return ''.join('1' if x else '0' for x in (g[:, 1:] > g[:, :-1]).ravel())

def yaz(j):
    xref, slug, ad, aci = j
    im = ac(fitz.open(PDF), xref)
    if aci: im = im.rotate(-90*aci, expand=True)
    if f'{slug}/{ad}' in KIRP: im = im.crop([int(k*b) for k, b in zip(KIRP[f'{slug}/{ad}'], im.size*2)])
    im.thumbnail((1600, 1600), Image.LANCZOS)
    kls = os.path.join(KOK, 'public/foto', slug); os.makedirs(kls, exist_ok=True)
    im.save(f'{kls}/{ad}.webp', quality=76, method=5)
    k = im.copy(); k.thumbnail((560, 560), Image.LANCZOS); k.save(f'{kls}/{ad}-k.webp', quality=72, method=5)
    return dict(ad=ad, w=im.width, h=im.height)

def kapaklar():  # ana sayfalardaki yolculuk için kapakların 960 px kopyası
    d = os.path.join(KOK, 'src/data')
    cift = re.findall(r"'([\w-]+)': \{ kapak: '([\w-]+)'", open(f'{d}/veri.ts').read())
    for y in range(2021, 2025): cift += re.findall(r"slug: '([\w-]+)', kapak: '([\w-]+)'", open(f'{d}/{y}.ts').read())
    for a, b in cift:
        im = Image.open(os.path.join(KOK, 'public/foto', a, b+'.webp')); im.thumbnail((960, 960))
        im.save(os.path.join(KOK, 'public/foto', a, b+'-o.webp'), quality=76)
    print('kapak', len(cift))

if __name__ == '__main__':
    if YIL == 'kapak': kapaklar(); sys.exit()
    with Pool(7) as pool:
        hepsi = [x for s in pool.imap(sayfa, range(BOLUM[0][1], BOLUM[-1][2]+1)) for x in s]
        gor = [x for x in hepsi if x[4] >= 3]; giz = [x for x in hepsi if x[4] < 3]
        print('görünen', len(gor), 'gizli', len(giz))
        doc = fitz.open(PDF); sonuc = {}; isler = []
        for slug, a, b in BOLUM:
            grup = []
            # önce metin sayfaları: fotoğraf anlatıldığı sayfaya bağlansın; kapak ve kolaj sona
            for x in sorted((x for x in gor if a <= x[0] <= b and not (KAPAK_STOK and x[0] in (a, b))), key=lambda x: (min(x[2:4]) < 420, x[0] in (a, b), x[0])):  # küçükler sona: büyüklerin adı değişmesin
                h = dhash(ac(doc, x[1]))
                for g in grup:
                    if sum(p != q for p, q in zip(g['h'], h)) <= 7:
                        if x[2]*x[3] > g['px']: g.update(px=x[2]*x[3], xref=x[1], aci=x[6])
                        break
                else: grup.append(dict(h=h, px=x[2]*x[3], xref=x[1], s=x[0], aci=x[6]))
            say = {}
            for g in sorted(grup, key=lambda g: g['s']):
                say[g['s']] = say.get(g['s'], 0)+1
                isler.append((g['xref'], slug, f"s{g['s']:03d}-{say[g['s']]}", g['aci'], g['s']))
        isler = [i for i in isler if f'{i[1]}/{i[2]}' not in HARIC]
        for (x, slug, ad, _, s), r in zip(isler, pool.imap(yaz, [i[:4] for i in isler])):
            sonuc.setdefault(slug, []).append(dict(r, s=s))
        yol = os.path.join(KOK, 'src/data/fotograflar.json')
        json.dump({**json.load(open(yol)), **sonuc}, open(yol, 'w'), indent=0)
    print({k: len(v) for k, v in sonuc.items()}, sum(map(len, sonuc.values())))
    print('sınırda', [(x[0], x[1], x[4], x[5]) for x in hepsi if 1 <= x[4] <= 6])
