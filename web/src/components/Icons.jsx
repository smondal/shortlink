// Tiny inline icon set — stroke icons, inherit currentColor.
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const IconDashboard = (p) => (
  <svg viewBox="0 0 24 24" {...p}><rect x="3" y="4" width="18" height="16" rx="3" {...base} /><path d="M8 15v-4M12 15V9M16 15v-6" {...base} /></svg>
);
export const IconLink = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" {...base} /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...base} /></svg>
);
export const IconCustom = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M9 15l6-6" {...base} /><path d="M11 7l1-1a4 4 0 0 1 5.7 5.7l-1 1M13 17l-1 1a4 4 0 0 1-5.7-5.7l1-1" {...base} /></svg>
);
export const IconSetting = (p) => (
  <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="3" {...base} /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" {...base} strokeWidth={1.6} /></svg>
);
export const IconBell = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16l-2-2z" {...base} /><path d="M10 20a2 2 0 0 0 4 0" {...base} /></svg>
);
export const IconChevronDown = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M7 10l5 5 5-5" {...base} strokeWidth={2} /></svg>
);
export const IconChevronLeft = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M15 6l-6 6 6 6" {...base} strokeWidth={2} /></svg>
);
export const IconArrowRight = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M5 12h14M13 6l6 6-6 6" {...base} strokeWidth={2} /></svg>
);
export const IconBars = (p) => (
  <svg viewBox="0 0 24 24" {...p}><path d="M5 19V9M12 19V5M19 19v-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
);
export const IconMail = (p) => (
  <svg viewBox="0 0 24 24" {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" {...base} strokeWidth={2} /><path d="M4 7l8 6 8-6" {...base} strokeWidth={2} /></svg>
);
