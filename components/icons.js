// Custom stroke-based icons from the design (no emoji, no icon library).
const S = ({ size = 16, color = "currentColor", sw = 2, fill = "none", children, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    {children}
  </svg>
);

export const PawMark = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 14c-3.5 0-6.5 2.3-6.5 5.2 0 1.5 1.3 2.3 2.8 1.9 1.1-.3 2.3-.9 3.7-.9s2.6.6 3.7.9c1.5.4 2.8-.4 2.8-1.9 0-2.9-3-5.2-6.5-5.2Z" fill="#fff" />
    <circle cx="6" cy="9" r="2.3" fill="#fff" /><circle cx="18" cy="9" r="2.3" fill="#fff" />
    <circle cx="9.3" cy="5" r="2.1" fill="#fff" /><circle cx="14.7" cy="5" r="2.1" fill="#fff" />
  </svg>
);

export const IconSyringe = (p) => <S {...p}><path d="M19 3 13 9m0 0 1.5 1.5L11 14l-7 7-1-1 7-7 3.5-3.5L12 8l6-6 1 1Z" /></S>;
export const IconSyringeTicks = (p) => <S {...p}><path d="M19 3 13 9m0 0 1.5 1.5L11 14l-7 7-1-1 7-7 3.5-3.5L12 8l6-6 1 1Zm-9.5 8.5 3 3" /></S>;
export const IconPin = (p) => <S {...p}><path d="M12 21s-7-5.1-7-11a7 7 0 0 1 14 0c0 5.9-7 11-7 11Z" /></S>;
export const IconPinDot = (p) => <S {...p}><path d="M12 21s-7-5.1-7-11a7 7 0 0 1 14 0c0 5.9-7 11-7 11Z" /><circle cx="12" cy="10" r="2.4" /></S>;
export const IconChat = (p) => <S {...p}><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.4-4 8-9 8-1.3 0-2.6-.2-3.7-.7L3 21l1.4-4A8.2 8.2 0 0 1 3 12c0-4.4 4-8 9-8s9 3.6 9 8Z" /></S>;
export const IconClock = (p) => <S {...p}><path d="M12 7v5l3 2" /><circle cx="12" cy="12" r="9" /></S>;
export const IconClockSolo = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>;
export const IconUser = (p) => <S {...p}><path d="M20 21c0-3.3-3.6-6-8-6s-8 2.7-8 6" /><circle cx="12" cy="8" r="4.2" /></S>;
export const IconUsers = (p) => <S {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="18" cy="9" r="2.6" /><path d="M15.5 14.2c2.4.4 4.5 2.4 4.5 5.3" /></S>;
export const IconUserSolo = (p) => <S {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /></S>;
export const IconCheckCircle = (p) => <S {...p}><path d="M9 12.5 11 14.5 15.5 9.5" /><circle cx="12" cy="12" r="9" /></S>;
export const IconCheck = (p) => <S {...p}><path d="M5 12.5 9.5 17 19 7" /></S>;
export const IconGrid = (p) => <S {...p}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></S>;
export const IconMenu = (p) => <S {...p}><path d="M4 6h16M4 12h16M4 18h16" /></S>;
export const IconArrow = (p) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>;
export const IconUpload = (p) => <S {...p}><path d="M12 16V4m0 0 4 4m-4-4-4 4M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" /></S>;
export const IconQR = (p) => <S {...p} sw={1.6}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM19 19h2v2h-2z" /></S>;
export const IconPhone = (p) => <S {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></S>;
export const IconNavigate = (p) => <S {...p}><path d="m3 11 18-8-8 18-2-8-8-2Z" /></S>;
export const IconAlert = (p) => <S {...p}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17.5h.01" /></S>;
export const IconSend = (p) => <S {...p}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" /></S>;
export const IconGear = (p) => <S {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></S>;
export const IconBack = (p) => <S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>;
export const IconClose = (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>;
export const IconPrint = (p) => <S {...p}><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><rect x="7" y="14" width="10" height="7" rx="1" /></S>;
export const IconCopy = (p) => <S {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></S>;
export const IconEye = (p) => <S {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></S>;
export const IconEyeOff = (p) => <S {...p}><path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 7.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2" /></S>;
export const IconHome = (p) => <S {...p}><path d="M3 11.5 12 4l9 7.5M5.5 10v9.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V10" /></S>;
export const IconPaw = (p) => <S {...p}><path d="M12 13.5c-3 0-5.5 1.9-5.5 4.3 0 1.2 1.1 1.9 2.3 1.5 1-.3 2-.8 3.2-.8s2.2.5 3.2.8c1.2.4 2.3-.3 2.3-1.5 0-2.4-2.5-4.3-5.5-4.3Z" /><circle cx="5.5" cy="10" r="1.6" /><circle cx="18.5" cy="10" r="1.6" /><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /></S>;
export const IconExpand = (p) => <S {...p}><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></S>;

export const IconStar = ({ filled = false, color = "var(--coral)", ...p }) => (
  <S {...p} color={color} fill={filled ? color : "none"}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.1 9.5l6.1-.9L12 3Z" /></S>
);
export const IconWhatsApp = (p) => <S {...p}><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z" /><path d="M9 9.2c.2 2.6 2.6 5 5.2 5.3l1-1.3-1.8-.9-.8.6a4 4 0 0 1-1.7-1.7l.6-.8-.9-1.8L9 9.2Z" /></S>;
export const IconStethoscope = (p) => <S {...p}><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M5 3h2M13 3h2" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></S>;
export const IconBag = (p) => <S {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></S>;
export const IconMail = (p) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></S>;
