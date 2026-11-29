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
  ShieldAlert,
  Sparkles,
  FileText,
  User,
  ChevronDown,
  ChevronRight,
  Flame,
  StickyNote,
  Cpu,
  Zap,
  Crosshair,
  Radio,
} from "lucide-react";

type NotePriority = "urgent" | "important" | "normal";
type NoteStatus = "pending" | "in_progress" | "completed";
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

// Custom Iron Man Helmet & Arc Reactor SVGs
const IronManHelmetSVG = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Outer Red Armor */}
    <path
      d="M16 14C16 8.5 23 5 32 5C41 5 48 8.5 48 14L52 34C52 46 43 57 32 59C21 57 12 46 12 34L16 14Z"
      fill="url(#crimsonGrad)"
      stroke="#F59E0B"
      strokeWidth="2.5"
    />
    {/* Gold Faceplate */}
    <path
      d="M21 15H43L46 31L40 49H24L18 31L21 15Z"
      fill="url(#goldGrad)"
      stroke="#991B1B"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Forehead Crimson Center Crest */}
    <path d="M27 7H37L35 19H29L27 7Z" fill="#991B1B" stroke="#FBBF24" strokeWidth="1.2" />
    {/* Glowing Arc Blue Eyes */}
    <polygon
      points="21,27 29,29 28,32 20,30"
      fill="#38BDF8"
      stroke="#E0F2FE"
      strokeWidth="1"
    />
    <polygon
      points="43,27 35,29 36,32 44,30"
      fill="#38BDF8"
      stroke="#E0F2FE"
      strokeWidth="1"
    />
    {/* Mouth Slit */}
    <path d="M25 43H39L37 45.5H27L25 43Z" fill="#450A0A" />
    <defs>
      <linearGradient id="crimsonGrad" x1="12" y1="5" x2="52" y2="59" gradientUnits="userSpaceOnUse">
        <stop stopColor="#DC2626" />
        <stop offset="0.6" stopColor="#991B1B" />
        <stop offset="1" stopColor="#450A0A" />
      </linearGradient>
      <linearGradient id="goldGrad" x1="18" y1="15" x2="46" y2="49" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE047" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

