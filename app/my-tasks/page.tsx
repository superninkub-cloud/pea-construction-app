"use client";

import React, { useState, useEffect, useMemo } from "react";
import TopBar from "../components/TopBar";
import { supabase } from "../../lib/supabaseClient";
import {
  Pin,
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  Trash2,
  Edit3,
  Save,
  X,
  CheckSquare,
  Square,
  User,
  ChevronDown,
  ChevronRight,
  Cpu,
  Zap,
  Crosshair,
  Radio,
} from "lucide-react";

type NotePriority = "urgent" | "important" | "normal";
type NoteStatus = "pending" | "in_progress" | "completed";
// 6 Avengers Hero Themes (includes legacy keys so existing notes map seamlessly)
// purple = Iron Man, blue = Captain America, orange = Spider-Man, cyan = Thor, green = Hulk, mystic = Doctor Strange
type NoteColorTheme = "purple" | "blue" | "orange" | "cyan" | "green" | "mystic";

interface NoteChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

interface AdminReminderNote {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: NotePriority;
  status: NoteStatus;
  colorTheme: NoteColorTheme;
  isPinned: boolean;
  dueDate: string; // YYYY-MM-DD or ""
  relatedPerson: string;
  relatedWbs: string;
  checklist: NoteChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

// =========================================================================================
// CUSTOM MARVEL AVENGERS 6-HERO EMBLEM SVGs
// (1. IRON MAN • 2. CAPTAIN AMERICA • 3. SPIDER-MAN • 4. THOR • 5. HULK • 6. DOCTOR STRANGE)
// =========================================================================================

// 1. Iron Man Mark LXXXV Helmet SVG
const IronManHelmetSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16 14C16 8.5 23 5 32 5C41 5 48 8.5 48 14L52 34C52 46 43 57 32 59C21 57 12 46 12 34L16 14Z"
      fill="url(#imCrimson)"
      stroke="#F59E0B"
      strokeWidth="2.5"
    />
    <path
      d="M21 15H43L46 31L40 49H24L18 31L21 15Z"
      fill="url(#imGold)"
      stroke="#991B1B"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M27 7H37L35 19H29L27 7Z" fill="#991B1B" stroke="#FBBF24" strokeWidth="1.2" />
    <polygon points="21,27 29,29 28,32 20,30" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
    <polygon points="43,27 35,29 36,32 44,30" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M25 43H39L37 45.5H27L25 43Z" fill="#450A0A" />
    <defs>
      <linearGradient id="imCrimson" x1="12" y1="5" x2="52" y2="59" gradientUnits="userSpaceOnUse">
        <stop stopColor="#DC2626" />
        <stop offset="0.6" stopColor="#991B1B" />
        <stop offset="1" stopColor="#450A0A" />
      </linearGradient>
      <linearGradient id="imGold" x1="18" y1="15" x2="46" y2="49" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE047" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

// 2. Captain America Vibranium Shield SVG
const CaptainAmericaShieldSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" fill="url(#capRed)" stroke="#E2E8F0" strokeWidth="2" />
    <circle cx="32" cy="32" r="21.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
    <circle cx="32" cy="32" r="15.5" fill="url(#capRed)" />
    <circle cx="32" cy="32" r="10.5" fill="url(#capBlue)" stroke="#E2E8F0" strokeWidth="1.2" />
    <polygon
      points="32,22.5 34.4,28.8 41.1,29.1 35.8,33.2 37.6,39.7 32,35.9 26.4,39.7 28.2,33.2 22.9,29.1 29.6,28.8"
      fill="#FFFFFF"
    />
    <defs>
      <linearGradient id="capRed" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EF4444" />
        <stop offset="0.5" stopColor="#DC2626" />
        <stop offset="1" stopColor="#991B1B" />
      </linearGradient>
      <linearGradient id="capBlue" x1="21" y1="21" x2="43" y2="43" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2563EB" />
        <stop offset="1" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
  </svg>
);

// 3. Spider-Man Mask & Web SVG
const SpiderManMaskSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M32 6C19 6 12 16 12 29C12 43 21 57 32 58C43 57 52 43 52 29C52 16 45 6 32 6Z"
      fill="url(#spideyRed)"
      stroke="#1E3A8A"
      strokeWidth="2.2"
    />
    <path d="M32 6V58M12 29H52M17 14L47 46M47 14L17 46" stroke="#7F1D1D" strokeWidth="1.1" strokeOpacity="0.65" />
    <ellipse cx="32" cy="30" rx="12" ry="15" stroke="#7F1D1D" strokeWidth="1.1" strokeOpacity="0.6" />
    <path
      d="M16 25C17 19 24 21 29 29C25 34 16 33 16 25Z"
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <path
      d="M48 25C47 19 40 21 35 29C39 34 48 33 48 25Z"
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="spideyRed" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EF4444" />
        <stop offset="0.6" stopColor="#DC2626" />
        <stop offset="1" stopColor="#991B1B" />
      </linearGradient>
    </defs>
  </svg>
);

// 4. Thor Mjolnir Hammer & Thunder Lightning SVG
const ThorMjolnirSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Electric Aura Circle */}
    <circle cx="32" cy="32" r="27" fill="#082F49" stroke="#38BDF8" strokeWidth="2" />
    {/* Lightning Bolts */}
    <path d="M15 18L22 26L17 29L24 38" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M49 16L43 24L47 27L40 37" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Hammer Handle */}
    <rect x="29" y="31" width="6" height="22" rx="2" fill="#78350F" stroke="#FBBF24" strokeWidth="1.5" />
    <circle cx="32" cy="54" r="3" fill="#F59E0B" />
    {/* Mjolnir Metallic Head */}
    <polygon
      points="14,15 20,11 44,11 50,15 50,29 44,32 20,32 14,29"
      fill="url(#thorSteel)"
      stroke="#E0F2FE"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Asgardian Rune Engraving + Center Lightning */}
    <polygon points="34,14 27,22 33,22 29,29 38,20 32,20" fill="#38BDF8" />
    <defs>
      <linearGradient id="thorSteel" x1="14" y1="11" x2="50" y2="32" gradientUnits="userSpaceOnUse">
        <stop stopColor="#E2E8F0" />
        <stop offset="0.5" stopColor="#94A3B8" />
        <stop offset="1" stopColor="#475569" />
      </linearGradient>
    </defs>
  </svg>
);

// 5. Hulk Gamma Smash Fist / Radiation Emblem SVG
const HulkGammaSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer Gamma Core */}
    <circle cx="32" cy="32" r="27" fill="#14532D" stroke="#4ADE80" strokeWidth="2.5" />
    {/* Purple Smash Energy Ring */}
    <circle cx="32" cy="32" r="21" stroke="#A855F7" strokeWidth="2" strokeDasharray="5 3" />
    {/* Gamma Fist / Power Knuckles */}
    <path
      d="M18 28C18 22 22 18 27 18H39C44 18 47 22 47 28V38C47 43 42 47 36 47H25C20 47 18 43 18 38V28Z"
      fill="url(#hulkGreen)"
      stroke="#DCFCE7"
      strokeWidth="2"
    />
    {/* Finger Knuckle Lines */}
    <path d="M25 18V27M32 18V27M39 18V27" stroke="#14532D" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M22 33H43" stroke="#14532D" strokeWidth="2.2" strokeLinecap="round" />
    <defs>
      <linearGradient id="hulkGreen" x1="18" y1="18" x2="47" y2="47" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4ADE80" />
        <stop offset="0.5" stopColor="#16A34A" />
        <stop offset="1" stopColor="#15803D" />
      </linearGradient>
    </defs>
  </svg>
);

// 6. Doctor Strange Eye of Agamotto & Eldritch Mandala SVG
const DoctorStrangeEyeSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Mystic Sanctum Circle */}
    <circle cx="32" cy="32" r="27" fill="#3B0764" stroke="#F59E0B" strokeWidth="2.2" />
    {/* Sacred Geometry Square Overlay */}
    <rect
      x="15"
      y="15"
      width="34"
      height="34"
      transform="rotate(45 32 32)"
      stroke="#FBBF24"
      strokeWidth="1.5"
      strokeOpacity="0.8"
    />
    <rect x="16" y="16" width="32" height="32" stroke="#F59E0B" strokeWidth="1.3" strokeOpacity="0.7" />
    {/* Golden Eye of Agamotto Frame */}
    <path
      d="M11 32C17 21 24 18 32 18C40 18 47 21 53 32C47 43 40 46 32 46C24 46 17 43 11 32Z"
      fill="url(#agamottoGold)"
      stroke="#FEF08A"
      strokeWidth="1.8"
    />
    {/* Time Stone Glowing Green Core */}
    <circle cx="32" cy="32" r="7.5" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
    <circle cx="32" cy="32" r="3" fill="#ECFDF5" />
    <defs>
      <linearGradient id="agamottoGold" x1="11" y1="18" x2="53" y2="46" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F59E0B" />
        <stop offset="0.5" stopColor="#B45309" />
        <stop offset="1" stopColor="#78350F" />
      </linearGradient>
    </defs>
  </svg>
);

