import type { SVGAttributes } from 'react';

/* -------------------------------------------------------------------------- */
/*  Types & Base wrapper                                                      */
/* -------------------------------------------------------------------------- */

export interface IconProps extends SVGAttributes<SVGSVGElement> {
  size?: number;
}

function Base({ size = 24, children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Navigation & UI arrows                                                    */
/* -------------------------------------------------------------------------- */

export function ChevronLeft({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="15 18 9 12 15 6" />
    </Base>
  );
}

export function ChevronRight({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="9 18 15 12 9 6" />
    </Base>
  );
}

export function ChevronDown({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="6 9 12 15 18 9" />
    </Base>
  );
}

export function ChevronUp({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="18 15 12 9 6 15" />
    </Base>
  );
}

export function ArrowLeft({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </Base>
  );
}

export function ArrowRight({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </Base>
  );
}

export function Menu({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </Base>
  );
}

export function MoreHorizontal({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </Base>
  );
}

export function MoreVertical({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Actions                                                                   */
/* -------------------------------------------------------------------------- */

export function Edit({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="M15 5l4 4" />
    </Base>
  );
}

export function Trash2({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </Base>
  );
}

export function RefreshCw({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="1 4 1 10 7 10" />
      <polyline points="23 20 23 14 17 14" />
      <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
    </Base>
  );
}

export function Save({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </Base>
  );
}

export function Plus({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </Base>
  );
}

export function Search({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </Base>
  );
}

export function LogOut({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </Base>
  );
}

export function Copy({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Base>
  );
}

export function Download({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </Base>
  );
}

export function Upload({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </Base>
  );
}

export function Filter({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </Base>
  );
}

export function Home({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11l2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Status / Feedback                                                         */
/* -------------------------------------------------------------------------- */

export function Check({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="20 6 9 17 4 12" />
    </Base>
  );
}

export function X({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </Base>
  );
}

export function Info({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </Base>
  );
}

export function CheckCircle({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </Base>
  );
}

export function XCircle({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </Base>
  );
}

export function AlertCircle({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </Base>
  );
}

export function HelpCircle({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Education & Learning                                                      */
/* -------------------------------------------------------------------------- */

export function GraduationCap({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </Base>
  );
}

export function BookOpen({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </Base>
  );
}

export function Brain({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M12 4a4 4 0 0 1 3.5 2.1 4 4 0 0 1 1.5 7.4V17a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-3.5a4 4 0 0 1 1.5-7.4A4 4 0 0 1 12 4z" />
      <path d="M12 4V2" />
      <path d="M8 7H6" />
      <path d="M16 7h2" />
      <path d="M12 20v2" />
    </Base>
  );
}

export function Bookmark({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="19 21 12 17 5 21 5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </Base>
  );
}

export function Clipboard({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="16" y2="11" />
      <line x1="8" y1="15" x2="12" y2="15" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Animals (masks / heads)                                                   */
/* -------------------------------------------------------------------------- */

export function Fox({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M12 3C8 3 4 6 3 11c0 5 4 10 9 10s9-5 9-10c-1-5-5-8-9-8z" />
      <path d="M8 8c-1 1-1 2-1 2s1 1 2 1c2 0 4-1 4-1s2 1 4 1c1 0 2-1 2-1s0-1-1-2" />
      <path d="M9.5 12a3 3 0 0 0 5 0" />
      <path d="M12 14c-1 0-1.5.5-2 1" />
      <path d="M12 14c1 0 1.5.5 2 1" />
      <path d="M7 9l-2-1" />
      <path d="M17 9l2-1" />
      <line x1="12" y1="3" x2="12" y2="5" />
    </Base>
  );
}

export function Lion({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M12 2C8 2 4 5 3 10c0 6 4 11 9 11s9-5 9-11c-1-5-5-8-9-8z" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" />
      <circle cx="15" cy="10" r="1.5" fill="currentColor" />
      <path d="M9.5 14c1 1 4 1 5 0" />
      <path d="M6 6l-2-1" />
      <path d="M18 6l2-1" />
      <path d="M7 8c-1 0-2-1-2-2" />
      <path d="M17 8c1 0 2-1 2-2" />
      <path d="M8 18c1.5 1 4.5 1 6 0" />
    </Base>
  );
}

export function Tiger({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M12 2C8 2 4 5 3 10c0 6 4 11 9 11s9-5 9-11c-1-5-5-8-9-8z" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" />
      <circle cx="15" cy="10" r="1.5" fill="currentColor" />
      <path d="M8 14c1 1 4 1 5 0" />
      <path d="M6 5l-2 1" />
      <path d="M18 5l2 1" />
      <path d="M8 8c-1 0-1-1-1-2" />
      <path d="M16 8c1 0 1-1 1-2" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <path d="M10 4.5l-1-1" />
      <path d="M14 4.5l1-1" />
      <path d="M8 19c2 1 6 1 8 0" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Gamification & Progress                                                   */
/* -------------------------------------------------------------------------- */

export function Star({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </Base>
  );
}

export function Trophy({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </Base>
  );
}

export function Target({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </Base>
  );
}

export function Award({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </Base>
  );
}

export function TrendingUp({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </Base>
  );
}

export function BarChart3({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </Base>
  );
}

export function AwardAlt({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.11" />
      <path d="M15.5 7.5a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0z" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Security & Access                                                         */
/* -------------------------------------------------------------------------- */

export function Lock({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </Base>
  );
}

export function Shield({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  People                                                                    */
/* -------------------------------------------------------------------------- */

export function User({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Base>
  );
}

export function Users({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Time & Calendar                                                           */
/* -------------------------------------------------------------------------- */

export function Calendar({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </Base>
  );
}

export function Clock({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Theme                                                                     */
/* -------------------------------------------------------------------------- */

export function Sun({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </Base>
  );
}

export function Moon({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </Base>
  );
}

/* -------------------------------------------------------------------------- */
/*  Misc                                                                      */
/* -------------------------------------------------------------------------- */

export function Settings({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </Base>
  );
}

export function Puzzle({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.611a2.404 2.404 0 0 1-1.705.706 2.404 2.404 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.404 2.404 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.315 8.685a.98.98 0 0 1 .837-.276c.47.07.802.48.968.925a2.501 2.501 0 1 0 3.214-3.214c-.446-.166-.855-.497-.925-.968a.979.979 0 0 1 .276-.837l1.611-1.611a2.404 2.404 0 0 1 1.704-.706c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.969a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.968 1.02z" />
    </Base>
  );
}

export function Eye({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </Base>
  );
}

export function EyeOff({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    </Base>
  );
}

export function ImageIcon({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </Base>
  );
}

export function Volume2({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </Base>
  );
}

export function VolumeX({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </Base>
  );
}

export function Maximize2({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </Base>
  );
}

export function Minimize2({ size, ...props }: IconProps) {
  return (
    <Base size={size} {...props}>
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" y1="10" x2="21" y2="3" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </Base>
  );
}
