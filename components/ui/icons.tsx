import type { ComponentType, SVGProps } from "react";
import {
  ArrowLeft, ArrowRight, Armchair, Award, BadgePercent, Calendar, CalendarDays, Camera, Car, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleCheck, ClipboardCheck, Clock, Cog, Command, Copy, Download, ExternalLink, Expand, Eye, FileText, Fuel, Gauge, GitCompareArrows, GripVertical,
  Heart, Images, Pause, Inbox, Info, Key, KeyRound, LayoutGrid, Leaf, Link2, List, LogOut, Mail, MapPin, Menu, Minus, Navigation, Palette, Pencil, Phone,
  Play, Plus, Repeat, RotateCw, Route, Rows3, Search, Settings, Share2, ShieldCheck, SlidersHorizontal, Sparkles, Star, Trash2, TriangleAlert,
  Undo2, Upload, Users, Wrench, X, Zap, Activity, ChartColumn,
} from "lucide-react";

/**
 * One icon family for the whole site: Lucide, 1.75 stroke, sizes 16 / 20 / 24.
 * Names are kept stable so every component imports from here, never from Lucide directly.
 */
type P = SVGProps<SVGSVGElement> & { size?: number };
type L = ComponentType<{ size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean; fill?: string }>;
const wrap = (I: L, extra = "") =>
  function Icon({ size = 20, className = "", fill }: P) {
    return <I size={size} strokeWidth={1.75} aria-hidden className={`shrink-0 ${extra} ${className}`.trim()} {...(fill ? { fill } : {})} />;
  };

export const IconSearch = wrap(Search);
export const IconPhone = wrap(Phone);
export const IconMail = wrap(Mail);
export const IconCompare = wrap(GitCompareArrows);
export const IconClose = wrap(X);
export const IconArrow = wrap(ArrowRight, "rtl:-scale-x-100");
export const IconArrowLeft = wrap(ArrowLeft, "rtl:-scale-x-100");
export const IconChevron = wrap(ChevronDown);
export const IconChevronLeft = wrap(ChevronLeft, "rtl:-scale-x-100");
export const IconChevronRight = wrap(ChevronRight, "rtl:-scale-x-100");
export const IconFilter = wrap(SlidersHorizontal);
export const IconGrid = wrap(LayoutGrid);
export const IconList = wrap(List);
export const IconSheet = wrap(Rows3);
export const IconMap = wrap(MapPin);
export const IconClock = wrap(Clock);
export const IconShare = wrap(Share2);
export const IconLink = wrap(Link2);
export const IconCheck = wrap(Check);
export const IconCheckCircle = wrap(CircleCheck);
export const IconExpand = wrap(Expand);
export const IconRotate = wrap(RotateCw);
export const IconPlay = wrap(Play);
export const IconPause = wrap(Pause);
export const IconCalendar = wrap(CalendarDays);
export const IconCalendarSimple = wrap(Calendar);
export const IconKey = wrap(KeyRound);
export const IconKeys = wrap(Key);
export const IconSwap = wrap(Repeat);
export const IconMenu = wrap(Menu);
export const IconCommand = wrap(Command);
export const IconShield = wrap(ShieldCheck);
export const IconClipboard = wrap(ClipboardCheck);
export const IconPlus = wrap(Plus);
export const IconMinus = wrap(Minus);
export const IconSpark = wrap(Sparkles);
export const IconCamera = wrap(Camera);
export const IconImages = wrap(Images);
export const IconGauge = wrap(Gauge);
export const IconFuel = wrap(Fuel);
export const IconGearbox = wrap(Cog);
export const IconUsers = wrap(Users);
export const IconPalette = wrap(Palette);
export const IconBolt = wrap(Zap);
export const IconWrench = wrap(Wrench);
export const IconDoc = wrap(FileText);
export const IconInfo = wrap(Info);
export const IconCar = wrap(Car);
export const IconPercent = wrap(BadgePercent);
export const IconStar = wrap(Star);
export const IconNavigate = wrap(Navigation);
export const IconRoute = wrap(Route);
export const IconLeaf = wrap(Leaf);
export const IconSeat = wrap(Armchair);
export const IconAward = wrap(Award);
export const IconWarning = wrap(TriangleAlert);
export const IconUpload = wrap(Upload);
export const IconGrip = wrap(GripVertical);
export const IconTrash = wrap(Trash2);
export const IconEye = wrap(Eye);
export const IconLogout = wrap(LogOut);
export const IconUndo = wrap(Undo2);
export const IconDownload = wrap(Download);
export const IconEdit = wrap(Pencil);
export const IconSettings = wrap(Settings);
export const IconInbox = wrap(Inbox);
export const IconActivity = wrap(Activity);
export const IconChart = wrap(ChartColumn);
export const IconCopy = wrap(Copy);
export const IconExternal = wrap(ExternalLink);

export function IconHeart({ filled, size = 20, className = "" }: P & { filled?: boolean }) {
  return <Heart size={size} strokeWidth={1.75} aria-hidden className={`shrink-0 ${className}`} fill={filled ? "currentColor" : "none"} />;
}

/** WhatsApp glyph, used only as an icon next to the word "WhatsApp". */
export function IconWhatsApp({ size = 20, className = "" }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`} fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.07.9.92-2.98-.2-.31a8.2 8.2 0 1 1 6.82 3.71Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43l-.76-1.82c-.2-.48-.4-.41-.56-.42h-.47a.9.9 0 0 0-.66.31 2.77 2.77 0 0 0-.86 2.06c0 1.21.88 2.39 1 2.55.13.17 1.74 2.65 4.21 3.72 1.56.67 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}