const HERO_THEME_OPTIONS: {
  id: NoteColorTheme;
  shortLabel: string;
  fullLabel: string;
  pillBg: string;
  renderIcon: (size?: number) => React.ReactNode;
}[] = [
  {
    id: "purple",
    shortLabel: "🦾 Iron Man",
    fullLabel: "Iron Man (เกราะแดง-ทอง MK-85)",
    pillBg: "bg-[#B91C1C]",
    renderIcon: (s = 18) => <IronManHelmetSVG size={s} />,
  },
  {
    id: "blue",
    shortLabel: "🛡️ Captain",
    fullLabel: "Captain America (โล่ไวเบรเนียม)",
    pillBg: "bg-[#1D4ED8]",
    renderIcon: (s = 18) => <CaptainAmericaShieldSVG size={s} />,
  },
  {
    id: "orange",
    shortLabel: "🕷️ Spider-Man",
    fullLabel: "Spider-Man (สไปเดอร์เซนส์)",
    pillBg: "bg-[#EA580C]",
    renderIcon: (s = 18) => <SpiderManMaskSVG size={s} />,
  },
  {
    id: "cyan",
    shortLabel: "⚡ Thor",
    fullLabel: "Thor (ค้อนโยเนียร์ & สายฟ้า)",
    pillBg: "bg-[#0284C7]",
    renderIcon: (s = 18) => <ThorMjolnirSVG size={s} />,
  },
  {
    id: "green",
    shortLabel: "👊 Hulk",
    fullLabel: "Hulk (พลังแกมมาสีเขียว)",
    pillBg: "bg-[#15803D]",
    renderIcon: (s = 18) => <HulkGammaSVG size={s} />,
  },
  {
    id: "mystic",
    shortLabel: "🔮 Dr.Strange",
    fullLabel: "Doctor Strange (ดวงตาอากาม็อตโต้)",
    pillBg: "bg-[#6B2169]",
    renderIcon: (s = 18) => <DoctorStrangeEyeSVG size={s} />,
  },
];

const STORAGE_KEY_ADMIN_NOTES = "pea_admin_personal_notes_v1";
const STORAGE_KEY_ADMIN_SCRATCHPAD = "pea_admin_quick_scratchpad_v1";
const SUPABASE_WBS_KEY = "ADMIN_PERSONAL_NOTES_2026";
const PERSONAL_NOTE_CATEGORY = "โน้ตส่วนตัว Admin / กันลืม";

const CATEGORIES = [
  "งานเร่งด่วน / ผู้บริหารสั่งการ",
  "ติดตามงานก่อสร้าง / หน้างาน",
  "งานเอกสาร / พัสดุ / จัดซื้อจัดจ้าง",
  "งานประชุม / นัดหมายสำคัญ",
  PERSONAL_NOTE_CATEGORY,
];

const RELATED_PEOPLE_SUGGESTIONS = [
  "จดเตือนตัวเอง (Admin)",
  "อุดมศักดิ์ จันทร์กลิ่น",
  "ศราวุฒิ เกิดสีเล็ก",
  "ศุภวิชญ์ เกาะลอย",
  "วีรพัฒน์ นาคลมัย",
  "ขวัญนคร ศรีจันทร์อินทร์",
  "กิตติพิชญ์ ประกอบทรัพย์",
  "นฤเบศ ยันตรีสิงห์",
  "สิริวัชญ์ ภิรมย์มาก (Office)",
  "กิตติพิชญ์ พุ่มกำพล (Office)",
  "กมลวิทย์ สุนทรพรเจริญ (Office)",
];

