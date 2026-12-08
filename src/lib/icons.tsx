import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  CalendarPlus,
  ClipboardCheck,
  Coins,
  FileSignature,
  FileText,
  FolderOpen,
  Globe,
  Handshake,
  HeartHandshake,
  House,
  IdCard,
  KeyRound,
  Laptop,
  Mail,
  MessagesSquare,
  PenLine,
  SearchCheck,
  ShieldCheck,
  Stamp,
  UserRoundCheck,
  UsersRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Predefined, safe icon library selectable from the admin portal. */
export const ICONS = {
  "badge-check": BadgeCheck,
  building: Building2,
  "calendar-check": CalendarCheck,
  "calendar-plus": CalendarPlus,
  "clipboard-check": ClipboardCheck,
  coins: Coins,
  "file-signature": FileSignature,
  "file-text": FileText,
  "folder-open": FolderOpen,
  globe: Globe,
  handshake: Handshake,
  "heart-handshake": HeartHandshake,
  house: House,
  "id-card": IdCard,
  key: KeyRound,
  laptop: Laptop,
  mail: Mail,
  messages: MessagesSquare,
  "pen-line": PenLine,
  "search-check": SearchCheck,
  "shield-check": ShieldCheck,
  stamp: Stamp,
  "user-check": UserRoundCheck,
  users: UsersRound,
  wrench: Wrench,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function Icon({
  name,
  className,
  strokeWidth = 1.5,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = ICONS[name as IconName] ?? FileText;
  return <Cmp aria-hidden="true" className={className} strokeWidth={strokeWidth} />;
}
