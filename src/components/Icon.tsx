import {
  ArrowRight,
  Bell,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Droplets,
  FileText,
  HelpCircle,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  MessageSquare,
  Paintbrush,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  User,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'

const iconMap = {
  grid: LayoutGrid,
  plus: Plus,
  arrow: ArrowRight,
  chevron: ChevronRight,
  down: ChevronDown,
  search: Search,
  bell: Bell,
  bag: Briefcase,
  file: FileText,
  chat: MessageSquare,
  wallet: Wallet,
  check: Check,
  circleCheck: CheckCircle2,
  star: Star,
  user: User,
  help: HelpCircle,
  sparkles: Sparkles,
  pin: MapPin,
  clock: Clock,
  trend: TrendingUp,
  drop: Droplets,
  tool: Wrench,
  paint: Paintbrush,
  shield: ShieldCheck,
  menu: Menu,
  close: X,
  calendar: Calendar,
  home: Home,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof iconMap

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName
  size?: number
  className?: string
}) {
  const Component = iconMap[name]
  return <Component size={size} strokeWidth={1.8} aria-hidden="true" className={className} />
}