const DEFAULT_ADMIN_NOTES: AdminReminderNote[] = [
  {
    id: "note_init_1",
    title: "ติดตามงานจ้างเทคนิคใต้ดินหน้า MG",
    content: "ติดตามความคืบหน้าการเข้าพื้นที่และเร่งรัดให้ทันกำหนดส่งมอบงาน",
    category: "ติดตามงานก่อสร้าง / หน้างาน",
    priority: "urgent",
    status: "in_progress",
    colorTheme: "purple",
    isPinned: true,
    dueDate: new Date().toISOString().split("T")[0],
    relatedPerson: "นฤเบศ ยันตรีสิงห์",
    relatedWbs: "",
    checklist: [
      { id: "c1", text: "โทรสอบถามความคืบหน้าหน้างาน", done: true },
      { id: "c2", text: "ตรวจสอบเอกสารส่งมอบและรูปถ่าย", done: false },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note_init_2",
    title: "ทำเอกสารสัญญาจ้างก่อสร้างฐานราก กจ.5",
    content: "ตรวจสอบความถูกต้องของร่างสัญญาและเร่งรัดการลงนามเอกสาร",
    category: "งานเอกสาร / พัสดุ / จัดซื้อจัดจ้าง",
    priority: "urgent",
    status: "in_progress",
    colorTheme: "orange",
    isPinned: true,
    dueDate: new Date().toISOString().split("T")[0],
    relatedPerson: "นฤเบศ ยันตรีสิงห์",
    relatedWbs: "I-69-I-KCI02.19.3907",
    checklist: [
      { id: "c3", text: "เช็ครายละเอียดราคากลางและงวดงาน", done: false },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note_init_3",
    title: "จัดทำเอกสารปิดงานลาดหญ้า 2 งาน",
    content: "รวบรวมเอกสารคืนพัสดุ เศษสาย และบันทึกแจ้งปิดงาน (กส.3) เพื่อเตรียม TECO",
    category: "งานเอกสาร / พัสดุ / จัดซื้อจัดจ้าง",
    priority: "important",
    status: "pending",
    colorTheme: "blue",
    isPinned: false,
    dueDate: "",
    relatedPerson: "สิริวัชญ์ ภิรมย์มาก (Office)",
    relatedWbs: "",
    checklist: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note_init_4",
    title: "จัดซื้อกรวยยาง กระบองไฟ เสื้อสะท้อนแสง (ใบสั่งซื้อ)",
    content: "ติดตามใบสั่งซื้ออุปกรณ์ความปลอดภัยเพิ่มเติมสำหรับแจกจ่ายชุดงานช่าง",
    category: "งานเอกสาร / พัสดุ / จัดซื้อจัดจ้าง",
    priority: "important",
    status: "in_progress",
    colorTheme: "green",
    isPinned: false,
    dueDate: "",
    relatedPerson: "กิตติพิชญ์ พุ่มกำพล (Office)",
    relatedWbs: "",
    checklist: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note_init_5",
    title: "ทำเอกสารจ้างโมโนโพล ประกาศจัดจ้าง",
    content: "เตรียมเอกสารขอบเขตงาน (TOR) และราคากลางสำหรับลงประกาศจัดจ้าง",
    category: "งานเร่งด่วน / ผู้บริหารสั่งการ",
    priority: "urgent",
    status: "in_progress",
    colorTheme: "cyan",
    isPinned: true,
    dueDate: "",
    relatedPerson: "กิตติพิชญ์ ประกอบทรัพย์",
    relatedWbs: "",
    checklist: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function getTodayIso(): string {
  return new Date().toISOString().split("T")[0];
}

function formatThaiDate(isoDate?: string): string {
  if (!isoDate) return "ไม่ระบุวันครบกำหนด";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  const months = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
}

function getDueStatus(dueDate: string, status: NoteStatus): {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
  badgeClass: string;
} {
  if (!dueDate || status === "completed") {
    return {
      label: dueDate ? `กำหนด: ${formatThaiDate(dueDate)}` : "ไม่มีกำหนดวัน",
      isOverdue: false,
      isDueToday: false,
      badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    };
  }

  const today = getTodayIso();
  if (dueDate < today) {
    return {
      label: `เลยกำหนด (${formatThaiDate(dueDate)})`,
      isOverdue: true,
      isDueToday: false,
      badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
    };
  }
  if (dueDate === today) {
    return {
      label: `ต้องทำวันนี้ (${formatThaiDate(dueDate)})`,
      isOverdue: false,
      isDueToday: true,
      badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    };
  }

  return {
    label: `กำหนด: ${formatThaiDate(dueDate)}`,
    isOverdue: false,
    isDueToday: false,
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
  };
}

export default function AdminPersonalReminderNotesPage() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isRoleChecked, setIsRoleChecked] = useState(false);

  const [notes, setNotes] = useState<AdminReminderNote[]>([]);
  const [dbProjectId, setDbProjectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"ALL" | "PERSONAL" | "PINNED" | "URGENT" | "DUE_SOON" | "COMPLETED">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Dedicated "แถบโน้ตส่วนตัวของฉัน" (Personal Quick Memo & Freeform Scratchpad Bar)
  const [isPersonalBarExpanded, setIsPersonalBarExpanded] = useState<boolean>(true);
  const [quickPersonalTitle, setQuickPersonalTitle] = useState<string>("");
  const [quickPersonalContent, setQuickPersonalContent] = useState<string>("");
  const [quickPersonalColor, setQuickPersonalColor] = useState<NoteColorTheme>("mystic");
  const [quickPersonalPin, setQuickPersonalPin] = useState<boolean>(true);
  const [scratchpadText, setScratchpadText] = useState<string>("");

  // Quick Add / Edit Form State
  const [isFormExpanded, setIsFormExpanded] = useState<boolean>(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formPriority, setFormPriority] = useState<NotePriority>("urgent");
  const [formStatus, setFormStatus] = useState<NoteStatus>("pending");
  const [formColorTheme, setFormColorTheme] = useState<NoteColorTheme>("purple");
  const [formIsPinned, setFormIsPinned] = useState<boolean>(true);
  const [formDueDate, setFormDueDate] = useState<string>("");
  const [formRelatedPerson, setFormRelatedPerson] = useState<string>("");
  const [formRelatedWbs, setFormRelatedWbs] = useState<string>("");
  const [formChecklist, setFormChecklist] = useState<NoteChecklistItem[]>([]);
  const [newCheckItemText, setNewCheckItemText] = useState<string>("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    const role = sessionStorage.getItem("pea_role");
    setUserRole(role);
    setIsRoleChecked(true);
    if (role === "admin") {
      loadNotes();
      const savedScratch = localStorage.getItem(STORAGE_KEY_ADMIN_SCRATCHPAD);
      if (savedScratch) setScratchpadText(savedScratch);
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleUpdateScratchpad = (val: string) => {
    setScratchpadText(val);
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN_SCRATCHPAD, val);
    } catch {}
  };

  const handleQuickAddPersonalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPersonalTitle.trim() && !quickPersonalContent.trim()) {
      alert("กรุณาพิมพ์ข้อความหรือหัวข้อโน้ตส่วนตัว");
      return;
    }
    const nowIso = new Date().toISOString();
    const titleToUse = quickPersonalTitle.trim() || quickPersonalContent.trim().slice(0, 60);
    const newPersonalNote: AdminReminderNote = {
      id: `note_personal_${Date.now()}`,
      title: titleToUse,
      content: quickPersonalTitle.trim() ? quickPersonalContent.trim() : "",
      category: PERSONAL_NOTE_CATEGORY,
      priority: "important",
      status: "pending",
      colorTheme: quickPersonalColor,
      isPinned: quickPersonalPin,
      dueDate: "",
      relatedPerson: "จดเตือนตัวเอง (Admin)",
      relatedWbs: "",
      checklist: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await persistNotes([newPersonalNote, ...notes]);
    setQuickPersonalTitle("");
    setQuickPersonalContent("");
    showToast(`AVENGERS HUD: บันทึกลงใน "โน้ตส่วนตัวของฉัน" เรียบร้อยแล้วครับ`);
  };

  const loadNotes = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .eq("wbs", SUPABASE_WBS_KEY)
        .single();

      if (data) {
        setDbProjectId(data.id);
        if (data.remarks) {
          try {
            const parsed = JSON.parse(data.remarks);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setNotes(parsed);
              localStorage.setItem(STORAGE_KEY_ADMIN_NOTES, JSON.stringify(parsed));
              setIsLoading(false);
              return;
            }
          } catch (e) {
            console.warn("Could not parse ADMIN_PERSONAL_NOTES_2026 remarks", e);
          }
        }
      }

      const localRaw = localStorage.getItem(STORAGE_KEY_ADMIN_NOTES);
      if (localRaw) {
        try {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setNotes(parsed);
            setIsLoading(false);
            return;
          }
        } catch {}
      }

      setNotes(DEFAULT_ADMIN_NOTES);
      localStorage.setItem(STORAGE_KEY_ADMIN_NOTES, JSON.stringify(DEFAULT_ADMIN_NOTES));
    } catch (err) {
      console.warn("Load admin notes fallback to localStorage:", err);
      const localRaw = localStorage.getItem(STORAGE_KEY_ADMIN_NOTES);
      if (localRaw) {
        try {
          setNotes(JSON.parse(localRaw));
        } catch {
          setNotes(DEFAULT_ADMIN_NOTES);
        }
      } else {
        setNotes(DEFAULT_ADMIN_NOTES);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const persistNotes = async (nextNotes: AdminReminderNote[]) => {
    setNotes(nextNotes);
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN_NOTES, JSON.stringify(nextNotes));
    } catch (e) {
      console.warn("Local storage save warning:", e);
    }

    setIsSyncing(true);
    try {
      const payload = {
        wbs: SUPABASE_WBS_KEY,
        name: "Admin Personal Reminder Notes",
        remarks: JSON.stringify(nextNotes),
      };

      if (dbProjectId) {
        await supabase.from("projects").update(payload).eq("id", dbProjectId);
      } else {
        const { data } = await supabase.from("projects").insert(payload).select().single();
        if (data) setDbProjectId(data.id);
      }
    } catch (err) {
      console.warn("Supabase sync warning (saved locally):", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const resetForm = () => {
    setEditingNoteId(null);
    setFormTitle("");
    setFormContent("");
    setFormCategory(CATEGORIES[0]);
    setFormPriority("urgent");
    setFormStatus("pending");
    setFormColorTheme("purple");
    setFormIsPinned(true);
    setFormDueDate("");
    setFormRelatedPerson("");
    setFormRelatedWbs("");
    setFormChecklist([]);
    setNewCheckItemText("");
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormExpanded(true);
  };

  const openEditForm = (note: AdminReminderNote) => {
    setEditingNoteId(note.id);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormCategory(note.category || CATEGORIES[0]);
    setFormPriority(note.priority || "normal");
    setFormStatus(note.status || "pending");
    setFormColorTheme(note.colorTheme || "purple");
    setFormIsPinned(Boolean(note.isPinned));
    setFormDueDate(note.dueDate || "");
    setFormRelatedPerson(note.relatedPerson || "");
    setFormRelatedWbs(note.relatedWbs || "");
    setFormChecklist(note.checklist || []);
    setNewCheckItemText("");
    setIsFormExpanded(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddChecklistItemInForm = () => {
    if (!newCheckItemText.trim()) return;
    setFormChecklist((prev) => [
      ...prev,
      { id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, text: newCheckItemText.trim(), done: false },
    ]);
    setNewCheckItemText("");
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      alert("กรุณาระบุหัวข้อโน้ต / งานสำคัญที่ต้องการเตือน");
      return;
    }

    const finalChecklist = newCheckItemText.trim()
      ? [
          ...formChecklist,
          { id: `chk_${Date.now()}`, text: newCheckItemText.trim(), done: false },
        ]
      : formChecklist;

    const nowIso = new Date().toISOString();

    if (editingNoteId) {
      const nextNotes = notes.map((n) =>
        n.id === editingNoteId
          ? {
              ...n,
              title: formTitle.trim(),
              content: formContent.trim(),
              category: formCategory,
              priority: formPriority,
              status: formStatus,
              colorTheme: formColorTheme,
              isPinned: formIsPinned,
              dueDate: formDueDate,
              relatedPerson: formRelatedPerson.trim(),
              relatedWbs: formRelatedWbs.trim(),
              checklist: finalChecklist,
              updatedAt: nowIso,
            }
          : n
      );
      await persistNotes(nextNotes);
      showToast(`AVENGERS HUD: อัปเดตข้อมูลภารกิจ "${formTitle.trim()}" เรียบร้อยแล้ว`);
    } else {
      const newNote: AdminReminderNote = {
        id: `note_${Date.now()}`,
        title: formTitle.trim(),
        content: formContent.trim(),
        category: formCategory,
        priority: formPriority,
        status: formStatus,
        colorTheme: formColorTheme,
        isPinned: formIsPinned,
        dueDate: formDueDate,
        relatedPerson: formRelatedPerson.trim(),
        relatedWbs: formRelatedWbs.trim(),
        checklist: finalChecklist,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await persistNotes([newNote, ...notes]);
      showToast(`AVENGERS HUD: เพิ่มภารกิจช่วยเตือน "${newNote.title}" เข้าสู่ระบบแล้ว`);
    }

    resetForm();
    setIsFormExpanded(false);
  };

  const handleTogglePin = async (id: string) => {
    const nextNotes = notes.map((n) =>
      n.id === id ? { ...n, isPinned: !n.isPinned, updatedAt: new Date().toISOString() } : n
    );
    await persistNotes(nextNotes);
  };

  const handleCycleStatus = async (id: string, nextStatus: NoteStatus) => {
    const nextNotes = notes.map((n) =>
      n.id === id ? { ...n, status: nextStatus, updatedAt: new Date().toISOString() } : n
    );
    await persistNotes(nextNotes);
    showToast(
      nextStatus === "completed"
        ? "AVENGERS HUD: ยืนยันการปิดภารกิจเสร็จสมบูรณ์ ✓"
        : nextStatus === "in_progress"
        ? "AVENGERS HUD: เปลี่ยนสถานะเป็น กำลังติดตามภารกิจ"
        : "AVENGERS HUD: เปลี่ยนสถานะเป็น รอดำเนินการ"
    );
  };

  const handleToggleChecklistItemOnCard = async (noteId: string, checkId: string) => {
    const nextNotes = notes.map((n) => {
      if (n.id !== noteId) return n;
      const updatedList = (n.checklist || []).map((c) =>
        c.id === checkId ? { ...c, done: !c.done } : c
      );
      return { ...n, checklist: updatedList, updatedAt: new Date().toISOString() };
    });
    await persistNotes(nextNotes);
  };

  const handleDeleteNote = async (note: AdminReminderNote) => {
    if (!confirm(`ต้องการลบโน้ตภารกิจ "${note.title}" ออกจากฐานข้อมูลใช่หรือไม่?`)) return;
    const nextNotes = notes.filter((n) => n.id !== note.id);
    await persistNotes(nextNotes);
    if (editingNoteId === note.id) {
      resetForm();
      setIsFormExpanded(false);
    }
    showToast(`ลบโน้ต "${note.title}" ออกจากระบบเรียบร้อยแล้ว`);
  };

  // KPI Statistics
  const stats = useMemo(() => {
    const today = getTodayIso();
    const activeNotes = notes.filter((n) => n.status !== "completed");
    const pinnedCount = activeNotes.filter((n) => n.isPinned).length;
    const urgentCount = activeNotes.filter((n) => n.priority === "urgent").length;
    const dueOrOverdueCount = activeNotes.filter((n) => n.dueDate && n.dueDate <= today).length;
    const completedCount = notes.filter((n) => n.status === "completed").length;
    const personalNotesList = notes.filter(
      (n) =>
        n.category === PERSONAL_NOTE_CATEGORY ||
        (n.relatedPerson && n.relatedPerson.includes("Admin"))
    );

    return {
      total: notes.length,
      activeCount: activeNotes.length,
      pinnedCount,
      urgentCount,
      dueOrOverdueCount,
      completedCount,
      personalCount: personalNotesList.length,
      personalNotesList,
    };
  }, [notes]);

  // Filtered and Sorted Notes
  const filteredNotes = useMemo(() => {
    const today = getTodayIso();
    return notes
      .filter((n) => {
        if (selectedCategory !== "ALL" && n.category !== selectedCategory) return false;
        if (
          filterTab === "PERSONAL" &&
          n.category !== PERSONAL_NOTE_CATEGORY &&
          !(n.relatedPerson && n.relatedPerson.includes("Admin"))
        ) {
          return false;
        }
        if (filterTab === "PINNED" && (!n.isPinned || n.status === "completed")) return false;
        if (filterTab === "URGENT" && (n.priority !== "urgent" || n.status === "completed")) return false;
        if (filterTab === "DUE_SOON" && (!n.dueDate || n.dueDate > today || n.status === "completed")) return false;
        if (filterTab === "COMPLETED" && n.status !== "completed") return false;

        if (searchQuery.trim() !== "") {
          const q = searchQuery.trim().toLowerCase();
          const matchTitle = n.title.toLowerCase().includes(q);
          const matchContent = n.content.toLowerCase().includes(q);
          const matchPerson = (n.relatedPerson || "").toLowerCase().includes(q);
          const matchWbs = (n.relatedWbs || "").toLowerCase().includes(q);
          const matchCat = (n.category || "").toLowerCase().includes(q);
          if (!matchTitle && !matchContent && !matchPerson && !matchWbs && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === "completed" && b.status !== "completed") return 1;
        if (a.status !== "completed" && b.status === "completed") return -1;
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        const prioRank = { urgent: 0, important: 1, normal: 2 };
        if (prioRank[a.priority] !== prioRank[b.priority]) {
          return prioRank[a.priority] - prioRank[b.priority];
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, selectedCategory, filterTab, searchQuery]);

  // 6-HERO CARD THEME ENGINE (Eye-Friendly Daylight Pastels + Hero Emblem + Crisp Navy Typography)
  const getHeroArmorTheme = (theme: NoteColorTheme, isCompleted: boolean) => {
    if (isCompleted) {
      return {
        heroCode: "AVENGERS • ARCHIVED",
        heroIcon: <CheckCircle2 size={20} className="text-slate-500" />,
        cardBg: "bg-[#F8FAFC]",
        cardBorder: "border-slate-300",
        topArmorStrip: "bg-slate-400",
        leftAccentStrip: "bg-slate-400",
        headerBadge: "bg-slate-200 text-slate-700 border border-slate-300",
        accentText: "text-slate-600",
      };
    }
    switch (theme) {
      case "purple": // 1. IRON MAN (Mark LXXXV Crimson & Gold)
        return {
          heroCode: "IRON MAN • MK-85",
          heroIcon: <IronManHelmetSVG size={24} />,
          cardBg: "bg-[#FFF5F5]",
          cardBorder: "border-[#FECACA] hover:border-[#DC2626]",
          topArmorStrip: "bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#F59E0B]",
          leftAccentStrip: "bg-gradient-to-b from-[#B91C1C] to-[#D97706]",
          headerBadge: "bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]",
          accentText: "text-[#B91C1C]",
        };
      case "blue": // 2. CAPTAIN AMERICA (Vibranium Shield Cobalt Blue & Star Red)
        return {
          heroCode: "CAPTAIN AMERICA • SHIELD",
          heroIcon: <CaptainAmericaShieldSVG size={24} />,
          cardBg: "bg-[#EFF6FF]",
          cardBorder: "border-[#BFDBFE] hover:border-[#1D4ED8]",
          topArmorStrip: "bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#DC2626]",
          leftAccentStrip: "bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A]",
          headerBadge: "bg-[#DBEAFE] text-[#1E3A8A] border border-[#93C5FD]",
          accentText: "text-[#1D4ED8]",
        };
      case "orange": // 3. SPIDER-MAN (Iron Spider Scarlet Red, Web Navy & Gold)
        return {
          heroCode: "SPIDER-MAN • IRON SPIDER",
          heroIcon: <SpiderManMaskSVG size={24} />,
          cardBg: "bg-[#FFFBEB]",
          cardBorder: "border-[#FDE68A] hover:border-[#EA580C]",
          topArmorStrip: "bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-[#1D4ED8]",
          leftAccentStrip: "bg-gradient-to-b from-[#DC2626] to-[#1E3A8A]",
          headerBadge: "bg-[#FEF3C7] text-[#9A3412] border border-[#FCD34D]",
          accentText: "text-[#C2410C]",
        };
      case "cyan": // 4. THOR (Mjolnir Asgardian Thunder Cyan & Storm Silver)
        return {
          heroCode: "THOR • GOD OF THUNDER",
          heroIcon: <ThorMjolnirSVG size={24} />,
          cardBg: "bg-[#F0F9FF]",
          cardBorder: "border-[#7DD3FC] hover:border-[#0284C7]",
          topArmorStrip: "bg-gradient-to-r from-[#082F49] via-[#0284C7] to-[#38BDF8]",
          leftAccentStrip: "bg-gradient-to-b from-[#0284C7] to-[#475569]",
          headerBadge: "bg-[#E0F2FE] text-[#075985] border border-[#7DD3FC]",
          accentText: "text-[#0369A1]",
        };
      case "green": // 5. HULK (Gamma Smash Emerald Green & Purple Accent)
        return {
          heroCode: "HULK • GAMMA SMASH",
          heroIcon: <HulkGammaSVG size={24} />,
          cardBg: "bg-[#ECFDF5]",
          cardBorder: "border-[#86EFAC] hover:border-[#16A34A]",
          topArmorStrip: "bg-gradient-to-r from-[#14532D] via-[#16A34A] to-[#7E22CE]",
          leftAccentStrip: "bg-gradient-to-b from-[#16A34A] to-[#581C87]",
          headerBadge: "bg-[#DCFCE7] text-[#14532D] border border-[#86EFAC]",
          accentText: "text-[#15803D]",
        };
      case "mystic": // 6. DOCTOR STRANGE (Sanctum Mystic Plum Purple, Eldritch Gold & Time Stone Green)
        return {
          heroCode: "DR.STRANGE • AGAMOTTO",
          heroIcon: <DoctorStrangeEyeSVG size={24} />,
          cardBg: "bg-[#F8F1F8]",
          cardBorder: "border-[#E2CBE2] hover:border-[#6B2169]",
          topArmorStrip: "bg-gradient-to-r from-[#4A154B] via-[#D97706] to-[#059669]",
          leftAccentStrip: "bg-gradient-to-b from-[#6B2169] to-[#D97706]",
          headerBadge: "bg-[#F3E8F3] text-[#6B2169] border border-[#D5B3D5]",
          accentText: "text-[#6B2169]",
        };
    }
  };

  if (!isRoleChecked) return null;

  // STRICT ADMIN-ONLY ACCESS GUARD
  if (userRole !== "admin") {
    return (
      <div className="min-h-screen bg-[#EEF2F6] flex flex-col font-sans text-[#0F172A]">
        <TopBar title="AVENGERS COMMAND • โปรแกรมช่วยเตือนงานสำคัญ (เฉพาะ Admin)" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <IronManHelmetSVG size={34} />
              <CaptainAmericaShieldSVG size={36} />
              <SpiderManMaskSVG size={34} />
              <ThorMjolnirSVG size={34} />
              <HulkGammaSVG size={34} />
              <DoctorStrangeEyeSVG size={34} />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-[#1E3A8A] text-[#FEF08A]">
              AVENGERS ASSEMBLE PROTOCOL • ADMIN ONLY
            </div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              ระบบช่วยเตือนงานสำคัญและสมุดโน้ตส่วนตัว <strong className="text-[#991B1B]">Avengers Command Center</strong>{" "}
              อนุญาตให้เข้าถึงเฉพาะผู้บัญชาการ <span className="font-extrabold text-[#1D4ED8]">Admin</span> เท่านั้น
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col font-sans text-[#0F172A]">
      <TopBar title="โปรแกรมช่วยเตือนงานสำคัญ & สมุดโน้ตส่วนตัว (AVENGERS 6-HERO EDITION • ADMIN)" />

      {/* AVENGERS 6-HERO COMMAND HEADER (IRON MAN • CAPTAIN AMERICA • SPIDER-MAN • THOR • HULK • DOCTOR STRANGE) */}
      <header className="bg-gradient-to-r from-[#3B0A11] via-[#0F172A] to-[#240A35] border-b-2 border-[#F59E0B] px-6 py-3.5 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4 flex-wrap">
          {/* 6 Hero Badges Showcase */}
          <div className="flex items-center -space-x-1.5 shrink-0">
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#991B1B] to-[#450A0A] border-2 border-[#FBBF24] flex items-center justify-center shadow-md z-10 hover:scale-110 transition-transform"
              title="Iron Man (Mark LXXXV)"
            >
              <IronManHelmetSVG size={30} />
            </div>
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#0F172A] border-2 border-white flex items-center justify-center shadow-md z-20 hover:scale-110 transition-transform"
              title="Captain America (Vibranium Shield)"
            >
              <CaptainAmericaShieldSVG size={31} />
            </div>
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#1E3A8A] border-2 border-[#38BDF8] flex items-center justify-center shadow-md z-30 hover:scale-110 transition-transform"
              title="Spider-Man (Iron Spider)"
            >
              <SpiderManMaskSVG size={30} />
            </div>
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#082F49] to-[#0284C7] border-2 border-[#7DD3FC] flex items-center justify-center shadow-md z-30 hover:scale-110 transition-transform"
              title="Thor (Mjolnir & God of Thunder)"
            >
              <ThorMjolnirSVG size={30} />
            </div>
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#14532D] to-[#16A34A] border-2 border-[#86EFAC] flex items-center justify-center shadow-md z-20 hover:scale-110 transition-transform"
              title="Hulk (Gamma Smash)"
            >
              <HulkGammaSVG size={30} />
            </div>
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4A154B] to-[#3B0764] border-2 border-[#F59E0B] flex items-center justify-center shadow-md z-10 hover:scale-110 transition-transform"
              title="Doctor Strange (Eye of Agamotto)"
            >
              <DoctorStrangeEyeSVG size={30} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#7F1D1D] text-[#FDE047] border border-[#F59E0B]/60">
                🦾 IRON MAN
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#1E3A8A] text-white border border-sky-300/50">
                🛡️ CAPTAIN
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#991B1B] text-sky-200 border border-red-400/50">
                🕷️ SPIDEY
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#0C4A6E] text-[#7DD3FC] border border-sky-400/50">
                ⚡ THOR
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#14532D] text-[#86EFAC] border border-emerald-400/50">
                👊 HULK
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-black tracking-wider bg-[#4A154B] text-[#FDE047] border border-amber-400/50">
                🔮 DR.STRANGE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[9.5px] font-extrabold bg-slate-900 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1">
                <Radio size={10} className="text-emerald-400" />
                เฉพาะ ADMIN
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2 flex-wrap">
              <span>โปรแกรมช่วยเตือนงานสำคัญ & สมุดจดโน้ตส่วนตัว Admin</span>
              <span className="text-xs font-extrabold text-[#FBBF24]">(AVENGERS ASSEMBLE EDITION)</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              รวมพลัง 6 ฮีโร่มาร์เวลบนโทนสี Daylight ถนอมสายตา • อ่านง่าย คมชัด เลือกฮีโร่ประจำการ์ดโน้ตได้ทั้ง 6 ตัวละคร
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-amber-400/40 flex items-center gap-2 text-xs font-bold text-amber-200">
            <DoctorStrangeEyeSVG size={20} />
            <span>{isSyncing ? "กำลังซิงค์ข้อมูล..." : "บันทึกข้อมูลอัตโนมัติ"}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isFormExpanded && !editingNoteId) {
                setIsFormExpanded(false);
              } else {
                openCreateForm();
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#B91C1C] via-[#6B2169] to-[#1D4ED8] hover:opacity-95 text-white text-xs md:text-sm font-extrabold border border-[#FBBF24] cursor-pointer transition-all shadow-sm"
          >
            <Plus size={17} /> จดโน้ต / เพิ่มภารกิจสำคัญใหม่
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-[1600px] mx-auto w-full space-y-5">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="px-4 py-3 rounded-2xl bg-[#1E3A8A] text-white text-xs font-extrabold flex items-center justify-between shadow-sm">
            <span className="flex items-center gap-2.5">
              <CaptainAmericaShieldSVG size={22} />
              <span>{toastMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-white/80 hover:text-white bg-transparent border-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* 1. HERO TELEMETRY KPI CARDS (4 KPI Cards featuring the Heroes) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: IRON MAN = โน้ตปักหมุด */}
          <div
            onClick={() => setFilterTab(filterTab === "PINNED" ? "ALL" : "PINNED")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "PINNED"
                ? "border-[#B91C1C] bg-[#FEE2E2] ring-2 ring-[#B91C1C]/20"
                : "border-[#FECACA] bg-[#FFF5F5] hover:bg-[#FEE2E2]/70"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#B91C1C] to-[#7F1D1D] flex items-center justify-center shrink-0">
              <IronManHelmetSVG size={36} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#991B1B]">IRON MAN • โน้ตปักหมุด</span>
                <span className="text-[9.5px] font-mono font-bold text-[#B91C1C] bg-white px-1.5 py-0.2 rounded border border-[#FECACA]">
                  MK-85
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.pinnedCount}</span>
                <span className="text-xs font-bold text-[#7F1D1D]">ภารกิจที่ปักหมุดไว้</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                จากภารกิจที่กำลังติดตามทั้งหมด {stats.activeCount} งาน
              </p>
            </div>
          </div>

          {/* Card 2: THOR & SPIDER-MAN = งานเร่งด่วนสายฟ้าฟาด */}
          <div
            onClick={() => setFilterTab(filterTab === "URGENT" ? "ALL" : "URGENT")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "URGENT"
                ? "border-[#EA580C] bg-[#FEF3C7] ring-2 ring-[#EA580C]/20"
                : "border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7]/80"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#082F49] via-[#0284C7] to-[#EA580C] flex items-center justify-center shrink-0">
              <ThorMjolnirSVG size={36} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#9A3412]">THOR THUNDER • งานเร่งด่วน</span>
                <span className="text-[9.5px] font-mono font-bold text-[#0369A1] bg-white px-1.5 py-0.2 rounded border border-[#BAE6FD]">
                  MJOLNIR
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.urgentCount}</span>
                <span className="text-xs font-bold text-[#9A3412]">รายการด่วนสายฟ้าฟาด</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">คลิกเพื่อกรองเฉพาะภารกิจด่วนที่สุด</p>
            </div>
          </div>

          {/* Card 3: CAPTAIN AMERICA = ถึงกำหนดวันนี้ / เลยกำหนด */}
          <div
            onClick={() => setFilterTab(filterTab === "DUE_SOON" ? "ALL" : "DUE_SOON")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "DUE_SOON"
                ? "border-[#1D4ED8] bg-[#DBEAFE] ring-2 ring-[#1D4ED8]/20"
                : "border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE]/80"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] flex items-center justify-center shrink-0">
              <CaptainAmericaShieldSVG size={36} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#1E3A8A]">CAPTAIN SHIELD • ถึงกำหนด</span>
                <span className="text-[9.5px] font-mono font-bold text-[#1D4ED8] bg-white px-1.5 py-0.2 rounded border border-[#BFDBFE]">
                  DUTY
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.dueOrOverdueCount}</span>
                <span className="text-xs font-bold text-[#1D4ED8]">รายการที่ต้องจัดการ</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">แจ้งเตือนงานครบกำหนดวันนี้/เลยกำหนด</p>
            </div>
          </div>

          {/* Card 4: HULK GAMMA SMASH = ติดตามเสร็จสิ้นแล้ว */}
          <div
            onClick={() => setFilterTab(filterTab === "COMPLETED" ? "ALL" : "COMPLETED")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "COMPLETED"
                ? "border-[#16A34A] bg-[#DCFCE7] ring-2 ring-[#16A34A]/20"
                : "border-[#86EFAC] bg-[#ECFDF5] hover:bg-[#DCFCE7]/80"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#15803D] to-[#14532D] flex items-center justify-center shrink-0">
              <HulkGammaSVG size={36} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#14532D]">HULK SMASH • เสร็จสิ้นแล้ว</span>
                <span className="text-[9.5px] font-mono font-bold text-[#15803D] bg-white px-1.5 py-0.2 rounded border border-[#86EFAC]">
                  GAMMA
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.completedCount}</span>
                <span className="text-xs font-bold text-[#15803D]">/ {stats.total} โน้ตทั้งหมด</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">คลิกเพื่อดูประวัติภารกิจที่เคลียร์เสร็จแล้ว</p>
            </div>
          </div>
        </div>

        {/* 2. แถบโน้ตส่วนตัวของฉัน (DOCTOR STRANGE SANCTUM SANCTORUM & EYE OF AGAMOTTO PERSONAL LOG) */}
        <div className="rounded-2xl border border-[#D5B3D5] bg-[#F8F1F8] overflow-hidden transition-all shadow-xs">
          <div
            onClick={() => setIsPersonalBarExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-[#F3E8F3] transition-colors min-h-[76px]"
          >
            {/* Left Doctor Strange Eye of Agamotto Core */}
            <div className="w-16 bg-gradient-to-b from-[#4A154B] via-[#6B2169] to-[#3B0764] flex items-center justify-center shrink-0">
              <DoctorStrangeEyeSVG size={38} />
            </div>

            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-[#6B2169] text-[#FEF08A]">
                    SANCTUM PERSONAL LOG • EYE OF AGAMOTTO
                  </span>
                  <h2 className="font-extrabold text-[15px] md:text-base text-[#0F172A] leading-snug">
                    🔮⚡🛡️ แถบโน้ตส่วนตัวของฉัน (สมุดเวทมนตร์จดบันทึกด่วน & กันลืมส่วนตัว Admin)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#B91C1C] text-[#FEF08A]">
                    {stats.personalCount} โน้ตส่วนตัว
                  </span>
                </div>
                <p className="text-xs text-[#6B2169] font-semibold mt-0.5 truncate">
                  คัมภีร์บันทึกความจำส่วนตัวของ Admin • เลือกฮีโร่ประจำการ์ดโน้ตได้ทั้ง 6 ฮีโร่ (Iron Man / Cap / Spidey / Thor / Hulk / Dr.Strange)
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFilterTab((prev) => (prev === "PERSONAL" ? "ALL" : "PERSONAL"));
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition-all ${
                    filterTab === "PERSONAL"
                      ? "bg-[#6B2169] text-white border-[#6B2169]"
                      : "bg-white text-[#6B2169] border-[#D5B3D5] hover:bg-[#F3E8F3]"
                  }`}
                >
                  {filterTab === "PERSONAL" ? "🔮 กำลังแสดงเฉพาะโน้ตส่วนตัว" : "ดูเฉพาะโน้ตส่วนตัว"}
                </button>
                <div className="w-8 h-8 rounded-full bg-white text-[#6B2169] flex items-center justify-center border border-[#D5B3D5]">
                  {isPersonalBarExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isPersonalBarExpanded && (
            <div className="p-4 md:p-5 bg-[#FCF9FC] border-t border-[#E2CBE2] grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              {/* Left 5 cols: Freeform Instant Scratchpad */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2CBE2] p-3.5 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#6B2169] flex items-center gap-1.5 text-xs">
                    <Cpu size={14} className="text-[#6B2169]" />
                    กระดานจดโน้ตด่วน (พิมพ์ทิ้งไว้ได้เลย บันทึกอัตโนมัติ)
                  </span>
                  {scratchpadText && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("ต้องการล้างข้อความในกระดานโน้ตด่วนใช่หรือไม่?")) {
                          handleUpdateScratchpad("");
                        }
                      }}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-transparent border-0 cursor-pointer"
                    >
                      ล้างกระดาน
                    </button>
                  )}
                </div>

                <textarea
                  rows={4}
                  value={scratchpadText}
                  onChange={(e) => handleUpdateScratchpad(e.target.value)}
                  placeholder="พิมพ์จดโน้ตด่วนตรงนี้ได้เลย เช่น เบอร์โทร เรื่องที่จะพูดในที่ประชุม รหัสงาน หรือสิ่งที่ห้ามลืมวันนี้..."
                  className="w-full p-3 rounded-xl bg-[#FCF9FC] border border-[#D5B3D5] font-semibold text-[#0F172A] placeholder:text-slate-400 leading-relaxed focus:outline-none focus:bg-white focus:border-[#6B2169] resize-y"
                />

                <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                  <span>🔒 SANCTUM PROTECTED • เห็นเฉพาะคุณ (Admin)</span>
                  {scratchpadText.trim() && (
                    <button
                      type="button"
                      onClick={async () => {
                        const nowIso = new Date().toISOString();
                        const lines = scratchpadText.trim().split("\n");
                        const titleLine = lines[0].slice(0, 70);
                        const restContent = lines.slice(1).join("\n").trim();
                        const newNote: AdminReminderNote = {
                          id: `note_scratch_${Date.now()}`,
                          title: titleLine,
                          content: restContent,
                          category: PERSONAL_NOTE_CATEGORY,
                          priority: "important",
                          status: "pending",
                          colorTheme: quickPersonalColor,
                          isPinned: true,
                          dueDate: "",
                          relatedPerson: "จดเตือนตัวเอง (Admin)",
                          relatedWbs: "",
                          checklist: [],
                          createdAt: nowIso,
                          updatedAt: nowIso,
                        };
                        await persistNotes([newNote, ...notes]);
                        handleUpdateScratchpad("");
                        showToast("แปลงข้อความจากกระดานด่วนเป็นการ์ดโน้ตส่วนตัวเรียบร้อยแล้ว");
                      }}
                      className="font-extrabold text-[#6B2169] hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      🔮 แปลงเป็นการ์ดโน้ตส่วนตัว →
                    </button>
                  )}
                </div>
              </div>

              {/* Right 7 cols: Quick Personal Note Adder + 6-Hero Theme Picker */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2CBE2] p-3.5 flex flex-col justify-between space-y-3">
                <form onSubmit={handleQuickAddPersonalNote} className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-extrabold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Zap size={14} className="text-[#D97706]" />
                      เพิ่มการ์ดโน้ตส่วนตัวแบบด่วน (เลือกฮีโร่ประจำการ์ดได้ 6 ตัวละคร)
                    </span>
                    <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#991B1B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={quickPersonalPin}
                        onChange={(e) => setQuickPersonalPin(e.target.checked)}
                        className="rounded text-[#B91C1C]"
                      />
                      📌 ปักหมุดบนสุด
                    </label>
                  </div>

                  {/* 6 Hero Selector Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {HERO_THEME_OPTIONS.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setQuickPersonalColor(h.id)}
                        title={h.fullLabel}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border cursor-pointer transition-all ${
                          quickPersonalColor === h.id
                            ? `${h.pillBg} text-white border-transparent shadow-xs scale-105`
                            : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {h.shortLabel}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={quickPersonalTitle}
                      onChange={(e) => setQuickPersonalTitle(e.target.value)}
                      placeholder="หัวข้อโน้ตส่วนตัว เช่น เรื่องที่ต้องทำพรุ่งนี้ / กันลืม..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-300 font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6B2169]"
                    />
                    <input
                      type="text"
                      value={quickPersonalContent}
                      onChange={(e) => setQuickPersonalContent(e.target.value)}
                      placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-300 font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6B2169]"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#6B2169] to-[#B91C1C] hover:opacity-95 text-white font-extrabold border-0 cursor-pointer transition-all whitespace-nowrap"
                    >
                      + บันทึกโน้ต
                    </button>
                  </div>
                </form>

                {/* Mini Horizontal Strip of Personal Notes */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-500">
                      รายการโน้ตส่วนตัวล่าสุดของฉัน ({stats.personalCount} รายการ)
                    </span>
                    {stats.personalCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setFilterTab((prev) => (prev === "PERSONAL" ? "ALL" : "PERSONAL"))}
                        className="text-[11px] font-extrabold text-[#6B2169] hover:underline bg-transparent border-0 cursor-pointer"
                      >
                        {filterTab === "PERSONAL" ? "แสดงโน้ตทุกหมวดหมู่" : "กรองดูเฉพาะโน้ตส่วนตัวทั้งหมด →"}
                      </button>
                    )}
                  </div>

                  {stats.personalNotesList.length === 0 ? (
                    <div className="py-2.5 px-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-[11px] text-slate-400">
                      ยังไม่มีการ์ดโน้ตในหมวดส่วนตัว • พิมพ์ด้านบนแล้วกด <strong>+ บันทึกโน้ต</strong> ได้เลยครับ
                    </div>
                  ) : (
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {stats.personalNotesList.slice(0, 6).map((pNote) => {
                        const pHero = getHeroArmorTheme(pNote.colorTheme || "mystic", false);
                        return (
                          <div
                            key={pNote.id}
                            onClick={() => openEditForm(pNote)}
                            className={`min-w-[200px] max-w-[240px] p-2.5 rounded-xl ${pHero.cardBg} border ${pHero.cardBorder} cursor-pointer transition-all shrink-0 flex flex-col justify-between`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold text-[#0F172A] bg-white px-2 py-0.5 rounded-full border border-black/10">
                                  {pHero.heroIcon}
                                  <span>โน้ตส่วนตัว</span>
                                </span>
                                {pNote.isPinned && <Pin size={11} className="text-[#B91C1C]" />}
                              </div>
                              <p className="font-extrabold text-[#0F172A] text-xs mt-1.5 truncate">{pNote.title}</p>
                              {pNote.content && (
                                <p className="text-[11px] text-slate-600 truncate mt-0.5">{pNote.content}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Collapsible Detailed Mission / Task Note Creator (Spider-Man & Avengers Tactical Bar) */}
        <div className="rounded-2xl border border-[#FECACA] bg-[#FFF5F5] overflow-hidden transition-all shadow-xs">
          <div
            onClick={() => setIsFormExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-[#FEE2E2]/60 transition-colors min-h-[74px]"
          >
            <div className="w-16 bg-gradient-to-b from-[#DC2626] via-[#991B1B] to-[#1E3A8A] flex items-center justify-center shrink-0">
              <SpiderManMaskSVG size={35} />
            </div>
            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h2 className="font-extrabold text-[15px] text-[#0F172A] leading-snug truncate">
                  {editingNoteId
                    ? `🔧 กำลังแก้ไขข้อมูลภารกิจ: ${formTitle || "-"}`
                    : "🕷️🦾🛡️⚡👊🔮 เพิ่มโน้ตช่วยเตือนงานสำคัญ / บันทึกภารกิจที่ต้องติดตาม (แบบละเอียด)"}
                </h2>
                <p className="text-xs text-[#7F1D1D] font-medium mt-0.5 truncate">
                  คลิกเพื่อเปิดแผงควบคุม กำหนดระดับความเร่งด่วน วันครบกำหนด ผู้เกี่ยวข้อง รายการเช็คลิสต์ และเลือกฮีโร่ทั้ง 6 ตัวละคร
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#B91C1C] text-[#FEF08A]">
                  {isFormExpanded ? "ยุบซ่อนแผงควบคุม" : "+ กดเพื่อจดโน้ตใหม่"}
                </span>
                <div className="w-8 h-8 rounded-full bg-white text-[#991B1B] border border-[#FCA5A5] flex items-center justify-center">
                  {isFormExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isFormExpanded && (
            <form
              onSubmit={handleSaveNote}
              className="p-5 space-y-4 text-xs bg-[#FFFBFB] border-t border-[#FECACA]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-6">
                  <label className="block font-extrabold text-[#0F172A] mb-1">
                    หัวข้อโน้ต / ภารกิจสำคัญที่ต้องติดตาม <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="เช่น ติดตามเอกสารสัญญาจ้างก่อสร้างฐานราก กจ.5 / เตือนประชุมเร่งรัดงาน..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-bold text-sm text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#0F172A] mb-1">หมวดหมู่ภารกิจ</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-bold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#0F172A] mb-1">วันที่ต้องการให้เตือน / กำหนดเสร็จ</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-bold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-7">
                  <label className="block font-extrabold text-[#0F172A] mb-1">
                    รายละเอียดโน้ต / บันทึกช่วยจำของ Admin
                  </label>
                  <textarea
                    rows={3}
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="พิมพ์รายละเอียดที่ต้องการจดจำ เช่น ประเด็นที่สั่งการ ปัญหาที่ต้องตามต่อ หรือเบอร์ติดต่อ..."
                    className="w-full p-3.5 rounded-xl bg-white border border-slate-300 font-semibold text-[#0F172A] leading-relaxed focus:outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div className="lg:col-span-5 space-y-2">
                  <label className="block font-extrabold text-[#0F172A]">
                    รายการเช็คลิสต์ย่อย (สำหรับติ๊กเช็คความคืบหน้าทีละข้อ)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCheckItemText}
                      onChange={(e) => setNewCheckItemText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddChecklistItemInForm();
                        }
                      }}
                      placeholder="พิมพ์รายการย่อย แล้วกด + เพิ่ม..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItemInForm}
                      className="px-3.5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-bold border-0 cursor-pointer shrink-0"
                    >
                      + เพิ่มข้อ
                    </button>
                  </div>

                  {formChecklist.length > 0 && (
                    <div className="max-h-[95px] overflow-y-auto space-y-1 bg-white p-2 rounded-xl border border-slate-200">
                      {formChecklist.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-1 rounded bg-slate-50"
                        >
                          <span className="font-semibold text-[#0F172A] truncate">
                            {idx + 1}. {item.text}
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormChecklist((prev) => prev.filter((c) => c.id !== item.id))}
                            className="text-rose-500 hover:text-rose-700 bg-transparent border-0 cursor-pointer"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#0F172A] mb-1">ผู้เกี่ยวข้อง / ผู้ที่ต้องตามงานด้วย</label>
                  <input
                    type="text"
                    list="admin-related-people"
                    value={formRelatedPerson}
                    onChange={(e) => setFormRelatedPerson(e.target.value)}
                    placeholder="เช่น นฤเบศ / สิริวัชญ์ / เตือนตัวเอง"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 font-semibold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  />
                  <datalist id="admin-related-people">
                    {RELATED_PEOPLE_SUGGESTIONS.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>

                <div className="lg:col-span-2">
                  <label className="block font-extrabold text-[#0F172A] mb-1">หมายเลข WBS (ถ้ามี)</label>
                  <input
                    type="text"
                    value={formRelatedWbs}
                    onChange={(e) => setFormRelatedWbs(e.target.value)}
                    placeholder="เช่น I-69-I-KCI..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 font-semibold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#0F172A] mb-1">ระดับความสำคัญ</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormPriority("urgent")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "urgent"
                          ? "bg-[#B91C1C] text-white border-[#B91C1C]"
                          : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      🔥 ด่วนมาก
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("important")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "important"
                          ? "bg-[#D97706] text-white border-[#D97706]"
                          : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      ⭐ สำคัญ
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("normal")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "normal"
                          ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                          : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      ทั่วไป
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <label className="block font-extrabold text-[#0F172A] mb-1">
                    เลือกฮีโร่ประจำการ์ด (6 ตัวละคร) & ปักหมุด
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-slate-300">
                    <div className="flex flex-wrap items-center gap-1">
                      {HERO_THEME_OPTIONS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormColorTheme(c.id)}
                          title={c.fullLabel}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white ${c.pillBg} border cursor-pointer transition-transform ${
                            formColorTheme === c.id
                              ? "scale-105 border-slate-900 ring-2 ring-amber-400"
                              : "border-white opacity-55 hover:opacity-90"
                          }`}
                        >
                          {c.shortLabel}
                        </button>
                      ))}
                    </div>
                    <label className="inline-flex items-center gap-1 font-extrabold text-[#991B1B] cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={formIsPinned}
                        onChange={(e) => setFormIsPinned(e.target.checked)}
                        className="rounded text-[#B91C1C]"
                      />
                      📌
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
                {editingNoteId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setIsFormExpanded(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-300 cursor-pointer"
                  >
                    ยกเลิกการแก้ไข
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B91C1C] via-[#6B2169] to-[#1D4ED8] hover:opacity-95 text-white font-extrabold border-0 cursor-pointer transition-all"
                >
                  <Save size={15} />
                  {editingNoteId ? "บันทึกการแก้ไขภารกิจ" : "บันทึกโน้ตช่วยเตือนนี้"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 4. FILTER & SEARCH BAR */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 shadow-xs">
          {/* Status / Priority Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: `ทั้งหมด (${notes.length})` },
                { id: "PERSONAL", label: `🔮 โน้ตส่วนตัวของฉัน (${stats.personalCount})` },
                { id: "PINNED", label: `🦾 ปักหมุด (${stats.pinnedCount})` },
                { id: "URGENT", label: `⚡ งานด่วน (${stats.urgentCount})` },
                { id: "DUE_SOON", label: `🛡️ ถึงกำหนด/เลยกำหนด (${stats.dueOrOverdueCount})` },
                { id: "COMPLETED", label: `👊 เสร็จแล้ว (${stats.completedCount})` },
              ] as { id: typeof filterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                  filterTab === tab.id
                    ? "bg-gradient-to-r from-[#B91C1C] via-[#6B2169] to-[#1E3A8A] text-white border-transparent"
                    : "bg-[#EEF2F6] text-[#334155] border-transparent hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category Dropdown & Search */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="ALL">ทุกหมวดหมู่ภารกิจ</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative min-w-[250px] flex-1 sm:flex-initial">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาหัวข้อโน้ต, ชื่อคน, WBS..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5. AVENGERS 6-HERO NOTES GRID */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs font-bold text-[#1E3A8A] flex flex-col items-center gap-3">
            <CaptainAmericaShieldSVG size={42} />
            <span>กำลังโหลดฐานข้อมูลสมุดโน้ตช่วยเตือนของ Admin...</span>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <IronManHelmetSVG size={34} />
              <CaptainAmericaShieldSVG size={36} />
              <SpiderManMaskSVG size={34} />
              <ThorMjolnirSVG size={34} />
              <HulkGammaSVG size={34} />
              <DoctorStrangeEyeSVG size={34} />
            </div>
            <h3 className="text-base font-extrabold text-[#0F172A]">ยังไม่มีโน้ตภารกิจในหมวดหมู่นี้</h3>
            <p className="text-xs text-slate-500">
              กดปุ่ม <strong className="text-[#B91C1C]">&quot;+ จดโน้ต / เพิ่มภารกิจสำคัญใหม่&quot;</strong> ด้านบน หรือพิมพ์ในแถบโน้ตส่วนตัวได้เลยครับ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredNotes.map((note) => {
              const isCompleted = note.status === "completed";
              const hero = getHeroArmorTheme(note.colorTheme || "purple", isCompleted);
              const dueInfo = getDueStatus(note.dueDate, note.status);
              const doneChecks = (note.checklist || []).filter((c) => c.done).length;
              const totalChecks = (note.checklist || []).length;

              return (
                <div
                  key={note.id}
                  className={`rounded-2xl border ${hero.cardBorder} ${hero.cardBg} overflow-hidden flex flex-col justify-between transition-all shadow-xs`}
                >
                  <div>
                    {/* Top Metallic Hero Strip */}
                    <div className={`h-1.5 w-full ${hero.topArmorStrip}`} />

                    <div className="flex items-stretch border-b border-black/5">
                      <div className={`w-2 ${hero.leftAccentStrip} shrink-0`} />
                      <div className="flex-1 p-4 pb-3 space-y-2">
                        {/* Hero Emblem & Category Badges Row */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <div className="w-7 h-7 rounded-lg bg-white border border-black/10 flex items-center justify-center shrink-0 shadow-2xs">
                              {hero.heroIcon}
                            </div>
                            {note.priority === "urgent" && !isCompleted && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#B91C1C] text-[#FEF08A]">
                                🔥 ด่วนมาก
                              </span>
                            )}
                            {note.priority === "important" && !isCompleted && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#D97706] text-white">
                                ⭐ สำคัญ
                              </span>
                            )}
                            <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${hero.headerBadge}`}>
                              {note.category}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-mono font-extrabold text-slate-500 hidden sm:inline">
                              {hero.heroCode}
                            </span>
                            {/* Pin Button */}
                            <button
                              type="button"
                              onClick={() => handleTogglePin(note.id)}
                              title={note.isPinned ? "ยกเลิกปักหมุด" : "ปักหมุดไว้บนสุด"}
                              className={`p-1.5 rounded-xl border cursor-pointer transition-all ${
                                note.isPinned
                                  ? "bg-[#B91C1C] text-[#FEF08A] border-[#F59E0B]"
                                  : "bg-white text-slate-400 hover:text-[#B91C1C] border-slate-200"
                              }`}
                            >
                              <Pin size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Note Title (Crisp Deep Navy #0F172A) */}
                        <h3
                          className={`text-base font-extrabold leading-snug ${
                            isCompleted ? "line-through text-slate-400" : "text-[#0F172A]"
                          }`}
                        >
                          {note.title}
                        </h3>

                        {/* Meta tags: Related Person, WBS, Due Date */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
                          {note.relatedPerson && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white font-bold text-[#0F172A] border border-slate-200">
                              <User size={12} className={hero.accentText} />
                              {note.relatedPerson}
                            </span>
                          )}
                          {note.relatedWbs && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white font-mono font-extrabold text-[#1D4ED8] border border-blue-200">
                              {note.relatedWbs}
                            </span>
                          )}
                          {note.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-extrabold border ${dueInfo.badgeClass}`}
                            >
                              <Calendar size={12} />
                              {dueInfo.label}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Note Body Content & Checklist */}
                    <div className="p-4 space-y-3 text-xs">
                      {note.content && (
                        <div className="p-3 rounded-xl bg-white border border-black/5 text-[#1E293B] font-medium whitespace-pre-line leading-relaxed">
                          {note.content}
                        </div>
                      )}

                      {/* Sub-Checklist */}
                      {totalChecks > 0 && (
                        <div className="p-3 rounded-xl bg-white border border-black/5 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#334155]">
                            <span className="flex items-center gap-1.5">
                              <Crosshair size={13} className="text-[#1D4ED8]" />
                              รายการเช็คลิสต์ภารกิจ
                            </span>
                            <span className={doneChecks === totalChecks ? "text-[#059669]" : "text-[#B91C1C]"}>
                              สำเร็จ {doneChecks}/{totalChecks} ข้อ
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {note.checklist.map((chk) => (
                              <div
                                key={chk.id}
                                onClick={() => handleToggleChecklistItemOnCard(note.id, chk.id)}
                                className="flex items-start gap-2 cursor-pointer select-none group"
                              >
                                <div className="pt-0.5 shrink-0">
                                  {chk.done ? (
                                    <CheckSquare size={15} className="text-[#059669]" />
                                  ) : (
                                    <Square size={15} className="text-slate-400 group-hover:text-[#B91C1C]" />
                                  )}
                                </div>
                                <span
                                  className={`text-xs font-semibold leading-snug ${
                                    chk.done ? "line-through text-slate-400" : "text-[#0F172A]"
                                  }`}
                                >
                                  {chk.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Status Switcher & Edit/Delete */}
                  <div className="px-4 py-3 bg-white/90 border-t border-black/5 flex flex-wrap items-center justify-between gap-2">
                    {/* Quick Status Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "pending")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "pending"
                            ? "bg-[#D97706] text-white border-[#D97706]"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        รอทำ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "in_progress")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "in_progress"
                            ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        กำลังติดตาม
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "completed")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "completed"
                            ? "bg-[#15803D] text-white border-[#15803D]"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-emerald-50"
                        }`}
                      >
                        ✓ เสร็จแล้ว
                      </button>
                    </div>

                    {/* Edit & Delete Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(note)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        <Edit3 size={12} /> แก้ไข
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note)}
                        className="p-1.5 rounded-lg bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 cursor-pointer transition-colors"
                        title="ลบโน้ตนี้"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
