// Hem <img> yedeği hem de tuvalin Path2D kaynağı.
import type { APIRoute } from 'astro';
import { cizim, ulkeler } from '../../data/harita';
import { yilYollari, type Yil } from '../../data/veri';

export const getStaticPaths = yilYollari;
export const GET: APIRoute<{ d: Yil }> = ({ props: { d: yil } }) => {
  const gidilen = new Set([...yil.H.map((m) => m.countryCode), '792']);
  const d = (secili: boolean) => ulkeler.filter((f) => gidilen.has(String(f.id)) === secili).map((f) => cizim.get(f)).join('');
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6400 -4800 10000 10400"><path fill="#0932bd" stroke="#3f66ea" stroke-width="5" d="${d(false)}"/><path fill="#2f5cf0" stroke="#8aa5ff" stroke-width="6" d="${d(true)}"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
};
