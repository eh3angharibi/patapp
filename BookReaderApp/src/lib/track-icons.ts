import {
  Compass,
  Gauge,
  HandHeart,
  Handshake,
  Landmark,
  Megaphone,
  MessagesSquare,
  Sparkles,
  Timer,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Icons a track can use. The key is stored in `tracks.icon`. */
export const TRACK_ICONS = {
  landmark: Landmark,
  users: Users,
  compass: Compass,
  megaphone: Megaphone,
  "user-check": UserCheck,
  timer: Timer,
  gauge: Gauge,
  sparkles: Sparkles,
  "hand-heart": HandHeart,
  messages: MessagesSquare,
  handshake: Handshake,
} satisfies Record<string, LucideIcon>;

export type TrackIcon = keyof typeof TRACK_ICONS;

export const trackIcon = (key: string): LucideIcon => TRACK_ICONS[key as TrackIcon] ?? Compass;
