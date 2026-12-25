// Kırşehir merkezli ülke çizimleri: 1 birim = 1 km. harita.svg ile ana sayfadaki ülke seçici bunu paylaşır.
import { geoDistance, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import dunya from 'world-atlas/countries-50m.json';
import { gok, KIRSEHIR } from './veri';

type Nokta = [number, number];
type Topo = { arcs: Nokta[][]; transform?: { scale: Nokta; translate: Nokta }; objects: { countries: never } };
const { transform, ...topo } = dunya as unknown as Topo;
const uzak = (a: Nokta, b: Nokta) => geoDistance(a, b) * 6371;
// Sınırlar ülke ülke değil yay yay sadeleşir: komşu iki ülke aynı yayı paylaştığı için aralarında boşluk ya da taşma kalmaz.
const yaylar = topo.arcs.map((yay) => {
  let x = 0, y = 0;
  const n = yay.map(([dx, dy]): Nokta => [(x += dx) * transform!.scale[0] + transform!.translate[0], (y += dy) * transform!.scale[1] + transform!.translate[1]]);
  // Kısa yay (küçük ada) en az 16 noktasını korur: çökerse halka ters döner ve denizi boyar.
  const boy = n.reduce((t, p, i) => t + (i ? uzak(p, n[i - 1]!) : 0), 0);
  const en = Math.min(uzak(n[0]!, KIRSEHIR) < 4200 ? 5 : 25, boy / 16), k = [n[0]!]; // km
  for (const p of n.slice(1, -1)) if (uzak(p, k.at(-1)!) >= en) k.push(p);
  return [...k, n.at(-1)!];
});
export const ulkeler = (feature({ ...topo, arcs: yaylar } as never, topo.objects.countries) as never as GeoJSON.FeatureCollection).features;
const yol = geoPath(gok.precision(20).clipExtent([[-6400, -4800], [3600, 5600]])).digits(0);
// Tuvalde görünmeyecek kadar küçük adaları (14 km'den dar) at.
const buyuk = (d: string) => {
  const n = [...d.matchAll(/(-?\d+),(-?\d+)/g)], g = (i: 1 | 2) => Math.max(...n.map((p) => +p[i]!)) - Math.min(...n.map((p) => +p[i]!));
  return n.length > 3 && Math.max(g(1), g(2)) > 14;
};
export const cizim = new Map(ulkeler.map((f) => [f, (yol(f) ?? '').split(/(?=M)/).filter(buyuk).join('')]));
