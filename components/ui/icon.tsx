import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Ban,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Car,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  IdCard,
  KeyRound,
  Landmark,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  PoundSterling,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  Tag,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon registry — maps the design's icon names (used across the data seed and
 * nav) to lucide-react components, so we never hand-roll SVGs. Add a row here
 * to support a new name.
 */
const REGISTRY = {
  grid: LayoutGrid,
  users: Users,
  building: Building2,
  pin: MapPin,
  ticket: Ticket,
  card: CreditCard,
  tag: Tag,
  star: Star,
  chart: BarChart3,
  shield: Shield,
  search: Search,
  bell: Bell,
  chevron: ChevronRight,
  check: Check,
  x: X,
  plus: Plus,
  dots: MoreHorizontal,
  filter: SlidersHorizontal,
  up: ArrowUp,
  down: ArrowDown,
  pound: PoundSterling,
  clock: Clock,
  bank: Landmark,
  alert: AlertTriangle,
  download: Download,
  logout: LogOut,
  eye: Eye,
  id: IdCard,
  car: Car,
  file: FileText,
  ban: Ban,
  mail: Mail,
  pencil: Pencil,
  rotate: RotateCcw,
  key: KeyRound,
  calendar: Calendar,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof REGISTRY;

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
  className,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Cmp = REGISTRY[name];
  return <Cmp size={size} strokeWidth={strokeWidth} className={className} />;
}
