import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GalleryImage } from '../types/erasmus'

interface LightboxModalProps {
  images: GalleryImage[]
  index: number | null
  title: string
  onClose: () => void
  onChangeIndex: (nextIndex: number) => void
}

export function LightboxModal({
  images,
  index,
  title,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const isOpen = index !== null && images.length > 0

  useEffect(() => {
    if (!isOpen || index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % images.length)
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + images.length) % images.length)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, index, images.length, onClose, onChangeIndex])

  return (
    <AnimatePresence>
      {isOpen && index !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          {/* Top Bar */}
          <div
            className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 sm:px-6 py-4 text-white/90"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{title}</div>
              <div className="text-xs text-white/60 tabular-nums">
                {index + 1} / {images.length} · Rapor Sayfa {images[index].page}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Image */}
          <motion.img
            key={images[index].src}
            src={images[index].src}
            alt={images[index].caption ?? `${title} — Fotoğraf ${index + 1}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="max-h-[78vh] max-w-[92vw] object-contain rounded-xl shadow-2xl select-none"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Nav Controls */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onChangeIndex((index - 1 + images.length) % images.length)
                }}
                aria-label="Önceki fotoğraf"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onChangeIndex((index + 1) % images.length)
                }}
                aria-label="Sonraki fotoğraf"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Thumbnails */}
          {images.length > 1 && (
            <div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 max-w-[90vw] overflow-x-auto px-2 py-1"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => onChangeIndex(i)}
                  className={`w-12 h-9 rounded-md overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    i === index ? 'border-white scale-105 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
                >
                  <img src={img.src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
