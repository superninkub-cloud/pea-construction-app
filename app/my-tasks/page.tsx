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
  Flame,
  Cpu,
  Zap,
  Crosshair,
  Radio,
  Shield,
} from "lucide-react";

type NotePriority = "urgent" | "important" | "normal";
type NoteStatus = "pending" | "in_progress" | "completed";
// 4 Hero Armor Themes (Backward-compatible keys: purple=IronMan, blue=CaptainAmerica, orange=SpiderMan, green=JarvisShield)
type NoteColorTheme = "purple" | "blue" | "green" | "orange";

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

// ============================================================================
// CUSTOM MARVEL HERO EMBLEM SVGs (IRON MAN • CAPTAIN AMERICA • SPIDER-MAN)
// ============================================================================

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
    {/* Outer Red Ring */}
    <circle cx="32" cy="32" r="28" fill="url(#capRed)" stroke="#E2E8F0" strokeWidth="2" />
    {/* Silver/White Ring */}
    <circle cx="32" cy="32" r="21.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
    {/* Inner Red Ring */}
    <circle cx="32" cy="32" r="15.5" fill="url(#capRed)" />
    {/* Center Cobalt Blue Circle */}
    <circle cx="32" cy="32" r="10.5" fill="url(#capBlue)" stroke="#E2E8F0" strokeWidth="1.2" />
    {/* 5-Point White Star */}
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

// 3. Spider-Man Mask & Web SVG (Iron Spider Gold/Red/Blue Accent)
const SpiderManMaskSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Head Base */}
    <path
      d="M32 6C19 6 12 16 12 29C12 43 21 57 32 58C43 57 52 43 52 29C52 16 45 6 32 6Z"
      fill="url(#spideyRed)"
      stroke="#1E3A8A"
      strokeWidth="2.2"
    />
    {/* Subtle Web Lines */}
    <path d="M32 6V58M12 29H52M17 14L47 46M47 14L17 46" stroke="#7F1D1D" strokeWidth="1.1" strokeOpacity="0.65" />
    <ellipse cx="32" cy="30" rx="12" ry="15" stroke="#7F1D1D" strokeWidth="1.1" strokeOpacity="0.6" />
    {/* Left Spider Eye (Bold Black Rim + White Lens) */}
    <path
      d="M16 25C17 19 24 21 29 29C25 34 16 33 16 25Z"
      fill="#FFFFFF"
      stroke="#0F172A"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    {/* Right Spider Eye */}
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

