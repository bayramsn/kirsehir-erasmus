import { BookOpen, Eye, Users } from 'lucide-react'
import type { ActivityType } from '../types/erasmus'

interface ActivityBadgeProps {
  type: ActivityType
  size?: 'sm' | 'md'
  solid?: boolean
}

const STYLE_MAP: Record<ActivityType, { soft: string; solid: string; label: string }> = {
  'İşbaşı Gözlem': {
    soft: 'bg-blue-500/15 text-blue-300 border-blue-400/25',
    solid: 'bg-[#050811]/88 text-sky-300 border-sky-400/40 backdrop-blur-md shadow-lg',
    label: 'İşbaşı Gözlem',
  },
  Kurs: {
    soft: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
    solid: 'bg-[#050811]/88 text-emerald-300 border-emerald-400/40 backdrop-blur-md shadow-lg',
    label: 'Kurs Faaliyeti',
  },
  'Öğrenci Grup Hareketliliği': {
    soft: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    solid: 'bg-[#050811]/88 text-amber-300 border-amber-400/40 backdrop-blur-md shadow-lg',
    label: 'Öğrenci Hareketliliği',
  },
}

export function ActivityBadge({ type, size = 'sm', solid = false }: ActivityBadgeProps) {
  const s = STYLE_MAP[type]
  const Icon = type === 'İşbaşı Gözlem' ? Eye : type === 'Kurs' ? BookOpen : Users

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${solid ? s.solid : s.soft}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{s.label}</span>
    </span>
  )
}

export function getActivityColor(type: ActivityType): string {
  if (type === 'Kurs') return '#10B981'
  if (type === 'Öğrenci Grup Hareketliliği') return '#F59E0B'
  return '#3B82F6'
}
