import type { SVGProps } from "react";

/** One icon family: 24px grid, 1.6 stroke, square caps. Authored for Bravo Motors. */
type P = SVGProps<SVGSVGElement> & { size?: number };
const base = ({ size = 20, ...p }: P) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.6, strokeLinecap: "square" as const, strokeLinejoin: "miter" as const, "aria-hidden": true, ...p,
});

export const IconSearch = (p: P) => <svg {...base(p)}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>;
export const IconPhone = (p: P) => <svg {...base(p)}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>;
export const IconWhatsApp = (p: P) => <svg {...base(p)}><path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.3 19Z" /><path d="M9 8.5c0 3.5 2.5 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.2-.5-2.3-1.6-2.8-2.8l1-1-1-2Z" strokeWidth="1.2" /></svg>;
export const IconMail = (p: P) => <svg {...base(p)}><rect x="3" y="5" width="18" height="14" /><path d="m3 6 9 7 9-7" /></svg>;
export const IconHeart = ({ filled, ...p }: P & { filled?: boolean }) => <svg {...base(p)} fill={filled ? "currentColor" : "none"}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" /></svg>;
export const IconCompare = (p: P) => <svg {...base(p)}><path d="M8 4v16M16 4v16M4 8h4M16 16h4" /></svg>;
export const IconClose = (p: P) => <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const IconArrow = (p: P) => <svg {...base(p)} className={`rtl:-scale-x-100 ${p.className ?? ""}`}><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
export const IconArrowLeft = (p: P) => <svg {...base(p)} className={`rtl:-scale-x-100 ${p.className ?? ""}`}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>;
export const IconChevron = (p: P) => <svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>;
export const IconFilter = (p: P) => <svg {...base(p)}><path d="M3 6h18M6 12h12M10 18h4" /></svg>;
export const IconGrid = (p: P) => <svg {...base(p)}><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>;
export const IconList = (p: P) => <svg {...base(p)}><rect x="4" y="5" width="6" height="5" /><rect x="4" y="14" width="6" height="5" /><path d="M13 7h7M13 16h7" /></svg>;
export const IconSheet = (p: P) => <svg {...base(p)}><path d="M4 5h16M4 10h16M4 15h16M4 20h16" /></svg>;
export const IconMap = (p: P) => <svg {...base(p)}><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z" /><circle cx="12" cy="10" r="2" /></svg>;
export const IconClock = (p: P) => <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></svg>;
export const IconShare = (p: P) => <svg {...base(p)}><path d="M12 3v12M7 8l5-5 5 5M5 13v8h14v-8" /></svg>;
export const IconLink = (p: P) => <svg {...base(p)}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>;
export const IconCheck = (p: P) => <svg {...base(p)}><path d="m5 12 4.5 4.5L19 7" /></svg>;
export const IconExpand = (p: P) => <svg {...base(p)}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>;
export const IconRotate = (p: P) => <svg {...base(p)}><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4" /></svg>;
export const IconPlay = (p: P) => <svg {...base(p)}><path d="M7 4.5v15l12-7.5Z" strokeLinejoin="round" /></svg>;
export const IconCalendar = (p: P) => <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>;
export const IconKey = (p: P) => <svg {...base(p)}><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M15 8l2 2" /></svg>;
export const IconSwap = (p: P) => <svg {...base(p)}><path d="M4 8h14l-4-4M20 16H6l4 4" /></svg>;
export const IconMenu = (p: P) => <svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h10" /></svg>;
export const IconCommand = (p: P) => <svg {...base(p)}><path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H9Zm0 0v6m0-6h6m-6 6H6.5A2.5 2.5 0 1 0 9 17.5V15Zm0 0h6m0-6V6.5A2.5 2.5 0 1 1 17.5 9H15Zm0 0v6m0 0h2.5a2.5 2.5 0 1 1-2.5 2.5V15Z" strokeWidth="1.4" /></svg>;
export const IconShield = (p: P) => <svg {...base(p)}><path d="M12 3 4.5 6v6c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V6Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>;
export const IconClipboard = (p: P) => <svg {...base(p)}><rect x="5" y="4" width="14" height="17" /><path d="M9 4V2.5h6V4M8.5 10h7M8.5 14h7M8.5 18h4" /></svg>;
export const IconPlus = (p: P) => <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>;
export const IconMinus = (p: P) => <svg {...base(p)}><path d="M5 12h14" /></svg>;
export const IconSpark = (p: P) => <svg {...base(p)}><path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" /></svg>;
