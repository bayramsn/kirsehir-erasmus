// Kırşehir merkezli harita: 1 birim = 1 km. Hem <img> yedeği hem de tuvalin Path2D kaynağı.
import type { APIRoute } from 'astro';
import { geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import dunya from 'world-atlas/countries-50m.json';
import { gok, yilYollari, type Yil } from '../../data/veri';

export const getStaticPaths = yilYollari;
export const GET: APIRoute<{ d: Yil }> = ({ props: { d: yil } }) => {
  const ulkeler = (feature(dunya as never, (dunya as never as { objects: { countries: never } }).objects.countries) as never as GeoJSON.FeatureCollection).features;
  const gidilen = new Set([...yil.H.map((m) => m.countryCode), '792']);
  const yol = geoPath(gok.precision(20).clipExtent([[-6400, -4800], [3600, 5600]])).digits(0);
  // Birbirine yakın noktaları (gidilen ülkede 4, ötekilerde 12 km) ve küçük adaları (gidilen ülkede 14, ötekilerde 30 km) at: çizim yükü iner.
  const seyrelt = (en: number, ada: number) => (d: string) => {
    const n = [...d.matchAll(/(-?\d+),(-?\d+)/g)].map((m) => [+m[1]!, +m[2]!] as const), k = [n[0]!];
    for (const p of n) if (Math.hypot(p[0] - k.at(-1)![0], p[1] - k.at(-1)![1]) >= en) k.push(p);
    const g = (i: 0 | 1) => Math.max(...n.map((p) => p[i])) - Math.min(...n.map((p) => p[i]));
    return k.length > 3 && Math.max(g(0), g(1)) > ada ? 'M' + k.map((p) => p.join(' ')).join('L') + 'Z' : '';
  };
  const ciz = (en: number, ada: number) => (f: GeoJSON.Feature) => (yol(f) ?? '').split(/(?=M)/).filter((d) => d.length > 34).map(seyrelt(en, ada)).join('');
  const kara = ulkeler.filter((f) => !gidilen.has(String(f.id))).map(ciz(12, 30)).join('');
  const secili = ulkeler.filter((f) => gidilen.has(String(f.id))).map(ciz(4, yil.kok ? 14 : 30)).join('');
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6400 -4800 10000 10400"><path fill="#0932bd" stroke="#3f66ea" stroke-width="5" d="${kara}"/><path fill="#2f5cf0" stroke="#8aa5ff" stroke-width="6" d="${secili}"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
};
