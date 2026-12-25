import { Globe2 } from 'lucide-react'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#04070F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 text-white">
              <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
                <Globe2 className="w-4 h-4" />
              </span>
              <span className="font-display font-bold text-sm tracking-[-0.015em]">
                Kırşehir İl Millî Eğitim Müdürlüğü
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Erasmus+ Okul Eğitimi Akreditasyonu (2021–2025) etkileşimli 3B Dünya küresi,
              okul arşivi ve tam metin faaliyet raporları portalı. Dünya yüzey dokuları: NASA Blue
              Marble &amp; Black Marble.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 text-[11px] text-slate-400 max-w-md md:text-right">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] font-mono text-[11px] text-sky-300">
              2025-1-TR01-KA121-SCH-000332797
            </span>
            <p className="leading-relaxed">
              &ldquo;Erasmus+ Programı kapsamında Avrupa Komisyonu tarafından desteklenmiştir.
              Ancak, burada ifade edilen görüşlerden Avrupa Komisyonu ve Türkiye Ulusal Ajansı
              sorumlu tutulamaz.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