// 4. Arc Reactor SVG
const ArcReactorSVG = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="22" stroke="#7DD3FC" strokeWidth="2" strokeDasharray="6 4" />
    <circle cx="32" cy="32" r="15" fill="#0284C7" stroke="#E0F2FE" strokeWidth="2" />
    <polygon points="32,46 19,24 45,24" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="32" cy="31" r="5" fill="#FFFFFF" />
  </svg>
);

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
    colorTheme: "purple",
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
  const [quickPersonalColor, setQuickPersonalColor] = useState<NoteColorTheme>("purple");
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

  // Avengers Trinity Card Theme (Eye-Friendly Daylight Pastels + Hero Emblem + Crisp Navy Typography)
  const getHeroArmorTheme = (theme: NoteColorTheme, isCompleted: boolean) => {
    if (isCompleted) {
      return {
        heroCode: "S.H.I.E.L.D. • ARCHIVED",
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
      case "purple": // IRON MAN (Mark LXXXV Crimson & Gold)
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
      case "blue": // CAPTAIN AMERICA (Vibranium Shield Cobalt Blue & Star Red)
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
      case "orange": // SPIDER-MAN (Iron Spider Scarlet Red, Web Navy & Gold)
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
      case "green": // J.A.R.V.I.S. / AVENGERS VERIFIED (Emerald Tactical)
        return {
          heroCode: "J.A.R.V.I.S. • TACTICAL",
          heroIcon: <ArcReactorSVG size={23} />,
          cardBg: "bg-[#ECFDF5]",
          cardBorder: "border-[#A7F3D0] hover:border-[#059669]",
          topArmorStrip: "bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981]",
          leftAccentStrip: "bg-[#059669]",
          headerBadge: "bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7]",
          accentText: "text-[#047857]",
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
            <div className="flex items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF5F5] border border-[#FECACA] flex items-center justify-center">
                <IronManHelmetSVG size={38} />
              </div>
              <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center">
                <CaptainAmericaShieldSVG size={44} />
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center">
                <SpiderManMaskSVG size={38} />
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-[#1E3A8A] text-[#FEF08A]">
              AVENGERS PROTOCOL • ADMIN ONLY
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
      <TopBar title="โปรแกรมช่วยเตือนงานสำคัญ & สมุดโน้ตส่วนตัว (AVENGERS TRINITY • ADMIN)" />

      {/* AVENGERS TRINITY COMMAND HEADER (IRON MAN • CAPTAIN AMERICA • SPIDER-MAN) */}
      <header className="bg-gradient-to-r from-[#450A0A] via-[#0F172A] to-[#172554] border-b-2 border-[#F59E0B] px-6 py-3.5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
          {/* Trio Hero Badges: Iron Man + Captain America Shield + Spider-Man */}
          <div className="flex items-center -space-x-2 shrink-0">
            <div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#991B1B] to-[#450A0A] border-2 border-[#FBBF24] flex items-center justify-center shadow-md z-10"
              title="Iron Man (Mark LXXXV)"
            >
              <IronManHelmetSVG size={34} />
            </div>
            <div
              className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#0F172A] border-2 border-white flex items-center justify-center shadow-lg z-20"
              title="Captain America (Vibranium Shield)"
            >
              <CaptainAmericaShieldSVG size={36} />
            </div>
            <div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#1E3A8A] border-2 border-[#38BDF8] flex items-center justify-center shadow-md z-10"
              title="Spider-Man (Iron Spider)"
            >
              <SpiderManMaskSVG size={34} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black tracking-wider bg-[#7F1D1D] text-[#FDE047] border border-[#F59E0B]/60">
                🦾 IRON MAN
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black tracking-wider bg-[#1E3A8A] text-white border border-sky-300/50">
                🛡️ CAPTAIN AMERICA
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black tracking-wider bg-[#991B1B] text-sky-200 border border-red-400/50">
                🕷️ SPIDER-MAN
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-950 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                <Radio size={11} className="text-emerald-400" />
                ADMIN ONLY
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2 flex-wrap">
              <span>โปรแกรมช่วยเตือนงานสำคัญ & สมุดจดโน้ตส่วนตัว Admin</span>
              <span className="text-xs font-extrabold text-[#FBBF24]">(AVENGERS TRINITY EDITION)</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              รวมพลัง 3 ฮีโร่บนโทนสี Daylight ถนอมสายตา • อ่านง่าย คมชัด สำหรับจดโน้ตและติดตามงานสำคัญของหัวหน้างาน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-sky-400/30 flex items-center gap-2 text-xs font-bold text-sky-200">
            <ArcReactorSVG size={19} />
            <span>{isSyncing ? "กำลังซิงค์ข้อมูล..." : "J.A.R.V.I.S. บันทึกอัตโนมัติ"}</span>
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#1D4ED8] hover:opacity-95 text-white text-xs md:text-sm font-extrabold border border-[#FBBF24] cursor-pointer transition-all shadow-sm"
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

        {/* 1. HERO TELEMETRY KPI CARDS (Iron Man • Spider-Man • Captain America • J.A.R.V.I.S.) */}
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

          {/* Card 2: SPIDER-MAN (Peter Tingle / Spidey-Sense) = งานเร่งด่วน */}
          <div
            onClick={() => setFilterTab(filterTab === "URGENT" ? "ALL" : "URGENT")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "URGENT"
                ? "border-[#EA580C] bg-[#FEF3C7] ring-2 ring-[#EA580C]/20"
                : "border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7]/80"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#DC2626] via-[#B91C1C] to-[#1E3A8A] flex items-center justify-center shrink-0">
              <SpiderManMaskSVG size={35} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#9A3412]">SPIDEY-SENSE • งานเร่งด่วน</span>
                <span className="text-[9.5px] font-mono font-bold text-[#C2410C] bg-white px-1.5 py-0.2 rounded border border-[#FDE68A]">
                  ALERT!
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.urgentCount}</span>
                <span className="text-xs font-bold text-[#9A3412]">รายการต้องเร่งรัด</span>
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

          {/* Card 4: J.A.R.V.I.S. Arc Reactor = ติดตามเสร็จสิ้นแล้ว */}
          <div
            onClick={() => setFilterTab(filterTab === "COMPLETED" ? "ALL" : "COMPLETED")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "COMPLETED"
                ? "border-[#059669] bg-[#D1FAE5] ring-2 ring-[#059669]/20"
                : "border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5]/80"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#059669] to-[#047857] flex items-center justify-center shrink-0">
              <ArcReactorSVG size={35} />
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[#065F46]">AVENGERS • เสร็จสิ้นแล้ว</span>
                <span className="text-[9.5px] font-mono font-bold text-[#047857] bg-white px-1.5 py-0.2 rounded border border-[#A7F3D0]">
                  CLEARED
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.completedCount}</span>
                <span className="text-xs font-bold text-[#047857]">/ {stats.total} โน้ตทั้งหมด</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">คลิกเพื่อดูประวัติภารกิจที่เคลียร์เสร็จแล้ว</p>
            </div>
          </div>
        </div>

        {/* 2. แถบโน้ตส่วนตัวของฉัน (AVENGERS PERSONAL LOG - Eye-Friendly Shield Blue & Web Red Accents) */}
        <div className="rounded-2xl border border-[#93C5FD] bg-[#DBEAFE]/75 overflow-hidden transition-all shadow-xs">
          <div
            onClick={() => setIsPersonalBarExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-[#BFDBFE]/60 transition-colors min-h-[76px]"
          >
            {/* Left Captain America Shield + Spider Web Accent */}
            <div className="w-16 bg-gradient-to-b from-[#1E3A8A] via-[#1D4ED8] to-[#991B1B] flex items-center justify-center shrink-0">
              <CaptainAmericaShieldSVG size={36} />
            </div>

            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-[#1E3A8A] text-white">
                    AVENGERS PERSONAL LOG
                  </span>
                  <h2 className="font-extrabold text-[15px] md:text-base text-[#0F172A] leading-snug">
                    🛡️🕷️🦾 แถบโน้ตส่วนตัวของฉัน (สมุดจดบันทึกด่วน & กันลืมส่วนตัว Admin)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#B91C1C] text-[#FEF08A]">
                    {stats.personalCount} โน้ตส่วนตัว
                  </span>
                </div>
                <p className="text-xs text-[#1E3A8A] font-semibold mt-0.5 truncate">
                  กระดานจดบันทึกด่วนของกัปตัน • เลือกแต่งสีการ์ดตามฮีโร่ที่ชอบได้ (Iron Man / Captain America / Spider-Man)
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
                      ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                      : "bg-white text-[#1E3A8A] border-[#93C5FD] hover:bg-[#EFF6FF]"
                  }`}
                >
                  {filterTab === "PERSONAL" ? "⚡ กำลังแสดงเฉพาะโน้ตส่วนตัว" : "ดูเฉพาะโน้ตส่วนตัว"}
                </button>
                <div className="w-8 h-8 rounded-full bg-white text-[#1E3A8A] flex items-center justify-center border border-[#93C5FD]">
                  {isPersonalBarExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isPersonalBarExpanded && (
            <div className="p-4 md:p-5 bg-[#EFF6FF] border-t border-[#BFDBFE] grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              {/* Left 5 cols: Freeform Instant Scratchpad */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#BFDBFE] p-3.5 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#1E3A8A] flex items-center gap-1.5 text-xs">
                    <Cpu size={14} className="text-[#2563EB]" />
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
                  className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#93C5FD] font-semibold text-[#0F172A] placeholder:text-slate-400 leading-relaxed focus:outline-none focus:bg-white focus:border-[#1D4ED8] resize-y"
                />

                <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                  <span>🔒 S.H.I.E.L.D. ENCRYPTED • เห็นเฉพาะคุณ (Admin)</span>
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
                      className="font-extrabold text-[#B91C1C] hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      ⚡ แปลงเป็นการ์ดโน้ตส่วนตัว →
                    </button>
                  )}
                </div>
              </div>

              {/* Right 7 cols: Quick Personal Note Adder + Hero Theme Picker */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#BFDBFE] p-3.5 flex flex-col justify-between space-y-3">
                <form onSubmit={handleQuickAddPersonalNote} className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-extrabold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <Zap size={14} className="text-[#D97706]" />
                      เพิ่มการ์ดโน้ตส่วนตัวของฉันแบบรวดเร็ว (เลือกฮีโร่ประจำการ์ดได้)
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Hero Selector Pills */}
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: "purple", label: "🦾 Iron Man", activeBg: "bg-[#B91C1C] text-white border-[#B91C1C]" },
                            { id: "blue", label: "🛡️ Cap", activeBg: "bg-[#1D4ED8] text-white border-[#1D4ED8]" },
                            { id: "orange", label: "🕷️ Spidey", activeBg: "bg-[#EA580C] text-white border-[#EA580C]" },
                            { id: "green", label: "⚡ Jarvis", activeBg: "bg-[#059669] text-white border-[#059669]" },
                          ] as { id: NoteColorTheme; label: string; activeBg: string }[]
                        ).map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => setQuickPersonalColor(h.id)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border cursor-pointer transition-all ${
                              quickPersonalColor === h.id
                                ? h.activeBg
                                : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                            }`}
                          >
                            {h.label}
                          </button>
                        ))}
                      </div>
                      <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#991B1B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={quickPersonalPin}
                          onChange={(e) => setQuickPersonalPin(e.target.checked)}
                          className="rounded text-[#B91C1C]"
                        />
                        📌 ปักหมุด
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={quickPersonalTitle}
                      onChange={(e) => setQuickPersonalTitle(e.target.value)}
                      placeholder="หัวข้อโน้ตส่วนตัว เช่น เรื่องที่ต้องทำพรุ่งนี้ / กันลืม..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-300 font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                    />
                    <input
                      type="text"
                      value={quickPersonalContent}
                      onChange={(e) => setQuickPersonalContent(e.target.value)}
                      placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-300 font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#B91C1C] to-[#1D4ED8] hover:opacity-95 text-white font-extrabold border-0 cursor-pointer transition-all whitespace-nowrap"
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
                        className="text-[11px] font-extrabold text-[#1D4ED8] hover:underline bg-transparent border-0 cursor-pointer"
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
                      {stats.personalNotesList.slice(0, 6).map((pNote) => (
                        <div
                          key={pNote.id}
                          onClick={() => openEditForm(pNote)}
                          className="min-w-[200px] max-w-[240px] p-2.5 rounded-xl bg-[#FFF5F5] hover:bg-[#FEE2E2]/70 border border-[#FECACA] cursor-pointer transition-all shrink-0 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9.5px] font-extrabold text-[#991B1B] bg-white px-2 py-0.5 rounded-full border border-[#FCA5A5]">
                                ⚡ โน้ตส่วนตัว
                              </span>
                              {pNote.isPinned && <Pin size={11} className="text-[#B91C1C]" />}
                            </div>
                            <p className="font-extrabold text-[#0F172A] text-xs mt-1.5 truncate">{pNote.title}</p>
                            {pNote.content && (
                              <p className="text-[11px] text-slate-600 truncate mt-0.5">{pNote.content}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Collapsible Detailed Mission / Task Note Creator (Spider-Man & Iron Man Tactical Bar) */}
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
                    : "🕷️🦾🛡️ เพิ่มโน้ตช่วยเตือนงานสำคัญ / บันทึกภารกิจที่ต้องติดตาม (แบบละเอียด)"}
                </h2>
                <p className="text-xs text-[#7F1D1D] font-medium mt-0.5 truncate">
                  คลิกเพื่อเปิดแผงควบคุม กำหนดระดับความเร่งด่วน วันครบกำหนด ผู้เกี่ยวข้อง รายการเช็คลิสต์ และเลือกฮีโร่ประจำการ์ด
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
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

                <div>
                  <label className="block font-extrabold text-[#0F172A] mb-1">หมายเลข WBS / อ้างอิง (ถ้ามี)</label>
                  <input
                    type="text"
                    value={formRelatedWbs}
                    onChange={(e) => setFormRelatedWbs(e.target.value)}
                    placeholder="เช่น I-69-I-KCI02.19.3907"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 font-semibold text-[#0F172A] focus:outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div>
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

                <div>
                  <label className="block font-extrabold text-[#0F172A] mb-1">เลือกฮีโร่ประจำการ์ด & ปักหมุด</label>
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-slate-300">
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "purple", label: "🦾 Iron Man", bg: "bg-[#B91C1C]" },
                          { id: "blue", label: "🛡️ Cap", bg: "bg-[#1D4ED8]" },
                          { id: "orange", label: "🕷️ Spidey", bg: "bg-[#EA580C]" },
                          { id: "green", label: "⚡ Jarvis", bg: "bg-[#059669]" },
                        ] as { id: NoteColorTheme; label: string; bg: string }[]
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormColorTheme(c.id)}
                          title={c.label}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white ${c.bg} border cursor-pointer transition-transform ${
                            formColorTheme === c.id
                              ? "scale-105 border-slate-900 ring-2 ring-amber-400"
                              : "border-white opacity-60"
                          }`}
                        >
                          {c.label}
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
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B91C1C] to-[#1D4ED8] hover:opacity-95 text-white font-extrabold border-0 cursor-pointer transition-all"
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
                { id: "PERSONAL", label: `🛡️ โน้ตส่วนตัวของฉัน (${stats.personalCount})` },
                { id: "PINNED", label: `🦾 ปักหมุด (${stats.pinnedCount})` },
                { id: "URGENT", label: `🕷️ งานด่วน (${stats.urgentCount})` },
                { id: "DUE_SOON", label: `⏰ ถึงกำหนด/เลยกำหนด (${stats.dueOrOverdueCount})` },
                { id: "COMPLETED", label: `✓ เสร็จแล้ว (${stats.completedCount})` },
              ] as { id: typeof filterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                  filterTab === tab.id
                    ? "bg-gradient-to-r from-[#B91C1C] to-[#1E3A8A] text-white border-transparent"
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

        {/* 5. AVENGERS TRINITY NOTES GRID (Each card carries its Hero Emblem: Iron Man / Captain America / Spider-Man / Jarvis) */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs font-bold text-[#1E3A8A] flex flex-col items-center gap-3">
            <CaptainAmericaShieldSVG size={42} />
            <span>กำลังโหลดฐานข้อมูลสมุดโน้ตช่วยเตือนของ Admin...</span>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <div className="flex items-center justify-center gap-2">
              <IronManHelmetSVG size={36} />
              <CaptainAmericaShieldSVG size={40} />
              <SpiderManMaskSVG size={36} />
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
                            ? "bg-[#059669] text-white border-[#059669]"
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
