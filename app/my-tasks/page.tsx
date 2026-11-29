"use client";

import React, { useState, useEffect, useMemo } from "react";
import TopBar from "../components/TopBar";
import { supabase } from "../../lib/supabaseClient";
import {
  Bell,
  Pin,
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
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
  Tag,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Flame,
  StickyNote,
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
      badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
    };
  }

  const today = getTodayIso();
  if (dueDate < today) {
    return {
      label: `เลยกำหนด (${formatThaiDate(dueDate)})`,
      isOverdue: true,
      isDueToday: false,
      badgeClass: "bg-rose-100 text-rose-700 border-rose-300",
    };
  }
  if (dueDate === today) {
    return {
      label: `ต้องทำวันนี้ (${formatThaiDate(dueDate)})`,
      isOverdue: false,
      isDueToday: true,
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    };
  }

  return {
    label: `กำหนด: ${formatThaiDate(dueDate)}`,
    isOverdue: false,
    isDueToday: false,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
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
    showToast(`บันทึกลงใน "โน้ตส่วนตัวของฉัน" เรียบร้อยแล้ว`);
  };

  const loadNotes = async () => {
    setIsLoading(true);
    try {
      // 1. Check Supabase row stored under projects.wbs === ADMIN_PERSONAL_NOTES_2026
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

      // 2. Fallback to localStorage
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

      // 3. Initial Default Notes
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

    // Also include any pending checklist text user typed but didn't press +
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
      showToast(`บันทึกการแก้ไขโน้ต "${formTitle.trim()}" เรียบร้อยแล้ว`);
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
      showToast(`เพิ่มโน้ตช่วยเตือน "${newNote.title}" เรียบร้อยแล้ว`);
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
        ? "ทำเครื่องหมายว่าดำเนินการเสร็จสิ้นแล้ว ✓"
        : nextStatus === "in_progress"
        ? "อัปเดตสถานะเป็น กำลังติดตาม/ดำเนินการ"
        : "อัปเดตสถานะเป็น รอดำเนินการ"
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
    if (!confirm(`ต้องการลบโน้ต "${note.title}" ออกจากรายการช่วยเตือนใช่หรือไม่?`)) return;
    const nextNotes = notes.filter((n) => n.id !== note.id);
    await persistNotes(nextNotes);
    if (editingNoteId === note.id) {
      resetForm();
      setIsFormExpanded(false);
    }
    showToast(`ลบโน้ต "${note.title}" เรียบร้อยแล้ว`);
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

  // Filtered and Sorted Notes (Pinned first, then Urgent, then by Due Date / UpdatedAt)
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
        // Completed notes go to bottom unless viewing COMPLETED tab
        if (a.status === "completed" && b.status !== "completed") return 1;
        if (a.status !== "completed" && b.status === "completed") return -1;
        // Pinned notes first
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        // Urgent notes next
        const prioRank = { urgent: 0, important: 1, normal: 2 };
        if (prioRank[a.priority] !== prioRank[b.priority]) {
          return prioRank[a.priority] - prioRank[b.priority];
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, selectedCategory, filterTab, searchQuery]);

  // Card Theme Styling Helper (Microsoft 365 Clean UI 4-color system)
  const getThemeClasses = (theme: NoteColorTheme, isCompleted: boolean) => {
    if (isCompleted) {
      return {
        cardBg: "bg-[#F8FAFC]",
        cardBorder: "border-slate-200",
        leftStrip: "bg-slate-400",
        headerBadge: "bg-slate-200 text-slate-700",
        accentText: "text-slate-600",
      };
    }
    switch (theme) {
      case "purple":
        return {
          cardBg: "bg-[#F8F1F8]",
          cardBorder: "border-[#E2CBE2]",
          leftStrip: "bg-[#6B2169]",
          headerBadge: "bg-[#F3E8F3] text-[#6B2169] border border-[#D5B3D5]",
          accentText: "text-[#6B2169]",
        };
      case "blue":
        return {
          cardBg: "bg-[#EAF3FF]",
          cardBorder: "border-[#BFDBFE]",
          leftStrip: "bg-[#1D4ED8]",
          headerBadge: "bg-white text-[#1D4ED8] border border-[#93C5FD]",
          accentText: "text-[#1D4ED8]",
        };
      case "green":
        return {
          cardBg: "bg-[#EAFBF0]",
          cardBorder: "border-[#BBF7D0]",
          leftStrip: "bg-[#16A34A]",
          headerBadge: "bg-white text-[#15803D] border border-[#86EFAC]",
          accentText: "text-[#15803D]",
        };
      case "orange":
        return {
          cardBg: "bg-[#FFF4E5]",
          cardBorder: "border-[#FED7AA]",
          leftStrip: "bg-[#EA580C]",
          headerBadge: "bg-white text-[#9A3412] border border-[#FDBA74]",
          accentText: "text-[#9A3412]",
        };
    }
  };

  if (!isRoleChecked) return null;

  // STRICT ADMIN-ONLY ACCESS GUARD
  if (userRole !== "admin") {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans">
        <TopBar title="โปรแกรมช่วยเตือนงานสำคัญ (เฉพาะ Admin)" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[#F8F1F8] text-[#6B2169] border border-[#E2CBE2] flex items-center justify-center mx-auto">
              <ShieldAlert size={34} />
            </div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              โปรแกรมช่วยเตือนงานสำคัญและสมุดจดโน้ตติดตามงานส่วนตัวนี้ เปิดให้เข้าถึงและใช้งานได้เฉพาะบัญชี{" "}
              <span className="font-extrabold text-[#6B2169]">Admin</span> เท่านั้น
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans text-[#0F172A]">
      <TopBar title="โปรแกรมช่วยเตือนงานสำคัญ & สมุดโน้ตติดตามงาน (Admin)" />

      {/* Page Header - Microsoft 365 Clean Style with PEA Purple (#6B2169) */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#6B2169] text-white flex items-center justify-center shrink-0">
            <Bell size={25} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg md:text-xl font-extrabold text-[#0F172A] tracking-tight">
                โปรแกรมช่วยเตือนงานสำคัญ & สมุดจดโน้ตติดตามงาน
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#F3E8F3] text-[#6B2169] border border-[#E2CBE2]">
                🔒 ส่วนตัวเฉพาะ Admin
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ใช้จดโน้ตกันลืม ปักหมุดงานเร่งด่วน เช็คลิสต์รายการที่ต้องติดตาม และแจ้งเตือนกำหนดส่งงานสำคัญของหัวหน้างาน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-slate-500">
            {isSyncing ? "กำลังบันทึกอัตโนมัติ..." : "✅ บันทึกข้อมูลอัตโนมัติ"}
          </span>
          <button
            type="button"
            onClick={() => {
              if (isFormExpanded && !editingNoteId) {
                setIsFormExpanded(false);
              } else {
                openCreateForm();
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6B2169] hover:bg-[#581A56] text-white text-xs md:text-sm font-extrabold border-0 cursor-pointer transition-colors"
          >
            <Plus size={17} /> จดโน้ต / เพิ่มงานเตือนสำคัญใหม่
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 max-w-[1600px] mx-auto w-full space-y-5">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="px-4 py-3 rounded-2xl bg-[#15803D] text-white text-xs font-bold flex items-center justify-between shadow-xs">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              {toastMsg}
            </span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-white/80 hover:text-white bg-transparent border-0 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* 1. KPI Summary Cards (4 Standard Category Colors: Purple, Orange, Blue, Green) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Purple: ปักหมุด / กำลังติดตาม */}
          <div
            onClick={() => setFilterTab(filterTab === "PINNED" ? "ALL" : "PINNED")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "PINNED"
                ? "border-[#6B2169] bg-[#F3E8F3] ring-2 ring-[#6B2169]/20"
                : "border-[#E2CBE2] bg-[#F8F1F8] hover:bg-[#F3E8F3]"
            }`}
          >
            <div className="w-16 bg-[#6B2169] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <Pin size={19} />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <span className="text-[11px] font-bold text-[#6B2169] block">โน้ตปักหมุด / ติดตามพิเศษ</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#0F172A]">{stats.pinnedCount}</span>
                <span className="text-xs font-bold text-slate-600">รายการที่ปักหมุดไว้</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                จากโน้ตที่กำลังติดตามทั้งหมด {stats.activeCount} งาน
              </p>
            </div>
          </div>

          {/* Orange: งานด่วนที่สุด */}
          <div
            onClick={() => setFilterTab(filterTab === "URGENT" ? "ALL" : "URGENT")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "URGENT"
                ? "border-[#EA580C] bg-[#FFEDD5] ring-2 ring-[#EA580C]/20"
                : "border-[#FED7AA] bg-[#FFF4E5] hover:bg-[#FFEDD5]"
            }`}
          >
            <div className="w-16 bg-[#EA580C] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <Flame size={20} />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <span className="text-[11px] font-bold text-[#9A3412] block">งานเร่งด่วน (Urgent)</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#7C2D12]">{stats.urgentCount}</span>
                <span className="text-xs font-bold text-[#9A3412]">รายการต้องเร่งรัด</span>
              </div>
              <p className="text-[11px] text-[#9A3412] mt-0.5 truncate">คลิกเพื่อกรองเฉพาะโน้ตงานด่วนที่สุด</p>
            </div>
          </div>

          {/* Blue: ครบกำหนดวันนี้ / เลยกำหนด */}
          <div
            onClick={() => setFilterTab(filterTab === "DUE_SOON" ? "ALL" : "DUE_SOON")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "DUE_SOON"
                ? "border-[#1D4ED8] bg-[#DCEBFE] ring-2 ring-[#1D4ED8]/20"
                : "border-[#BFDBFE] bg-[#EAF3FF] hover:bg-[#DCEBFE]"
            }`}
          >
            <div className="w-16 bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <Clock size={20} />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <span className="text-[11px] font-bold text-[#1E3A8A] block">ถึงกำหนดวันนี้ / เลยกำหนด</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#1E3A8A]">{stats.dueOrOverdueCount}</span>
                <span className="text-xs font-bold text-[#1D4ED8]">รายการที่ต้องจัดการ</span>
              </div>
              <p className="text-[11px] text-[#1E3A8A] mt-0.5 truncate">ระบบช่วยเตือนตามวันที่กำหนดเสร็จ</p>
            </div>
          </div>

          {/* Green: ดำเนินการเสร็จสิ้นแล้ว */}
          <div
            onClick={() => setFilterTab(filterTab === "COMPLETED" ? "ALL" : "COMPLETED")}
            className={`rounded-2xl border overflow-hidden flex items-stretch cursor-pointer transition-all ${
              filterTab === "COMPLETED"
                ? "border-[#16A34A] bg-[#DCFCE7] ring-2 ring-[#16A34A]/20"
                : "border-[#BBF7D0] bg-[#EAFBF0] hover:bg-[#DCFCE7]"
            }`}
          >
            <div className="w-16 bg-[#16A34A] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <CheckCircle2 size={21} />
              </div>
            </div>
            <div className="p-3.5 flex-1 min-w-0">
              <span className="text-[11px] font-bold text-[#15803D] block">ติดตามเสร็จสิ้นแล้ว</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-[#14532D]">{stats.completedCount}</span>
                <span className="text-xs font-bold text-[#15803D]">/ {stats.total} โน้ตทั้งหมด</span>
              </div>
              <p className="text-[11px] text-[#166534] mt-0.5 truncate">คลิกเพื่อดูประวัติโน้ตที่เคลียร์เสร็จแล้ว</p>
            </div>
          </div>
        </div>

        {/* 2. แถบโน้ตส่วนตัวของฉัน (Dedicated Personal Notes & Quick Scratchpad Bar for Admin) */}
        <div className="rounded-2xl border border-[#E2CBE2] bg-[#F8F1F8] overflow-hidden transition-all">
          <div
            onClick={() => setIsPersonalBarExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-[#F3E8F3] transition-colors min-h-[74px]"
          >
            <div className="w-16 bg-[#6B2169] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <FileText size={20} />
              </div>
            </div>
            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-extrabold text-[15px] text-[#0F172A] leading-snug">
                    📝 แถบโน้ตส่วนตัวของฉัน (สมุดจดบันทึกด่วน & กันลืมส่วนตัว Admin)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#6B2169] text-white">
                    {stats.personalCount} โน้ตส่วนตัว
                  </span>
                </div>
                <p className="text-xs text-[#4A154B] font-medium mt-0.5 truncate">
                  พื้นที่จดโน้ตส่วนตัวด่วนและกระดานทดข้อความกันลืมของ Admin (บันทึกอัตโนมัติทุกตัวอักษร)
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFilterTab((prev) => (prev === "PERSONAL" ? "ALL" : "PERSONAL"));
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition-colors ${
                    filterTab === "PERSONAL"
                      ? "bg-[#6B2169] text-white border-[#6B2169]"
                      : "bg-white text-[#6B2169] border-[#D5B3D5] hover:bg-[#F3E8F3]"
                  }`}
                >
                  {filterTab === "PERSONAL" ? "กำลังแสดงเฉพาะโน้ตส่วนตัว" : "ดูเฉพาะโน้ตส่วนตัว"}
                </button>
                <div className="w-8 h-8 rounded-full bg-[#E2CBE2] text-[#4A154B] flex items-center justify-center">
                  {isPersonalBarExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isPersonalBarExpanded && (
            <div className="p-4 md:p-5 bg-[#FCF9FC] border-t border-[#E2CBE2] grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              {/* Left 5 cols: Freeform Instant Scratchpad (กระดานจดโน้ตด่วน บันทึกทันทีที่พิมพ์) */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#D5B3D5] p-3.5 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#6B2169] flex items-center gap-1.5 text-xs">
                    <Sparkles size={14} />
                    กระดานจดโน้ตส่วนตัวด่วน (พิมพ์ทิ้งไว้ได้เลย บันทึกอัตโนมัติ)
                  </span>
                  {scratchpadText && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("ต้องการล้างข้อความในกระดานโน้ตด่วนใช่หรือไม่?")) {
                          handleUpdateScratchpad("");
                        }
                      }}
                      className="text-[11px] font-bold text-rose-500 hover:text-rose-700 bg-transparent border-0 cursor-pointer"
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
                  className="w-full p-3 rounded-xl bg-[#FCF9FC] border border-[#E2CBE2] font-semibold text-[#0F172A] leading-relaxed focus:outline-none focus:bg-white focus:border-[#6B2169] resize-y"
                />
                <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                  <span>🔒 เห็นเฉพาะคุณ (Admin) เท่านั้น</span>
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
                          colorTheme: "purple",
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
                        showToast("ย้ายข้อความจากกระดานด่วนไปเป็นการ์ดโน้ตส่วนตัวเรียบร้อยแล้ว");
                      }}
                      className="font-extrabold text-[#6B2169] hover:underline bg-transparent border-0 cursor-pointer"
                    >
                      + แปลงเป็นการ์ดโน้ตส่วนตัว →
                    </button>
                  )}
                </div>
              </div>

              {/* Right 7 cols: Quick Personal Note Adder + Recent Personal Notes Strip */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#D5B3D5] p-3.5 flex flex-col justify-between space-y-3">
                <form onSubmit={handleQuickAddPersonalNote} className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-extrabold text-[#0F172A] flex items-center gap-1.5 text-xs">
                      <StickyNote size={14} className="text-[#6B2169]" />
                      เพิ่มการ์ดโน้ตส่วนตัวของฉันแบบรวดเร็ว
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: "purple", bg: "bg-[#6B2169]" },
                            { id: "blue", bg: "bg-[#1D4ED8]" },
                            { id: "green", bg: "bg-[#16A34A]" },
                            { id: "orange", bg: "bg-[#EA580C]" },
                          ] as { id: NoteColorTheme; bg: string }[]
                        ).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setQuickPersonalColor(c.id)}
                            className={`w-4 h-4 rounded-full ${c.bg} border cursor-pointer ${
                              quickPersonalColor === c.id ? "scale-125 border-slate-900 ring-1 ring-slate-400" : "border-white"
                            }`}
                          />
                        ))}
                      </div>
                      <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B2169] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={quickPersonalPin}
                          onChange={(e) => setQuickPersonalPin(e.target.checked)}
                          className="rounded text-[#6B2169]"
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
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#FCF9FC] border border-[#D5B3D5] font-bold text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#6B2169]"
                    />
                    <input
                      type="text"
                      value={quickPersonalContent}
                      onChange={(e) => setQuickPersonalContent(e.target.value)}
                      placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
                      className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#FCF9FC] border border-[#D5B3D5] font-medium text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#6B2169]"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#6B2169] hover:bg-[#581A56] text-white font-extrabold border-0 cursor-pointer transition-colors whitespace-nowrap"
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
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {stats.personalNotesList.slice(0, 6).map((pNote) => (
                        <div
                          key={pNote.id}
                          onClick={() => openEditForm(pNote)}
                          className="min-w-[200px] max-w-[240px] p-2.5 rounded-xl bg-[#F8F1F8] hover:bg-[#F3E8F3] border border-[#E2CBE2] cursor-pointer transition-colors shrink-0 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-extrabold text-[#6B2169] bg-white px-2 py-0.2 rounded-full border border-[#E2CBE2]">
                                📝 โน้ตส่วนตัว
                              </span>
                              {pNote.isPinned && <Pin size={11} className="text-[#6B2169]" />}
                            </div>
                            <p className="font-extrabold text-[#0F172A] text-xs mt-1 truncate">{pNote.title}</p>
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

        {/* 3. Collapsible Detailed Task Note Creation / Editing Box (Gray/Purple Clean Card) */}
        <div className="rounded-2xl border border-[#CBD5E1] bg-[#E2E8F0] overflow-hidden transition-all">
          <div
            onClick={() => setIsFormExpanded((prev) => !prev)}
            className="flex items-stretch cursor-pointer select-none hover:bg-[#CBD5E1]/70 transition-colors min-h-[72px]"
          >
            <div className="w-16 bg-[#6B2169] text-white flex items-center justify-center shrink-0">
              <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
                <StickyNote size={20} />
              </div>
            </div>
            <div className="flex-1 px-4 py-3 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h2 className="font-extrabold text-[15px] text-[#0F172A] leading-snug truncate">
                  {editingNoteId
                    ? `กำลังแก้ไขโน้ตช่วยเตือน: ${formTitle || "-"}`
                    : "เพิ่มโน้ตช่วยเตือนงานสำคัญ / จดบันทึกงานที่ต้องติดตาม"}
                </h2>
                <p className="text-xs text-[#334155] font-medium mt-0.5 truncate">
                  คลิกเพื่อเปิดฟอร์มจดโน้ต กำหนดความเร่งด่วน วันครบกำหนด ผู้เกี่ยวข้อง และรายการเช็คลิสต์ย่อย
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#6B2169] text-white">
                  {isFormExpanded ? "ยุบซ่อนฟอร์ม" : "+ กดเพื่อจดโน้ตใหม่"}
                </span>
                <div className="w-8 h-8 rounded-full bg-[#CBD5E1] text-[#1E293B] flex items-center justify-center">
                  {isFormExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </div>
            </div>
          </div>

          {isFormExpanded && (
            <form
              onSubmit={handleSaveNote}
              className="p-5 space-y-4 text-xs bg-[#EEF2F6] border-t border-[#CBD5E1]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-6">
                  <label className="block font-extrabold text-[#0F172A] mb-1">
                    หัวข้อโน้ต / เรื่องสำคัญที่ต้องติดตาม <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="เช่น ติดตามเอกสารสัญญาจ้างก่อสร้างฐานราก กจ.5 / เตือนประชุมเร่งรัดงาน..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#94A3B8] font-bold text-sm text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="block font-extrabold text-[#0F172A] mb-1">หมวดหมู่งาน</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#94A3B8] font-bold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#94A3B8] font-bold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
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
                    className="w-full p-3.5 rounded-xl bg-white border border-[#94A3B8] font-semibold text-[#0F172A] leading-relaxed focus:outline-none focus:border-[#6B2169]"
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
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#94A3B8] font-semibold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItemInForm}
                      className="px-3.5 py-2 rounded-xl bg-[#6B2169] hover:bg-[#581A56] text-white font-bold border-0 cursor-pointer shrink-0"
                    >
                      + เพิ่มข้อ
                    </button>
                  </div>

                  {formChecklist.length > 0 && (
                    <div className="max-h-[95px] overflow-y-auto space-y-1 bg-white p-2 rounded-xl border border-slate-300">
                      {formChecklist.map((item, idx) => (
                        <div key={item.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-50">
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
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#94A3B8] font-semibold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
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
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#94A3B8] font-semibold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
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
                          ? "bg-rose-600 text-white border-rose-600"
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
                          ? "bg-[#EA580C] text-white border-[#EA580C]"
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
                  <label className="block font-extrabold text-[#0F172A] mb-1">สีการ์ดโน้ต & การปักหมุด</label>
                  <div className="flex items-center justify-between gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#94A3B8]">
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: "purple", bg: "bg-[#6B2169]", label: "ม่วง" },
                          { id: "blue", bg: "bg-[#1D4ED8]", label: "น้ำเงิน" },
                          { id: "green", bg: "bg-[#16A34A]", label: "เขียว" },
                          { id: "orange", bg: "bg-[#EA580C]", label: "ส้ม" },
                        ] as { id: NoteColorTheme; bg: string; label: string }[]
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormColorTheme(c.id)}
                          title={`สี${c.label}`}
                          className={`w-6 h-6 rounded-full ${c.bg} border-2 cursor-pointer transition-transform ${
                            formColorTheme === c.id ? "scale-115 border-slate-900 ring-2 ring-slate-400" : "border-white"
                          }`}
                        />
                      ))}
                    </div>
                    <label className="inline-flex items-center gap-1.5 font-extrabold text-[#6B2169] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsPinned}
                        onChange={(e) => setFormIsPinned(e.target.checked)}
                        className="rounded text-[#6B2169]"
                      />
                      📌 ปักหมุดบนสุด
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-300 flex flex-wrap items-center justify-end gap-2">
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
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6B2169] hover:bg-[#581A56] text-white font-extrabold border-0 cursor-pointer transition-colors"
                >
                  <Save size={15} />
                  {editingNoteId ? "บันทึกการแก้ไขโน้ต" : "บันทึกโน้ตช่วยเตือนนี้"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 3. Filter & Search Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3">
          {/* Status / Priority Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: `ทั้งหมด (${notes.length})` },
                { id: "PERSONAL", label: `📝 โน้ตส่วนตัวของฉัน (${stats.personalCount})` },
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
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-0 cursor-pointer transition-all ${
                  filterTab === tab.id
                    ? "bg-[#6B2169] text-white"
                    : "bg-[#EEF2F6] text-[#334155] hover:bg-slate-200"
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
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
            >
              <option value="ALL">ทุกหมวดหมู่งาน</option>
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
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#6B2169]"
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

        {/* 4. Notes Grid */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs font-bold text-slate-400">
            กำลังโหลดสมุดจดโน้ตช่วยเตือนของ Admin...
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#F8F1F8] text-[#6B2169] flex items-center justify-center mx-auto">
              <StickyNote size={28} />
            </div>
            <h3 className="text-base font-extrabold text-[#0F172A]">ยังไม่มีโน้ตในหมวดหมู่นี้</h3>
            <p className="text-xs text-slate-500">
              กดปุ่ม <strong>&quot;+ จดโน้ต / เพิ่มงานเตือนสำคัญใหม่&quot;</strong> ด้านบน เพื่อบันทึกเรื่องที่ต้องการติดตามได้เลยครับ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredNotes.map((note) => {
              const isCompleted = note.status === "completed";
              const theme = getThemeClasses(note.colorTheme || "purple", isCompleted);
              const dueInfo = getDueStatus(note.dueDate, note.status);
              const doneChecks = (note.checklist || []).filter((c) => c.done).length;
              const totalChecks = (note.checklist || []).length;

              return (
                <div
                  key={note.id}
                  className={`rounded-2xl border ${theme.cardBorder} ${theme.cardBg} overflow-hidden flex flex-col justify-between transition-all shadow-xs`}
                >
                  <div>
                    {/* Top Color Strip + Header Bar */}
                    <div className="flex items-stretch border-b border-black/5">
                      <div className={`w-2.5 ${theme.leftStrip} shrink-0`} />
                      <div className="flex-1 p-4 pb-3 space-y-2">
                        {/* Badges Row */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {note.priority === "urgent" && !isCompleted && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-rose-600 text-white">
                                🔥 ด่วนมาก
                              </span>
                            )}
                            {note.priority === "important" && !isCompleted && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#EA580C] text-white">
                                ⭐ สำคัญ
                              </span>
                            )}
                            <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${theme.headerBadge}`}>
                              {note.category}
                            </span>
                          </div>

                          {/* Pin Button */}
                          <button
                            type="button"
                            onClick={() => handleTogglePin(note.id)}
                            title={note.isPinned ? "ยกเลิกปักหมุด" : "ปักหมุดไว้บนสุด"}
                            className={`p-1.5 rounded-xl border cursor-pointer transition-colors ${
                              note.isPinned
                                ? "bg-[#6B2169] text-white border-[#6B2169]"
                                : "bg-white/80 text-slate-400 hover:text-[#6B2169] border-slate-200"
                            }`}
                          >
                            <Pin size={14} />
                          </button>
                        </div>

                        {/* Note Title */}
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
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white font-bold text-[#0F172A] border border-slate-200/90">
                              <User size={12} className={theme.accentText} />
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
                        <div className="p-3 rounded-xl bg-white/90 border border-black/5 text-[#1E293B] font-medium whitespace-pre-line leading-relaxed">
                          {note.content}
                        </div>
                      )}

                      {/* Sub-Checklist */}
                      {totalChecks > 0 && (
                        <div className="p-3 rounded-xl bg-white border border-black/5 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#334155]">
                            <span>รายการเช็คลิสต์ที่ต้องทำ</span>
                            <span className={doneChecks === totalChecks ? "text-[#15803D]" : "text-[#6B2169]"}>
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
                                <div className="pt-0.5 text-[#6B2169] shrink-0">
                                  {chk.done ? (
                                    <CheckSquare size={15} className="text-[#16A34A]" />
                                  ) : (
                                    <Square size={15} className="text-slate-400 group-hover:text-[#6B2169]" />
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
                  <div className="px-4 py-3 bg-white/80 border-t border-black/5 flex flex-wrap items-center justify-between gap-2">
                    {/* Quick Status Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(note.id, "pending")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                          note.status === "pending"
                            ? "bg-amber-500 text-white border-amber-500"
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
                            ? "bg-[#16A34A] text-white border-[#16A34A]"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#F3E8F3] text-[#6B2169] border border-[#D5B3D5] text-[11px] font-bold cursor-pointer transition-colors"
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
