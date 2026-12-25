import type { APIRoute } from 'astro';
import { DONEMLER } from '../data/veri';
/** Arama verisi: [sayfa, slug, yer, başlık, metin, yıl] */
export const GET: APIRoute = () => new Response(JSON.stringify(DONEMLER.flatMap((d) => d.H).flatMap((m) => m.sayfalar.filter((s) => s.p.length).map((s) => [s.no, m.slug, m.kisa, s.b, s.p.join(' '), m.year]))), { headers: { 'Content-Type': 'application/json' } });