const ArcReactorSVG = ({ size = 32, pulse = true }: { size?: number; pulse?: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={pulse ? "animate-pulse" : ""}
  >
    <circle cx="32" cy="32" r="28" fill="#082F49" stroke="#38BDF8" strokeWidth="2.5" />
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
      badgeClass: "bg-slate-800 text-slate-300 border-slate-700",
    };
  }

  const today = getTodayIso();
  if (dueDate < today) {
    return {
      label: `เลยกำหนด (${formatThaiDate(dueDate)})`,
      isOverdue: true,
      isDueToday: false,
      badgeClass: "bg-rose-950/90 text-rose-300 border-rose-500/70 shadow-[0_0_10px_rgba(244,63,94,0.25)]",
    };
  }
  if (dueDate === today) {
    return {
      label: `ต้องทำวันนี้ (${formatThaiDate(dueDate)})`,
      isOverdue: false,
      isDueToday: true,
      badgeClass: "bg-amber-950/90 text-amber-300 border-amber-400/80 shadow-[0_0_10px_rgba(245,158,11,0.25)]",
    };
  }

  return {
    label: `กำหนด: ${formatThaiDate(dueDate)}`,
    isOverdue: false,
    isDueToday: false,
    badgeClass: "bg-sky-950/80 text-sky-300 border-sky-500/50",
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
    showToast(`J.A.R.V.I.S.: บันทึกลงใน "โน้ตส่วนตัวของฉัน" เรียบร้อยแล้วครับ`);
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
      showToast(`J.A.R.V.I.S.: อัปเดตข้อมูลภารกิจ "${formTitle.trim()}" เรียบร้อยแล้ว`);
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
      showToast(`J.A.R.V.I.S.: เพิ่มภารกิจช่วยเตือน "${newNote.title}" เข้าสู่ระบบแล้ว`);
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
        ? "J.A.R.V.I.S.: ยืนยันการปิดภารกิจเสร็จสมบูรณ์ ✓"
        : nextStatus === "in_progress"
        ? "J.A.R.V.I.S.: เปลี่ยนสถานะเป็น กำลังติดตามภารกิจ"
        : "J.A.R.V.I.S.: เปลี่ยนสถานะเป็น รอดำเนินการ"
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
    if (!confirm(`ต้องการลบโน้ตภารกิจ "${note.title}" ออกจากฐานข้อมูล J.A.R.V.I.S. ใช่หรือไม่?`)) return;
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

  // Iron Man Armor Theme Variants for Note Cards
  const getIronManArmorTheme = (theme: NoteColorTheme, isCompleted: boolean) => {
    if (isCompleted) {
      return {
        armorName: "MARK I • ARCHIVED",
        cardBg: "bg-[#0F172A]/85",
        cardBorder: "border-slate-700",
        topGlowBar: "bg-slate-600",
        headerBadge: "bg-slate-800 text-slate-400 border border-slate-700",
        accentText: "text-slate-400",
        glowShadow: "",
      };
    }
    switch (theme) {
      case "purple": // Mark LXXXV Crimson & Gold (Main Iron Man Armor)
        return {
          armorName: "MK-85 • CRIMSON GOLD",
          cardBg: "bg-gradient-to-br from-[#1C0A12] via-[#131B2E] to-[#0B1120]",
          cardBorder: "border-[#DC2626]/70 hover:border-[#F59E0B]",
          topGlowBar: "bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-[#DC2626]",
          headerBadge: "bg-[#450A0A]/90 text-[#FDE047] border border-[#F59E0B]/60",
          accentText: "text-[#FBBF24]",
          glowShadow: "shadow-[0_4px_24px_rgba(220,38,38,0.18)]",
        };
      case "blue": // Arc Reactor Cyan HUD
        return {
          armorName: "ARC REACTOR • HUD",
          cardBg: "bg-gradient-to-br from-[#08253E] via-[#0F1B33] to-[#091020]",
          cardBorder: "border-[#00E5FF]/60 hover:border-[#38BDF8]",
          topGlowBar: "bg-gradient-to-r from-[#0284C7] via-[#00E5FF] to-[#0284C7]",
          headerBadge: "bg-[#082F49]/90 text-[#38BDF8] border border-[#00E5FF]/50",
          accentText: "text-[#38BDF8]",
          glowShadow: "shadow-[0_4px_24px_rgba(0,229,255,0.16)]",
        };
      case "orange": // Hulkbuster Solar Gold
        return {
          armorName: "MK-44 • HULKBUSTER GOLD",
          cardBg: "bg-gradient-to-br from-[#271506] via-[#17182B] to-[#0B1120]",
          cardBorder: "border-[#F59E0B]/70 hover:border-[#FDE047]",
          topGlowBar: "bg-gradient-to-r from-[#D97706] via-[#FDE047] to-[#EA580C]",
          headerBadge: "bg-[#451A03]/90 text-[#FDE047] border border-[#F59E0B]/60",
          accentText: "text-[#FBBF24]",
          glowShadow: "shadow-[0_4px_24px_rgba(245,158,11,0.18)]",
        };
      case "green": // J.A.R.V.I.S. Matrix Emerald
        return {
          armorName: "J.A.R.V.I.S. • VERIFIED",
          cardBg: "bg-gradient-to-br from-[#06281E] via-[#0E1E2E] to-[#091020]",
          cardBorder: "border-[#10B981]/60 hover:border-[#34D399]",
          topGlowBar: "bg-gradient-to-r from-[#059669] via-[#34D399] to-[#059669]",
          headerBadge: "bg-[#064E3B]/90 text-[#6EE7B7] border border-[#10B981]/50",
          accentText: "text-[#34D399]",
          glowShadow: "shadow-[0_4px_24px_rgba(16,185,129,0.16)]",
        };
    }
  };

  if (!isRoleChecked) return null;

  // STRICT ADMIN-ONLY ACCESS GUARD (Stark Security Protocol)
  if (userRole !== "admin") {
    return (
      <div className="min-h-screen bg-[#070B14] flex flex-col font-sans text-slate-100">
        <TopBar title="STARK HUD • โปรแกรมช่วยเตือนงานสำคัญ (เฉพาะ Admin)" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-[#0F172A] rounded-3xl border-2 border-red-500/60 p-8 max-w-md w-full text-center space-y-4 shadow-[0_0_40px_rgba(220,38,38,0.25)]">
            <div className="w-20 h-20 rounded-2xl bg-red-950/80 border border-amber-400/60 flex items-center justify-center mx-auto">
              <IronManHelmetSVG size={48} />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-red-900/70 text-amber-300 border border-amber-400/50">
              STARK SECURITY PROTOCOL • LEVEL 10
            </div>
            <h2 className="text-xl font-extrabold text-white">สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              ระบบช่วยเตือนงานสำคัญและสมุดโน้ตส่วนตัว <strong className="text-amber-400">J.A.R.V.I.S. Command Center</strong>{" "}
              อนุญาตให้เข้าถึงเฉพาะผู้บัญชาการ <span className="font-extrabold text-cyan-400">Admin</span> เท่านั้น
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#070B14] flex flex-col font-sans text-slate-100"
      style={{
        backgroundImage: `
          radial-gradient(circle at 15% 10%, rgba(220, 38, 38, 0.14) 0%, transparent 40%),
          radial-gradient(circle at 85% 15%, rgba(0, 229, 255, 0.12) 0%, transparent 45%),
          radial-gradient(circle at 50% 85%, rgba(245, 158, 11, 0.08) 0%, transparent 50%)
        `,
      }}
    >
      <TopBar title="โปรแกรมช่วยเตือนงานสำคัญ & สมุดโน้ตส่วนตัว (STARK HUD • ADMIN)" />

      {/* IRON MAN / J.A.R.V.I.S. COMMAND HEADER */}
      <header className="bg-gradient-to-r from-[#1A080D] via-[#0F172A] to-[#081C2E] border-b-2 border-[#F59E0B]/60 px-6 py-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sticky top-0 z-20 shadow-[0_4px_25px_rgba(0,229,255,0.12)]">
        <div className="flex items-center gap-4">
          {/* Glowing Helmet + Arc Reactor Badge */}
          <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#991B1B] via-[#DC2626] to-[#7F1D1D] p-0.5 border-2 border-[#FBBF24] shadow-[0_0_18px_rgba(245,158,11,0.45)] flex items-center justify-center shrink-0">
            <IronManHelmetSVG size={40} />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#00E5FF] border-2 border-[#0F172A] shadow-[0_0_8px_#00E5FF]" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-widest bg-[#450A0A] text-[#FDE047] border border-[#F59E0B]/70">
                STARK INDUSTRIES • J.A.R.V.I.S. OS
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-wider bg-sky-950 text-[#38BDF8] border border-[#00E5FF]/50 inline-flex items-center gap-1">
                <Radio size={11} className="animate-pulse text-[#00E5FF]" />
                ARC REACTOR ONLINE • ADMIN ONLY
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-black text-white tracking-wide mt-1 flex items-center gap-2 flex-wrap">
              <span>โปรแกรมช่วยเตือนงานสำคัญ & สมุดจดโน้ตติดตามงาน</span>
              <span className="text-xs font-extrabold text-[#FBBF24]">(MARK LXXXV EDITION)</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              ศูนย์บัญชาการโน้ตส่วนตัวของ Admin • ปักหมุดภารกิจเร่งด่วน เช็คลิสต์ติดตามงาน และแจ้งเตือนเป้าหมายสำคัญ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-[#0B1325] border border-[#00E5FF]/40 flex items-center gap-2 text-xs font-bold text-[#38BDF8]">
            <ArcReactorSVG size={20} />
            <span>{isSyncing ? "J.A.R.V.I.S. กำลังซิงค์ข้อมูล..." : "J.A.R.V.I.S. ซิงค์ข้อมูลพร้อมใช้งาน"}</span>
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] via-[#B91C1C] to-[#991B1B] hover:from-[#EF4444] hover:to-[#B91C1C] text-[#FEF08A] text-xs md:text-sm font-black border-2 border-[#F59E0B] shadow-[0_0_16px_rgba(220,38,38,0.5)] cursor-pointer transition-all"
          >
            <Plus size={17} /> จดโน้ต / เพิ่มภารกิจสำคัญใหม่
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-[1600px] mx-auto w-full space-y-5">
        {/* Toast Notification (J.A.R.V.I.S. HUD Alert) */}
        {toastMsg && (
          <div className="px-4 py-3 rounded-2xl bg-gradient-to-r from-[#082F49] via-[#0C4A6E] to-[#082F49] border-2 border-[#00E5FF] text-[#E0F2FE] text-xs font-extrabold flex items-center justify-between shadow-[0_0_20px_rgba(0,229,255,0.3)]">
            <span className="flex items-center gap-2.5">
              <ArcReactorSVG size={20} />
              <span>{toastMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-sky-300 hover:text-white bg-transparent border-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* 1. STARK HUD TELEMETRY KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: Crimson & Gold = โน้ตปักหมุด / ติดตามพิเศษ */}
          <div
            onClick={() => setFilterTab(filterTab === "PINNED" ? "ALL" : "PINNED")}
            className={`rounded-2xl border-2 overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "PINNED"
                ? "border-[#FDE047] bg-gradient-to-br from-[#3B0A11] to-[#1A0D18] shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                : "border-[#DC2626]/70 bg-gradient-to-br from-[#26080D] to-[#111827] hover:border-[#F59E0B]"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border-r border-[#F59E0B]/50 text-[#FDE047] flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-[#FDE047] bg-[#450A0A] flex items-center justify-center shadow-[0_0_10px_rgba(253,224,71,0.4)]">
                <Pin size={19} />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-wider text-[#FBBF24]">PINNED TARGETS • ปักหมุด</span>
                <span className="text-[9px] font-mono text-red-400">MK-85</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-white">{stats.pinnedCount}</span>
                <span className="text-xs font-bold text-amber-200/90">ภารกิจที่ปักหมุดไว้</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                จากภารกิจที่กำลังติดตามทั้งหมด {stats.activeCount} งาน
              </p>
            </div>
          </div>

          {/* Card 2: Solar Gold / Orange = งานเร่งด่วน (Urgent) */}
          <div
            onClick={() => setFilterTab(filterTab === "URGENT" ? "ALL" : "URGENT")}
            className={`rounded-2xl border-2 overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "URGENT"
                ? "border-[#FDE047] bg-gradient-to-br from-[#451A03] to-[#1E140B] shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                : "border-[#F59E0B]/70 bg-gradient-to-br from-[#2B1204] to-[#111827] hover:border-[#FDE047]"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#EA580C] to-[#9A3412] border-r border-[#FDE047]/40 text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-[#FDE047] bg-[#451A03] flex items-center justify-center">
                <Flame size={20} className="text-[#FDE047]" />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-wider text-[#FDE047]">CRITICAL • งานเร่งด่วน</span>
                <span className="text-[9px] font-mono text-amber-400">PRIORITY 1</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-white">{stats.urgentCount}</span>
                <span className="text-xs font-bold text-amber-300">รายการต้องเร่งรัด</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">คลิกเพื่อกรองเฉพาะภารกิจด่วนที่สุด</p>
            </div>
          </div>

          {/* Card 3: Arc Reactor Cyan = ถึงกำหนดวันนี้ / เลยกำหนด */}
          <div
            onClick={() => setFilterTab(filterTab === "DUE_SOON" ? "ALL" : "DUE_SOON")}
            className={`rounded-2xl border-2 overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "DUE_SOON"
                ? "border-[#00E5FF] bg-gradient-to-br from-[#083344] to-[#0F172A] shadow-[0_0_20px_rgba(0,229,255,0.35)]"
                : "border-[#0284C7]/70 bg-gradient-to-br from-[#072235] to-[#111827] hover:border-[#00E5FF]"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#0284C7] to-[#075985] border-r border-[#00E5FF]/40 text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-[#7DD3FC] bg-[#082F49] flex items-center justify-center shadow-[0_0_10px_rgba(0,229,255,0.4)]">
                <Clock size={20} className="text-[#38BDF8]" />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-wider text-[#38BDF8]">
                  TIME ALERT • ถึงกำหนด/เลยกำหนด
                </span>
                <span className="text-[9px] font-mono text-cyan-400">HUD TIMER</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-white">{stats.dueOrOverdueCount}</span>
                <span className="text-xs font-bold text-sky-300">รายการที่ต้องจัดการ</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">J.A.R.V.I.S. แจ้งเตือนตามกำหนดส่งงาน</p>
            </div>
          </div>

          {/* Card 4: Emerald Matrix = ติดตามเสร็จสิ้นแล้ว */}
          <div
            onClick={() => setFilterTab(filterTab === "COMPLETED" ? "ALL" : "COMPLETED")}
            className={`rounded-2xl border-2 overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "COMPLETED"
                ? "border-[#34D399] bg-gradient-to-br from-[#064E3B] to-[#0F172A] shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                : "border-[#059669]/70 bg-gradient-to-br from-[#05261F] to-[#111827] hover:border-[#34D399]"
            }`}
          >
            <div className="w-16 bg-gradient-to-b from-[#059669] to-[#065F46] border-r border-[#34D399]/40 text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-[#6EE7B7] bg-[#064E3B] flex items-center justify-center">
                <CheckCircle2 size={21} className="text-[#34D399]" />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-wider text-[#34D399]">MISSION COMPLETE • เสร็จแล้ว</span>
                <span className="text-[9px] font-mono text-emerald-400">VERIFIED</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-white">{stats.completedCount}</span>
                <span className="text-xs font-bold text-emerald-300">/ {stats.total} โน้ตทั้งหมด</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">คลิกเพื่อดูประวัติภารกิจที่เคลียร์เสร็จแล้ว</p>
            </div>
          </div>
        </div>

        {/* 2. แถบโน้ตส่วนตัวของฉัน (STARK PERSONAL HUD & ARC REACTOR SCRATCHPAD) */}
        <div className="rounded-2xl border-2 border-[#00E5FF]/60 bg-gradient-to-r from-[#091526] via-[#0D1E36] to-[#1A0B12] overflow-hidden transition-all shadow-[0_0_28px_rgba(0,229,255,0.14)]">
          <div
            onClick={() => setIsPersonalBarExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-white/5 transition-colors min-h-[76px]"
          >
            {/* Left Arc Reactor Core */}
            <div className="w-16 bg-gradient-to-b from-[#082F49] via-[#0369A1] to-[#082F49] border-r border-[#00E5FF]/50 flex items-center justify-center shrink-0">
              <ArcReactorSVG size={38} />
            </div>

            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-black tracking-widest bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/50">
                    J.A.R.V.I.S. PERSONAL LOG
                  </span>
                  <h2 className="font-black text-[15px] md:text-base text-white leading-snug">
                    ⚡ แถบโน้ตส่วนตัวของฉัน (STARK PERSONAL HUD & สมุดจดบันทึกด่วน)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-[#FDE047] border border-[#F59E0B]">
                    {stats.personalCount} โน้ตส่วนตัว
                  </span>
                </div>
                <p className="text-xs text-sky-200/80 font-medium mt-0.5 truncate">
                  หน้าจอ HUD บันทึกความจำส่วนตัวของ Admin • พิมพ์ทดข้อความด่วนพร้อมระบบ Auto-Sync ทุกตัวอักษร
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
                      ? "bg-[#00E5FF] text-[#082F49] border-white shadow-[0_0_12px_#00E5FF]"
                      : "bg-[#082F49] text-[#38BDF8] border-[#00E5FF]/60 hover:bg-[#0C4A6E]"
                  }`}
                >
                  {filterTab === "PERSONAL" ? "⚡ กำลังแสดงเฉพาะโน้ตส่วนตัว" : "ดูเฉพาะโน้ตส่วนตัว"}
                </button>
                <div className="w-8 h-8 rounded-full bg-[#082F49] border border-[#00E5FF]/50 text-[#38BDF8] flex items-center justify-center">
                  {isPersonalBarExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isPersonalBarExpanded && (
            <div className="p-4 md:p-5 bg-[#080F1E]/95 border-t border-[#00E5FF]/30 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              {/* Left 5 cols: J.A.R.V.I.S. Hologram Scratchpad */}
              <div className="lg:col-span-5 bg-[#0B162C] rounded-2xl border border-[#00E5FF]/50 p-3.5 flex flex-col justify-between space-y-2.5 shadow-[inset_0_0_20px_rgba(0,229,255,0.06)]">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#38BDF8] flex items-center gap-1.5 text-xs">
                    <Cpu size={14} className="text-[#00E5FF]" />
                    กระดานโฮโลแกรมจดโน้ตด่วน (พิมพ์ทิ้งไว้ได้เลย บันทึกอัตโนมัติ)
                  </span>
                  {scratchpadText && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("ต้องการล้างข้อความในกระดานโฮโลแกรมใช่หรือไม่?")) {
                          handleUpdateScratchpad("");
                        }
                      }}
                      className="text-[11px] font-bold text-rose-400 hover:text-rose-300 bg-transparent border-0 cursor-pointer"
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
                  className="w-full p-3 rounded-xl bg-[#050B16] border border-[#0284C7]/70 font-semibold text-[#E0F2FE] placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-[#00E5FF] focus:shadow-[0_0_12px_rgba(0,229,255,0.25)] resize-y"
                />

                <div className="flex items-center justify-between text-[10.5px] text-sky-300/80">
                  <span>🔒 STARK ENCRYPTED • เห็นเฉพาะคุณ (Admin)</span>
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
                          colorTheme: "blue",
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
                        showToast("J.A.R.V.I.S.: แปลงข้อความจากกระดานโฮโลแกรมเป็นการ์ดโน้ตส่วนตัวเรียบร้อยแล้ว");
                      }}
                      className="font-extrabold text-[#FBBF24] hover:text-[#FDE047] hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      ⚡ แปลงเป็นการ์ดโน้ตส่วนตัว →
                    </button>
                  )}
                </div>
              </div>

              {/* Right 7 cols: Quick Personal Note Adder + Recent Personal Notes Strip */}
              <div className="lg:col-span-7 bg-[#0B162C] rounded-2xl border border-[#F59E0B]/50 p-3.5 flex flex-col justify-between space-y-3 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]">
                <form onSubmit={handleQuickAddPersonalNote} className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-extrabold text-[#FDE047] flex items-center gap-1.5 text-xs">
                      <Zap size={14} className="text-[#F59E0B]" />
                      บันทึกการ์ดโน้ตส่วนตัวของฉันแบบด่วน (Quick Stark Memo)
                    </span>
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-1.5">
                        {(
                          [
                            { id: "purple", bg: "bg-[#DC2626]", title: "เกราะแดง-ทอง Mark 85" },
                            { id: "blue", bg: "bg-[#00E5FF]", title: "ฟ้า Arc Reactor" },
                            { id: "orange", bg: "bg-[#F59E0B]", title: "ทอง Hulkbuster" },
                            { id: "green", bg: "bg-[#10B981]", title: "เขียว J.A.R.V.I.S." },
                          ] as { id: NoteColorTheme; bg: string; title: string }[]
                        ).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            title={c.title}
                            onClick={() => setQuickPersonalColor(c.id)}
                            className={`w-4 h-4 rounded-full ${c.bg} border cursor-pointer transition-transform ${
                              quickPersonalColor === c.id
                                ? "scale-125 border-white ring-2 ring-[#FDE047]"
                                : "border-slate-700 opacity-75"
                            }`}
                          />
                        ))}
                      </div>
                      <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FDE047] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={quickPersonalPin}
                          onChange={(e) => setQuickPersonalPin(e.target.checked)}
                          className="rounded text-[#DC2626]"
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
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#050B16] border border-slate-700 font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
                    />
                    <input
                      type="text"
                      value={quickPersonalContent}
                      onChange={(e) => setQuickPersonalContent(e.target.value)}
                      placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#050B16] border border-slate-700 font-medium text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#991B1B] hover:from-[#EF4444] hover:to-[#B91C1C] text-[#FDE047] font-black border border-[#F59E0B] cursor-pointer transition-all whitespace-nowrap shadow-[0_0_10px_rgba(220,38,38,0.4)]"
                    >
                      + บันทึกโน้ต
                    </button>
                  </div>
                </form>

                {/* Mini Horizontal Strip of Personal Notes */}
                <div className="pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-400">
                      รายการโน้ตส่วนตัวล่าสุดในคลังข้อมูล ({stats.personalCount} รายการ)
                    </span>
                    {stats.personalCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setFilterTab((prev) => (prev === "PERSONAL" ? "ALL" : "PERSONAL"))}
                        className="text-[11px] font-extrabold text-[#38BDF8] hover:underline bg-transparent border-0 cursor-pointer"
                      >
                        {filterTab === "PERSONAL" ? "แสดงโน้ตทุกหมวดหมู่" : "กรองดูเฉพาะโน้ตส่วนตัวทั้งหมด →"}
                      </button>
                    )}
                  </div>

                  {stats.personalNotesList.length === 0 ? (
                    <div className="py-2.5 px-3 rounded-xl bg-[#050B16] border border-dashed border-slate-700 text-center text-[11px] text-slate-400">
                      ยังไม่มีการ์ดโน้ตในหมวดส่วนตัว • พิมพ์ด้านบนแล้วกด <strong className="text-[#FDE047]">+ บันทึกโน้ต</strong> ได้เลยครับ
                    </div>
                  ) : (
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {stats.personalNotesList.slice(0, 6).map((pNote) => (
                        <div
                          key={pNote.id}
                          onClick={() => openEditForm(pNote)}
                          className="min-w-[200px] max-w-[240px] p-2.5 rounded-xl bg-gradient-to-br from-[#260910] to-[#0F172A] hover:from-[#3B0A11] border border-[#F59E0B]/50 cursor-pointer transition-all shrink-0 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9.5px] font-extrabold text-[#FDE047] bg-[#450A0A] px-2 py-0.5 rounded-full border border-[#F59E0B]/50">
                                ⚡ โน้ตส่วนตัว
                              </span>
                              {pNote.isPinned && <Pin size={11} className="text-[#FDE047]" />}
                            </div>
                            <p className="font-extrabold text-white text-xs mt-1.5 truncate">{pNote.title}</p>
                            {pNote.content && (
                              <p className="text-[11px] text-slate-300 truncate mt-0.5">{pNote.content}</p>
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

        {/* 3. Collapsible Detailed Mission / Task Note Creator (MARK LXXXV ARMOR CONSOLE) */}
        <div className="rounded-2xl border-2 border-[#DC2626]/70 bg-gradient-to-r from-[#24080D] via-[#131B2E] to-[#1F0B10] overflow-hidden transition-all shadow-[0_0_24px_rgba(220,38,38,0.15)]">
          <div
            onClick={() => setIsFormExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-white/5 transition-colors min-h-[72px]"
          >
            <div className="w-16 bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border-r border-[#F59E0B]/50 text-[#FDE047] flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-[#FDE047] bg-[#450A0A] flex items-center justify-center">
                <Crosshair size={20} />
              </div>
            </div>
            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h2 className="font-black text-[15px] text-white leading-snug truncate">
                  {editingNoteId
                    ? `🔧 กำลังแก้ไขข้อมูลภารกิจ: ${formTitle || "-"}`
                    : "🛡️ เพิ่มโน้ตช่วยเตือนงานสำคัญ / บันทึกภารกิจที่ต้องติดตาม (แบบละเอียด)"}
                </h2>
                <p className="text-xs text-amber-200/80 font-medium mt-0.5 truncate">
                  คลิกเพื่อเปิดแผงควบคุม กำหนดระดับความเร่งด่วน วันครบกำหนด ผู้เกี่ยวข้อง และรายการเช็คลิสต์ย่อย
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-gradient-to-r from-[#DC2626] to-[#991B1B] text-[#FDE047] border border-[#F59E0B]">
                  {isFormExpanded ? "ยุบซ่อนแผงควบคุม" : "+ กดเพื่อจดโน้ตใหม่"}
                </span>
                <div className="w-8 h-8 rounded-full bg-[#450A0A] border border-[#F59E0B]/60 text-[#FDE047] flex items-center justify-center">
                  {isFormExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isFormExpanded && (
            <form
              onSubmit={handleSaveNote}
              className="p-5 space-y-4 text-xs bg-[#0A1120] border-t border-[#F59E0B]/40"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-6">
                  <label className="block font-extrabold text-[#FDE047] mb-1">
                    หัวข้อโน้ต / ภารกิจสำคัญที่ต้องติดตาม <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="เช่น ติดตามเอกสารสัญญาจ้างก่อสร้างฐานราก กจ.5 / เตือนประชุมเร่งรัดงาน..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050B16] border border-slate-700 font-bold text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#FDE047] mb-1">หมวดหมู่ภารกิจ</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050B16] border border-slate-700 font-bold text-white focus:outline-none focus:border-[#00E5FF]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#FDE047] mb-1">วันที่ต้องการให้เตือน / กำหนดเสร็จ</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050B16] border border-slate-700 font-bold text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-7">
                  <label className="block font-extrabold text-[#38BDF8] mb-1">
                    รายละเอียดโน้ต / บันทึกช่วยจำของ Admin
                  </label>
                  <textarea
                    rows={3}
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="พิมพ์รายละเอียดที่ต้องการจดจำ เช่น ประเด็นที่สั่งการ ปัญหาที่ต้องตามต่อ หรือเบอร์ติดต่อ..."
                    className="w-full p-3.5 rounded-xl bg-[#050B16] border border-slate-700 font-semibold text-slate-100 placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <div className="lg:col-span-5 space-y-2">
                  <label className="block font-extrabold text-[#38BDF8]">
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
                      className="flex-1 px-3 py-2 rounded-xl bg-[#050B16] border border-slate-700 font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItemInForm}
                      className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold border border-[#00E5FF]/60 cursor-pointer shrink-0"
                    >
                      + เพิ่มข้อ
                    </button>
                  </div>

                  {formChecklist.length > 0 && (
                    <div className="max-h-[95px] overflow-y-auto space-y-1 bg-[#050B16] p-2 rounded-xl border border-slate-700">
                      {formChecklist.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-800"
                        >
                          <span className="font-semibold text-slate-200 truncate">
                            {idx + 1}. {item.text}
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormChecklist((prev) => prev.filter((c) => c.id !== item.id))}
                            className="text-rose-400 hover:text-rose-300 bg-transparent border-0 cursor-pointer"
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
                  <label className="block font-extrabold text-slate-300 mb-1">ผู้เกี่ยวข้อง / ผู้ที่ต้องตามงานด้วย</label>
                  <input
                    type="text"
                    list="admin-related-people"
                    value={formRelatedPerson}
                    onChange={(e) => setFormRelatedPerson(e.target.value)}
                    placeholder="เช่น นฤเบศ / สิริวัชญ์ / เตือนตัวเอง"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#050B16] border border-slate-700 font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                  <datalist id="admin-related-people">
                    {RELATED_PEOPLE_SUGGESTIONS.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block font-extrabold text-slate-300 mb-1">หมายเลข WBS / อ้างอิง (ถ้ามี)</label>
                  <input
                    type="text"
                    value={formRelatedWbs}
                    onChange={(e) => setFormRelatedWbs(e.target.value)}
                    placeholder="เช่น I-69-I-KCI02.19.3907"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#050B16] border border-slate-700 font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <div>
                  <label className="block font-extrabold text-slate-300 mb-1">ระดับความสำคัญ</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormPriority("urgent")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "urgent"
                          ? "bg-rose-600 text-white border-amber-400"
                          : "bg-[#050B16] text-slate-400 border-slate-700"
                      }`}
                    >
                      🔥 ด่วนมาก
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("important")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "important"
                          ? "bg-[#EA580C] text-white border-amber-300"
                          : "bg-[#050B16] text-slate-400 border-slate-700"
                      }`}
                    >
                      ⭐ สำคัญ
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("normal")}
                      className={`py-2 rounded-xl font-extrabold text-xs border cursor-pointer transition-colors ${
                        formPriority === "normal"
                          ? "bg-[#0284C7] text-white border-[#00E5FF]"
                          : "bg-[#050B16] text-slate-400 border-slate-700"
                      }`}
                    >
                      ทั่วไป
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-extrabold text-slate-300 mb-1">โทนชุดเกราะการ์ด & การปักหมุด</label>
                  <div className="flex items-center justify-between gap-2 bg-[#050B16] px-3 py-1.5 rounded-xl border border-slate-700">
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: "purple", bg: "bg-[#DC2626]", label: "เกราะแดง-ทอง Mark 85" },
                          { id: "blue", bg: "bg-[#00E5FF]", label: "ฟ้า Arc Reactor" },
                          { id: "orange", bg: "bg-[#F59E0B]", label: "ทอง Hulkbuster" },
                          { id: "green", bg: "bg-[#10B981]", label: "เขียว J.A.R.V.I.S." },
                        ] as { id: NoteColorTheme; bg: string; label: string }[]
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormColorTheme(c.id)}
                          title={c.label}
                          className={`w-6 h-6 rounded-full ${c.bg} border-2 cursor-pointer transition-transform ${
                            formColorTheme === c.id
                              ? "scale-115 border-white ring-2 ring-[#FDE047]"
                              : "border-slate-800 opacity-75"
                          }`}
                        />
                      ))}
                    </div>
                    <label className="inline-flex items-center gap-1.5 font-extrabold text-[#FDE047] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsPinned}
                        onChange={(e) => setFormIsPinned(e.target.checked)}
                        className="rounded text-[#DC2626]"
                      />
                      📌 ปักหมุดบนสุด
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-end gap-2">
                {editingNoteId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setIsFormExpanded(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-600 cursor-pointer"
                  >
                    ยกเลิกการแก้ไข
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#991B1B] hover:from-[#EF4444] hover:to-[#B91C1C] text-[#FDE047] font-black border-2 border-[#F59E0B] shadow-[0_0_15px_rgba(220,38,38,0.45)] cursor-pointer transition-all"
                >
                  <Save size={15} />
                  {editingNoteId ? "บันทึกการแก้ไขภารกิจ" : "บันทึกโน้ตช่วยเตือนนี้"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 4. STARK HUD FILTER & SEARCH BAR */}
        <div className="bg-[#0D1526] rounded-2xl border border-slate-700/90 p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 shadow-md">
          {/* Status / Priority Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: `ทั้งหมด (${notes.length})` },
                { id: "PERSONAL", label: `⚡ โน้ตส่วนตัวของฉัน (${stats.personalCount})` },
                { id: "PINNED", label: `📌 ปักหมุด (${stats.pinnedCount})` },
                { id: "URGENT", label: `🔥 งานด่วน (${stats.urgentCount})` },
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
                    ? "bg-gradient-to-r from-[#DC2626] to-[#991B1B] text-[#FDE047] border-[#F59E0B] shadow-[0_0_12px_rgba(220,38,38,0.45)]"
                    : "bg-[#152036] text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white"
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
              className="px-3.5 py-2 rounded-xl border border-slate-700 bg-[#070D19] text-xs font-bold text-[#38BDF8] focus:outline-none focus:border-[#00E5FF]"
            >
              <option value="ALL">ทุกหมวดหมู่ภารกิจ</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="relative min-w-[250px] flex-1 sm:flex-initial">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#38BDF8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาหัวข้อโน้ต, ชื่อคน, WBS..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-700 bg-[#070D19] text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white bg-transparent border-0 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5. IRON MAN HUD NOTES GRID */}
        {isLoading ? (
          <div className="bg-[#0D1526] rounded-2xl border border-[#00E5FF]/40 p-12 text-center text-xs font-bold text-[#38BDF8] flex flex-col items-center gap-3">
            <ArcReactorSVG size={42} />
            <span>J.A.R.V.I.S. กำลังโหลดฐานข้อมูลสมุดโน้ตช่วยเตือนของ Admin...</span>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="bg-[#0D1526] rounded-2xl border-2 border-dashed border-slate-700 p-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#1A0A10] border border-[#F59E0B]/50 flex items-center justify-center mx-auto">
              <IronManHelmetSVG size={38} />
            </div>
            <h3 className="text-base font-extrabold text-white">ยังไม่มีโน้ตภารกิจในหมวดหมู่นี้</h3>
            <p className="text-xs text-slate-400">
              กดปุ่ม <strong className="text-[#FDE047]">&quot;+ จดโน้ต / เพิ่มภารกิจสำคัญใหม่&quot;</strong> ด้านบน หรือพิมพ์ในแถบโน้ตส่วนตัวได้เลยครับ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredNotes.map((note) => {
              const isCompleted = note.status === "completed";
              const armor = getIronManArmorTheme(note.colorTheme || "purple", isCompleted);
              const dueInfo = getDueStatus(note.dueDate, note.status);
              const doneChecks = (note.checklist || []).filter((c) => c.done).length;
              const totalChecks = (note.checklist || []).length;

              return (
                <div
                  key={note.id}
                  className={`rounded-2xl border-2 ${armor.cardBorder} ${armor.cardBg} ${armor.glowShadow} overflow-hidden flex flex-col justify-between transition-all`}
                >
                  <div>
                    {/* Top Metallic Armor Energy Strip */}
                    <div className={`h-1.5 w-full ${armor.topGlowBar}`} />

                    <div className="p-4 pb-3 space-y-2.5 border-b border-white/10">
                      {/* Armor Code & Badges Row */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {note.priority === "urgent" && !isCompleted && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-gradient-to-r from-[#DC2626] to-[#991B1B] text-[#FDE047] border border-[#F59E0B] shadow-[0_0_8px_rgba(220,38,38,0.5)]">
                              🔥 ด่วนมาก
                            </span>
                          )}
                          {note.priority === "important" && !isCompleted && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-[#EA580C] text-white border border-amber-300">
                              ⭐ สำคัญ
                            </span>
                          )}
                          <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${armor.headerBadge}`}>
                            {note.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono font-bold text-slate-400 hidden sm:inline">
                            {armor.armorName}
                          </span>
                          {/* Pin Button */}
                          <button
                            type="button"
                            onClick={() => handleTogglePin(note.id)}
                            title={note.isPinned ? "ยกเลิกปักหมุด" : "ปักหมุดไว้บนสุด"}
                            className={`p-1.5 rounded-xl border cursor-pointer transition-all ${
                              note.isPinned
                                ? "bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-[#FDE047] border-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                                : "bg-slate-900/80 text-slate-500 hover:text-[#FDE047] border-slate-700"
                            }`}
                          >
                            <Pin size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Note Title */}
                      <h3
                        className={`text-base font-black leading-snug ${
                          isCompleted ? "line-through text-slate-500" : "text-white"
                        }`}
                      >
                        {note.title}
                      </h3>

                      {/* Meta tags: Related Person, WBS, Due Date */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
                        {note.relatedPerson && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#050B16]/90 font-bold text-slate-200 border border-slate-700">
                            <User size={12} className={armor.accentText} />
                            {note.relatedPerson}
                          </span>
                        )}
                        {note.relatedWbs && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#082F49] font-mono font-extrabold text-[#38BDF8] border border-[#00E5FF]/50">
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

                    {/* Note Body Content & Checklist */}
                    <div className="p-4 space-y-3 text-xs">
                      {note.content && (
                        <div className="p-3 rounded-xl bg-[#050B16]/85 border border-white/10 text-slate-200 font-medium whitespace-pre-line leading-relaxed">
                          {note.content}
                        </div>
                      )}

                      {/* Sub-Checklist */}
                      {totalChecks > 0 && (
                        <div className="p-3 rounded-xl bg-[#050B16]/90 border border-[#00E5FF]/30 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <Crosshair size={13} className="text-[#00E5FF]" />
                              รายการเช็คลิสต์ภารกิจ
                            </span>
                            <span className={doneChecks === totalChecks ? "text-[#34D399]" : "text-[#38BDF8]"}>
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
                                    <CheckSquare size={15} className="text-[#34D399]" />
                                  ) : (
                                    <Square size={15} className="text-slate-500 group-hover:text-[#00E5FF]" />
                                  )}
                                </div>
                                <span
                                  className={`text-xs font-semibold leading-snug ${
                                    chk.done ? "line-through text-slate-500" : "text-slate-100"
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
                  <div className="px-4 py-3 bg-[#050B16]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    {/* Quick Status Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "pending")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "pending"
                            ? "bg-amber-500 text-slate-950 border-amber-300"
                            : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
                        }`}
                      >
                        รอทำ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "in_progress")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "in_progress"
                            ? "bg-[#0284C7] text-white border-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.4)]"
                            : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
                        }`}
                      >
                        กำลังติดตาม
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "completed")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "completed"
                            ? "bg-[#059669] text-white border-[#34D399]"
                            : "bg-slate-900 text-slate-400 border-slate-700 hover:text-emerald-300"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#152238] hover:bg-[#1E3A5F] text-[#38BDF8] border border-[#00E5FF]/40 text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        <Edit3 size={12} /> แก้ไข
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note)}
                        className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 cursor-pointer transition-colors"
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
