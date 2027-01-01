import {
  GripVertical,
  ArrowDownUp,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  X,
  Plus,
  Play,
  BookOpen,
  Users,
  Trophy,
  Crown,
  Smartphone,
  Check,
  ChevronRight,
  RotateCcw,
  History,
  House,
  Eraser,
  ArrowRight,
  UserPlus,
  Layers,
  CheckCheck,
  type IconNode,
} from 'lucide'

const icons = {
  GripVertical,
  ArrowDownUp,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  X,
  Plus,
  Play,
  BookOpen,
  Users,
  Trophy,
  Crown,
  Smartphone,
  Check,
  ChevronRight,
  RotateCcw,
  History,
  House,
  Eraser,
  ArrowRight,
  UserPlus,
  Layers,
  CheckCheck,
}
export function icon(name: keyof typeof icons, size = 21) {
  const shape: IconNode = icons[name]
  const svg = shape
    .map(
      ([tag, props]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')
  return `<svg width="${size}" height="${size}" class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`
}
export const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
