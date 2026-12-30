"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  GitMerge,
  Globe,
  Loader2,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings2,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { PRODI_LIST } from "@/data/prodi";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type {
  AdminRole,
  AdminUserIdentity,
} from "@/lib/supabase/admin";
import type { SiteSettings } from "@/lib/siteSettings";
import { DEFAULT_SITE_SETTINGS } from "@/lib/siteSettings";
import {
  getInitials,
  type KatingProfileWithSchool,
  type SchoolRecord,
} from "@/lib/supabase/types";
import { BlockedWordsPanel } from "./BlockedWordsPanel";

type AdminTab =
  | "overview"
  | "messages"
  | "kating"
  | "schools"
  | "settings"
  | "admins";

interface OverviewData {
  analyticsReady: boolean;
  generatedAt: string;
  visitors: {
    onlineNow: number;
    activePages: { path: string; count: number }[];
    day1: { unique: number; views: number };
    day7: { unique: number; views: number };
    day30: { unique: number; views: number };
    chart7Days: {
      date: string;
      label: string;
      uniqueVisitors: number;
      pageViews: number;
    }[];
  };
  counts: {
    katingTotal: number;
    katingActive: number;
    katingInactive: number;
    schoolsTotal: number;
    messagesTotal: number;
    messagesVisible: number;
    messagesHidden: number;
    messagesToday: number;
    coAdminsTotal: number;
  };
}

interface AdminMessageRow {
  id: string;
  author_name: string;
  school_or_target: string | null;
  message: string;
  is_visible: boolean;
  created_at: string;
}

interface AdminSchoolRow extends SchoolRecord {
  kating_count: number;
}

interface CoAdminRow {
  email: string;
  role: "admin" | "moderator";
  notes: string | null;
  added_by: string | null;
  created_at: string;
}

interface AdminDashboardClientProps {
  user: AdminUserIdentity;
  role: AdminRole;
  serviceConfigured: boolean;
}

const ANGKATAN_OPTIONS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

function formatDateTime(iso?: string | null): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function getPathFriendlyName(path: string): string {
  const map: Record<string, string> = {
    "/": "Beranda",
    "/kuis": "Kuis Minat",
    "/prodi": "Katalog 41 Prodi",
    "/passing-grade": "Keketatan & UTBK",
    "/jalur-masuk": "Jalur Masuk & UKT",
    "/kampus": "Peta 3D & Kampus",
    "/tanya-kating": "Tanya Kating",
    "/daftar-kating": "Daftar Kating",
    "/privasi": "Privasi",
  };
  return map[path] ?? path;
}

export function AdminDashboardClient({
  user,
  role,
  serviceConfigured,
}: AdminDashboardClientProps) {
  const isSuperAdmin = role === "super_admin";
  const canManageAll = role === "super_admin" || role === "admin";

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // 1. Overview state
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);

  // 2. Messages state
  const [messages, setMessages] = useState<AdminMessageRow[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgFilter, setMsgFilter] = useState<"all" | "visible" | "hidden">("all");
  const [msgQuery, setMsgQuery] = useState("");
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState<string | null>(
    null
  );
  const [busyMsgId, setBusyMsgId] = useState<string | null>(null);

  // 3. Kating state
  const [katingList, setKatingList] = useState<KatingProfileWithSchool[]>([]);
  const [katingLoading, setKatingLoading] = useState(false);
  const [katingFilter, setKatingFilter] = useState<"all" | "active" | "inactive">(
    "all"
  );
  const [katingQuery, setKatingQuery] = useState("");
  const [editingKating, setEditingKating] =
    useState<KatingProfileWithSchool | null>(null);
  const [confirmDeleteKatingId, setConfirmDeleteKatingId] = useState<
    string | null
  >(null);
  const [busyKatingId, setBusyKatingId] = useState<string | null>(null);
  const [revalidating, setRevalidating] = useState(false);

  // 4. Schools state
  const [schools, setSchools] = useState<AdminSchoolRow[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [schoolQuery, setSchoolQuery] = useState("");
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(null);
  const [editSchoolName, setEditSchoolName] = useState("");
  const [editSchoolCity, setEditSchoolCity] = useState("");
  const [mergeSourceId, setMergeSourceId] = useState("");
  const [mergeTargetId, setMergeTargetId] = useState("");
  const [mergingSchools, setMergingSchools] = useState(false);
  const [busySchoolId, setBusySchoolId] = useState<string | null>(null);

  // 5. Site Settings state
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsTableMissing, setSettingsTableMissing] = useState(false);

  // 6. Admins state (Super Admin only)
  const [superAdmins, setSuperAdmins] = useState<string[]>([]);
  const [coAdmins, setCoAdmins] = useState<CoAdminRow[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [adminsTableMissing, setAdminsTableMissing] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"moderator" | "admin">(
    "moderator"
  );
  const [newAdminNotes, setNewAdminNotes] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [busyAdminEmail, setBusyAdminEmail] = useState<string | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setBanner({ type, text });
  }, []);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 4500);
    return () => window.clearTimeout(t);
  }, [banner]);

  // --- FETCHERS ---
  const fetchOverview = useCallback(async (silent = false) => {
    if (!serviceConfigured) return;
    if (!silent) setOverviewLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = (await res.json()) as OverviewData & { error?: string };
      if (!res.ok) {
        if (!silent) notify("error", json.error ?? "Gagal memuat ringkasan.");
      } else {
        setOverview(json);
      }
    } catch {
      if (!silent) notify("error", "Gagal menghubungi server overview.");
    } finally {
      if (!silent) setOverviewLoading(false);
    }
  }, [notify, serviceConfigured]);

  const fetchMessages = useCallback(async () => {
    if (!serviceConfigured) return;
    setMsgLoading(true);
    try {
      const params = new URLSearchParams({ filter: msgFilter });
      if (msgQuery.trim()) params.set("q", msgQuery.trim());
      const res = await fetch(`/api/admin/messages?${params.toString()}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        data?: AdminMessageRow[];
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memuat pesan mading.");
      } else {
        setMessages(json.data ?? []);
      }
    } catch {
      notify("error", "Gagal menghubungi server moderasi mading.");
    } finally {
      setMsgLoading(false);
    }
  }, [msgFilter, msgQuery, notify, serviceConfigured]);

  const fetchKating = useCallback(async () => {
    if (!serviceConfigured || !canManageAll) return;
    setKatingLoading(true);
    try {
      const res = await fetch("/api/admin/kating", { cache: "no-store" });
      const json = (await res.json()) as {
        data?: KatingProfileWithSchool[];
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memuat direktori kating.");
      } else {
        setKatingList(json.data ?? []);
      }
    } catch {
      notify("error", "Gagal menghubungi server direktori kating.");
    } finally {
      setKatingLoading(false);
    }
  }, [canManageAll, notify, serviceConfigured]);

  const fetchSchools = useCallback(async () => {
    if (!serviceConfigured || !canManageAll) return;
    setSchoolsLoading(true);
    try {
      const res = await fetch("/api/admin/schools", { cache: "no-store" });
      const json = (await res.json()) as {
        data?: AdminSchoolRow[];
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memuat daftar sekolah.");
      } else {
        setSchools(json.data ?? []);
      }
    } catch {
      notify("error", "Gagal menghubungi server data sekolah.");
    } finally {
      setSchoolsLoading(false);
    }
  }, [canManageAll, notify, serviceConfigured]);

  const fetchSettings = useCallback(async () => {
    if (!serviceConfigured || !canManageAll) return;
    setSettingsLoading(true);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = (await res.json()) as {
        data?: SiteSettings;
        tableMissing?: boolean;
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memuat pengaturan expo.");
      } else {
        if (json.data) setSettings(json.data);
        setSettingsTableMissing(Boolean(json.tableMissing));
      }
    } catch {
      notify("error", "Gagal menghubungi server pengaturan.");
    } finally {
      setSettingsLoading(false);
    }
  }, [canManageAll, notify, serviceConfigured]);

  const fetchAdmins = useCallback(async () => {
    if (!serviceConfigured || !isSuperAdmin) return;
    setAdminsLoading(true);
    try {
      const res = await fetch("/api/admin/admins", { cache: "no-store" });
      const json = (await res.json()) as {
        superAdmins?: string[];
        coAdmins?: CoAdminRow[];
        tableMissing?: boolean;
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memuat daftar admin.");
      } else {
        setSuperAdmins(json.superAdmins ?? []);
        setCoAdmins(json.coAdmins ?? []);
        setAdminsTableMissing(Boolean(json.tableMissing));
      }
    } catch {
      notify("error", "Gagal menghubungi server manajemen admin.");
    } finally {
      setAdminsLoading(false);
    }
  }, [isSuperAdmin, notify, serviceConfigured]);

  // Muat data sesuai tab aktif
  useEffect(() => {
    if (!serviceConfigured) return;
    if (activeTab === "overview") {
      void fetchOverview(false);
    } else if (activeTab === "messages") {
      void fetchMessages();
    } else if (activeTab === "kating") {
      void fetchKating();
      if (schools.length === 0) void fetchSchools();
    } else if (activeTab === "schools") {
      void fetchSchools();
    } else if (activeTab === "settings") {
      void fetchSettings();
    } else if (activeTab === "admins") {
      void fetchAdmins();
    }
  }, [
    activeTab,
    fetchAdmins,
    fetchKating,
    fetchMessages,
    fetchOverview,
    fetchSchools,
    fetchSettings,
    schools.length,
    serviceConfigured,
  ]);

  // Auto-refresh live visitors setiap 15 detik saat berada di tab Overview
  useEffect(() => {
    if (!serviceConfigured || activeTab !== "overview") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchOverview(true);
      }
    }, 15_000);
    return () => window.clearInterval(id);
  }, [activeTab, fetchOverview, serviceConfigured]);

  // --- ACTIONS ---
  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLogoutLoading(true);
    await supabase.auth.signOut();
    window.location.href = "/admin";
  };

  const handleToggleMessageVisible = async (msg: AdminMessageRow) => {
    setBusyMsgId(msg.id);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id, is_visible: !msg.is_visible }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal mengubah status pesan.");
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id ? { ...m, is_visible: !msg.is_visible } : m
          )
        );
        notify(
          "success",
          msg.is_visible
            ? "Pesan disembunyikan dari Mading Beranda."
            : "Pesan ditampilkan kembali di Mading Beranda."
        );
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyMsgId(null);
    }
  };

  const handleDeleteMessagePermanent = async (id: string) => {
    setBusyMsgId(id);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menghapus pesan.");
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        setConfirmDeleteMsgId(null);
        notify("success", "Pesan berhasil dihapus permanen dari Supabase.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyMsgId(null);
    }
  };

  const handleToggleKatingActive = async (k: KatingProfileWithSchool) => {
    setBusyKatingId(k.id);
    try {
      const res = await fetch("/api/admin/kating", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: k.id, is_active: !k.is_active }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal mengubah status kating.");
      } else {
        setKatingList((prev) =>
          prev.map((item) =>
            item.id === k.id ? { ...item, is_active: !k.is_active } : item
          )
        );
        notify(
          "success",
          k.is_active
            ? `Profil ${k.full_name} dinonaktifkan dari direktori publik.`
            : `Profil ${k.full_name} diaktifkan kembali.`
        );
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyKatingId(null);
    }
  };

  const handleSaveKatingEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingKating) return;
    setBusyKatingId(editingKating.id);
    try {
      const res = await fetch("/api/admin/kating", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingKating.id,
          full_name: editingKating.full_name,
          school_id: editingKating.school_id,
          prodi_id: editingKating.prodi_id,
          angkatan: editingKating.angkatan,
          tagline: editingKating.tagline,
          whatsapp: editingKating.whatsapp,
          instagram: editingKating.instagram,
          is_active: editingKating.is_active,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menyimpan perubahan kating.");
      } else {
        setEditingKating(null);
        await fetchKating();
        notify("success", "Profil kating diperbarui & direktori disegarkan.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyKatingId(null);
    }
  };

  const handleDeleteKatingPermanent = async (id: string) => {
    setBusyKatingId(id);
    try {
      const res = await fetch("/api/admin/kating", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menghapus profil kating.");
      } else {
        setKatingList((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteKatingId(null);
        notify(
          "success",
          "Profil kating & foto avatarnya dihapus permanen dari Supabase."
        );
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyKatingId(null);
    }
  };

  const handleRevalidatePublic = async () => {
    setRevalidating(true);
    try {
      const res = await fetch("/api/admin/kating", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revalidate" }),
      });
      if (res.ok) {
        notify("success", "Cache halaman /tanya-kating dan Beranda disegarkan.");
      } else {
        notify("error", "Gagal menyegarkan cache.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setRevalidating(false);
    }
  };

  const handleSaveSchoolEdit = async (schoolId: string) => {
    setBusySchoolId(schoolId);
    try {
      const res = await fetch("/api/admin/schools", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: schoolId,
          name: editSchoolName,
          city: editSchoolCity,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal memperbarui sekolah.");
      } else {
        setEditingSchoolId(null);
        await fetchSchools();
        notify("success", "Data sekolah diperbarui.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusySchoolId(null);
    }
  };

  const handleMergeSchools = async (e: FormEvent) => {
    e.preventDefault();
    if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) {
      notify("error", "Pilih dua sekolah berbeda untuk digabungkan.");
      return;
    }
    setMergingSchools(true);
    try {
      const res = await fetch("/api/admin/schools", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "merge",
          sourceSchoolId: mergeSourceId,
          targetSchoolId: mergeTargetId,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menggabungkan sekolah.");
      } else {
        setMergeSourceId("");
        setMergeTargetId("");
        await Promise.all([fetchSchools(), fetchKating()]);
        notify(
          "success",
          "Sekolah duplikat berhasil digabungkan dan semua kating sudah dipindahkan."
        );
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setMergingSchools(false);
    }
  };

  const handleDeleteSchool = async (id: string) => {
    setBusySchoolId(id);
    try {
      const res = await fetch("/api/admin/schools", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menghapus sekolah.");
      } else {
        setSchools((prev) => prev.filter((s) => s.id !== id));
        notify("success", "Sekolah kosong dihapus dari database.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusySchoolId(null);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = (await res.json()) as {
        data?: SiteSettings;
        error?: string;
      };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menyimpan pengaturan.");
      } else {
        if (json.data) setSettings(json.data);
        setSettingsTableMissing(false);
        notify(
          "success",
          "Pengaturan Expo tersimpan & langsung live di Beranda dan Tanya Kating."
        );
      }
    } catch {
      notify("error", "Gagal menghubungi server pengaturan.");
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAddingAdmin(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newAdminEmail,
          role: newAdminRole,
          notes: newAdminNotes,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal menambah admin.");
      } else {
        setNewAdminEmail("");
        setNewAdminNotes("");
        setNewAdminRole("moderator");
        await fetchAdmins();
        notify("success", "Akses admin panitia berhasil ditambahkan.");
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleChangeCoAdminRole = async (
    email: string,
    nextRole: "admin" | "moderator"
  ) => {
    setBusyAdminEmail(email);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role: nextRole }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal mengubah role admin.");
      } else {
        setCoAdmins((prev) =>
          prev.map((a) => (a.email === email ? { ...a, role: nextRole } : a))
        );
        notify("success", `Role ${email} diperbarui.`);
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyAdminEmail(null);
    }
  };

  const handleRevokeCoAdmin = async (email: string) => {
    setBusyAdminEmail(email);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error ?? "Gagal mencabut akses.");
      } else {
        setCoAdmins((prev) => prev.filter((a) => a.email !== email));
        notify("success", `Akses admin untuk ${email} telah dicabut.`);
      }
    } catch {
      notify("error", "Gagal menghubungi server.");
    } finally {
      setBusyAdminEmail(null);
    }
  };

  // --- FILTERED MEMOS ---
  const filteredKating = useMemo(() => {
    const q = katingQuery.trim().toLowerCase();
    return katingList.filter((item) => {
      if (katingFilter === "active" && !item.is_active) return false;
      if (katingFilter === "inactive" && item.is_active) return false;
      if (!q) return true;
      return (
        item.full_name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.prodi_id.toLowerCase().includes(q) ||
        (item.school?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [katingFilter, katingList, katingQuery]);

  const filteredSchools = useMemo(() => {
    const q = schoolQuery.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.city ?? "").toLowerCase().includes(q)
    );
  }, [schoolQuery, schools]);

  const maxChartUnique = useMemo(() => {
    const vals = (overview?.visitors.chart7Days ?? []).map(
      (d) => d.uniqueVisitors
    );
    return Math.max(1, ...vals);
  }, [overview]);

  const prodiNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of PRODI_LIST) m.set(p.id, p.name);
    return m;
  }, []);

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }[] = [
    { id: "overview", label: "Overview", icon: BarChart3, visible: true },
    { id: "messages", label: "Mading", icon: MessageSquare, visible: true },
    { id: "kating", label: "Kating", icon: Users, visible: canManageAll },
    { id: "schools", label: "Sekolah", icon: Building2, visible: canManageAll },
    {
      id: "settings",
      label: "Kontrol Expo",
      icon: Settings2,
      visible: canManageAll,
    },
    { id: "admins", label: "Kelola Admin", icon: Crown, visible: isSuperAdmin },
  ];

  const roleBadgeLabel =
    role === "super_admin"
      ? "Super Admin"
      : role === "admin"
        ? "Admin Penuh"
        : "Moderator Mading";

  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        {/* ================================================================= */}
        {/* HEADER PANEL ADMIN                                                */}
        {/* ================================================================= */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#0F172A] p-5 text-white shadow-xl dark:border-slate-800 dark:bg-[#0B1222] sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                  {isSuperAdmin ? (
                    <Crown className="h-3.5 w-3.5" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  {roleBadgeLabel}
                </span>
                <span className="truncate text-xs font-semibold text-slate-300">
                  {user.email}
                </span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Panel Pengelola Explore ITERA
              </h1>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Pantau pengunjung live, moderasi mading harapan, kelola kating &amp;
                sekolah, serta kontrol fitur Expo secara instan.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <Globe className="h-3.5 w-3.5 text-[#F59E0B]" />
                Lihat Web
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/70 px-3.5 text-xs font-bold text-rose-200 transition hover:bg-rose-800 hover:text-white disabled:opacity-60"
              >
                {logoutLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LogOut className="h-3.5 w-3.5" />
                )}
                Keluar
              </button>
            </div>
          </div>

          {/* Tab Navigation Bar */}
          <div className="no-scrollbar mt-5 flex items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-4">
            {tabs
              .filter((t) => t.visible)
              .map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs font-extrabold transition ${
                      active
                        ? "bg-[#F59E0B] text-[#0F172A] shadow-md"
                        : "bg-white/8 text-slate-200 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
          </div>
        </div>

        {/* PERINGATAN SETUP ENV SERVER JIKA SERVICE KEY BELUM DIISI */}
        {!serviceConfigured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/35 dark:text-amber-200 sm:text-sm">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-[#F59E0B]" />
            <div>
              <p className="font-extrabold">
                SUPABASE_SERVICE_ROLE_KEY Belum Terpasang di Server
              </p>
              <p className="mt-1">
                Tambahkan <code>SUPABASE_SERVICE_ROLE_KEY</code> (dari Supabase
                Project Settings -&gt; API -&gt; <code>service_role</code>) ke{" "}
                <code>.env.local</code> dan Vercel Environment Variables, lalu
                jalankan skrip SQL{" "}
                <code>supabase/migrations/20261230_admin_and_analytics.sql</code>{" "}
                agar seluruh fitur admin dan statistik pengunjung aktif penuh.
              </p>
            </div>
          </div>
        )}

        {/* TOAST / FEEDBACK BANNER */}
        {banner && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold shadow-sm sm:text-sm ${
              banner.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/45 dark:text-emerald-200"
                : "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/60 dark:bg-rose-950/45 dark:text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Tutup notifikasi"
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 1: OVERVIEW & LIVE VISITOR ANALYTICS                          */}
        {/* ================================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
                  Ringkasan Live &amp; Statistik Pengunjung
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pengunjung aktif diperbarui otomatis setiap 15 detik (zona waktu
                  WIB).
                  {overview?.generatedAt
                    ? ` Terakhir diperbarui: ${formatDateTime(overview.generatedAt)}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void fetchOverview(false)}
                disabled={overviewLoading || !serviceConfigured}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-extrabold text-[#0F172A] transition hover:border-[#0F172A] disabled:opacity-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100 dark:hover:border-[#F59E0B]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${overviewLoading ? "animate-spin" : ""}`}
                />
                Segarkan
              </button>
            </div>

            {overview && !overview.analyticsReady && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200">
                Tabel analytics (<code>active_sessions</code>,{" "}
                <code>daily_visitors</code>, <code>daily_stats</code>) belum
                dibuat di Supabase. Jalankan file migrasi{" "}
                <code>supabase/migrations/20261230_admin_and_analytics.sql</code>{" "}
                di SQL Editor Supabase agar counter pengunjung mulai merekam.
              </div>
            )}

            {/* 4 Kartu Utama Pengunjung: Online + 1 Hari + 1 Minggu + 1 Bulan */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Sedang Online */}
              <div className="rounded-2xl border-2 border-emerald-400/60 bg-white p-5 shadow-sm dark:border-emerald-500/40 dark:bg-[#0F172A]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                    Sedang Online
                  </span>
                  <Activity className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  {(overview?.visitors.onlineNow ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Aktif melihat web dalam 2 menit terakhir
                </p>
              </div>

              {/* 1 Hari (Hari Ini) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Hari Ini (1 Hari)
                </p>
                <p className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  {(overview?.visitors.day1.unique ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pengunjung unik •{" "}
                  <strong className="text-[#0F172A] dark:text-[#FDE68A]">
                    {(overview?.visitors.day1.views ?? 0).toLocaleString("id-ID")}{" "}
                    views
                  </strong>
                </p>
              </div>

              {/* 1 Minggu (7 Hari) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  7 Hari (1 Minggu)
                </p>
                <p className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  {(overview?.visitors.day7.unique ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pengunjung unik •{" "}
                  <strong className="text-[#0F172A] dark:text-[#FDE68A]">
                    {(overview?.visitors.day7.views ?? 0).toLocaleString("id-ID")}{" "}
                    views
                  </strong>
                </p>
              </div>

              {/* 1 Bulan (30 Hari) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  30 Hari (1 Bulan)
                </p>
                <p className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  {(overview?.visitors.day30.unique ?? 0).toLocaleString("id-ID")}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pengunjung unik •{" "}
                  <strong className="text-[#0F172A] dark:text-[#FDE68A]">
                    {(overview?.visitors.day30.views ?? 0).toLocaleString("id-ID")}{" "}
                    views
                  </strong>
                </p>
              </div>
            </div>

            {/* Grafik 7 Hari Terakhir + Halaman yang Sedang Ramai Dibuka */}
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-8">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white sm:text-base">
                      Tren Pengunjung 7 Hari Terakhir
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tinggi batang = pengunjung unik per hari (angka views di
                      bawah)
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-3">
                  {(overview?.visitors.chart7Days ?? []).map((day) => {
                    const pct = Math.max(
                      6,
                      Math.round((day.uniqueVisitors / maxChartUnique) * 100)
                    );
                    return (
                      <div
                        key={day.date}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span className="text-[11px] font-extrabold text-[#0F172A] dark:text-[#FDE68A]">
                          {day.uniqueVisitors}
                        </span>
                        <div className="flex h-28 w-full items-end rounded-xl bg-slate-100 p-1 dark:bg-[#131C31]">
                          <div
                            className="w-full rounded-lg bg-gradient-to-t from-[#0F172A] to-[#F59E0B] transition-all duration-300 dark:from-amber-600 dark:to-[#FDE68A]"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {day.label}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {day.pageViews}v
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Halaman Aktif Sekarang */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-4">
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white sm:text-base">
                  Halaman Aktif Saat Ini
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sebaran pengunjung yang sedang online sekarang
                </p>

                <div className="mt-4 space-y-2">
                  {(overview?.visitors.activePages.length ?? 0) === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      Belum ada pengunjung publik aktif dalam 2 menit terakhir.
                    </p>
                  ) : (
                    overview?.visitors.activePages.map((item) => (
                      <div
                        key={item.path}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#131C31]"
                      >
                        <span className="truncate font-bold text-[#0F172A] dark:text-slate-200">
                          {getPathFriendlyName(item.path)}
                        </span>
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                          {item.count} online
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Statistik Data Kampus (Kating, Sekolah, Mading, Admin) */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Kating Terdaftar
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  {overview?.counts.katingTotal ?? 0}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {overview?.counts.katingActive ?? 0} aktif •{" "}
                  {overview?.counts.katingInactive ?? 0} nonaktif
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Asal Sekolah
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  {overview?.counts.schoolsTotal ?? 0}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  SMA/MA/SMK tercatat di direktori
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Pesan Mading Harapan
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  {overview?.counts.messagesTotal ?? 0}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {overview?.counts.messagesVisible ?? 0} tampil •{" "}
                  {overview?.counts.messagesHidden ?? 0} disembunyikan •{" "}
                  +{overview?.counts.messagesToday ?? 0} hari ini
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Co-Admin Panitia
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  {overview?.counts.coAdminsTotal ?? 0}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Di luar akun Super Admin utama
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: MODERASI MADING HARAPAN                                    */}
        {/* ================================================================= */}
        {activeTab === "messages" && (
          <div className="space-y-4">
            <BlockedWordsPanel
              serviceConfigured={serviceConfigured}
              onNotify={notify}
            />

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A] sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={msgQuery}
                  onChange={(e) => setMsgQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void fetchMessages();
                  }}
                  placeholder="Cari nama pengirim, sekolah, atau isi pesan..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "visible", label: "Tampil" },
                    { id: "hidden", label: "Disembunyikan" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMsgFilter(f.id)}
                    className={`h-9 rounded-xl px-3 text-xs font-extrabold transition ${
                      msgFilter === f.id
                        ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void fetchMessages()}
                  disabled={msgLoading}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-200"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${msgLoading ? "animate-spin" : ""}`}
                  />
                  Muat
                </button>
              </div>
            </div>

            {msgLoading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#F59E0B]" />
                Memuat pesan mading...
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-400">
                Tidak ada pesan mading yang cocok dengan filter saat ini.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => {
                  const busy = busyMsgId === msg.id;
                  const confirming = confirmDeleteMsgId === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-2xl border p-4 transition ${
                        msg.is_visible
                          ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]"
                          : "border-amber-300/70 bg-amber-50/50 dark:border-amber-700/50 dark:bg-amber-950/20"
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                              {msg.author_name}
                            </span>
                            {msg.school_or_target && (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {msg.school_or_target}
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                msg.is_visible
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                                  : "bg-amber-200 text-amber-950 dark:bg-amber-900/60 dark:text-amber-200"
                              }`}
                            >
                              {msg.is_visible ? "Tampil Publik" : "Disembunyikan"}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                            &ldquo;{msg.message}&rdquo;
                          </p>
                          <p className="mt-1.5 text-[11px] text-slate-400">
                            {formatDateTime(msg.created_at)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleMessageVisible(msg)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-extrabold text-[#0F172A] transition hover:border-[#0F172A] disabled:opacity-50 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100 dark:hover:border-[#F59E0B]"
                          >
                            {msg.is_visible ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Sembunyikan
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Tampilkan
                              </>
                            )}
                          </button>

                          {confirming ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleDeleteMessagePermanent(msg.id)
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-extrabold text-white transition hover:bg-rose-700 disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                                Yakin Hapus DB
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMsgId(null)}
                                className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:text-slate-300"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmDeleteMsgId(msg.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-extrabold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-700 dark:hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus Permanen
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: KELOLA DIREKTORI KATING                                    */}
        {/* ================================================================= */}
        {activeTab === "kating" && canManageAll && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A] sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={katingQuery}
                  onChange={(e) => setKatingQuery(e.target.value)}
                  placeholder="Cari nama kating, email ITERA, prodi, atau sekolah..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Aktif" },
                    { id: "inactive", label: "Nonaktif" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setKatingFilter(f.id)}
                    className={`h-9 rounded-xl px-3 text-xs font-extrabold transition ${
                      katingFilter === f.id
                        ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void handleRevalidatePublic()}
                  disabled={revalidating}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0F172A] px-3 text-xs font-extrabold text-[#F59E0B] transition hover:bg-slate-800 disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${revalidating ? "animate-spin" : ""}`}
                  />
                  Segarkan /tanya-kating
                </button>
              </div>
            </div>

            {katingLoading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#F59E0B]" />
                Memuat data kakak tingkat...
              </div>
            ) : filteredKating.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#0F172A]">
                Belum ada profil kating yang cocok.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {filteredKating.map((item) => {
                  const busy = busyKatingId === item.id;
                  const confirming = confirmDeleteKatingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 ${
                        item.is_active
                          ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F172A]"
                          : "border-amber-300/70 bg-amber-50/40 dark:border-amber-700/50 dark:bg-amber-950/20"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] text-xs font-extrabold text-[#F59E0B]">
                          {item.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.avatar_url}
                              alt={item.full_name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(item.full_name)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="truncate font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                              {item.full_name}
                            </h3>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                item.is_active
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {item.is_active ? "Aktif" : "Nonaktif"}
                            </span>
                          </div>
                          <p className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {item.email}
                          </p>
                          <p className="mt-1 text-xs font-bold text-[#0F172A] dark:text-[#FDE68A]">
                            {prodiNameMap.get(item.prodi_id) ?? item.prodi_id} •
                            Angkatan {item.angkatan}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">
                            Asal: {item.school?.name ?? "Sekolah belum terhubung"}
                          </p>
                          {(item.whatsapp || item.instagram) && (
                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              {item.whatsapp ? `WA: ${item.whatsapp}` : ""}
                              {item.whatsapp && item.instagram ? " • " : ""}
                              {item.instagram ? `IG: ${item.instagram}` : ""}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleToggleKatingActive(item)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-extrabold text-[#0F172A] hover:border-[#0F172A] disabled:opacity-50 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100"
                        >
                          {item.is_active ? (
                            <>
                              <EyeOff className="h-3 w-3" />
                              Nonaktifkan
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" />
                              Aktifkan
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setEditingKating({ ...item })}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-extrabold text-[#0F172A] hover:border-[#F59E0B] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </button>
                        {confirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleDeleteKatingPermanent(item.id)
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-rose-700"
                            >
                              Yakin Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKatingId(null)}
                              className="inline-flex h-8 items-center rounded-lg border border-slate-200 px-2 text-[11px] font-bold text-slate-500 dark:border-slate-700 dark:text-slate-300"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteKatingId(item.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-extrabold text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Modal Edit Kating */}
            {editingKating && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/75 p-4 backdrop-blur-xs">
                <form
                  onSubmit={handleSaveKatingEdit}
                  className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#0F172A] sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div>
                      <h3 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                        Edit Profil Kating
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {editingKating.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingKating(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        required
                        value={editingKating.full_name}
                        onChange={(e) =>
                          setEditingKating({
                            ...editingKating,
                            full_name: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                          Program Studi
                        </label>
                        <select
                          value={editingKating.prodi_id}
                          onChange={(e) =>
                            setEditingKating({
                              ...editingKating,
                              prodi_id: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                        >
                          {PRODI_LIST.map((p) => (
                            <option
                              key={p.id}
                              value={p.id}
                              className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                            >
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                          Angkatan
                        </label>
                        <select
                          value={editingKating.angkatan}
                          onChange={(e) =>
                            setEditingKating({
                              ...editingKating,
                              angkatan: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                        >
                          {ANGKATAN_OPTIONS.map((yr) => (
                            <option
                              key={yr}
                              value={yr}
                              className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                            >
                              {yr}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                        Sekolah Asal
                      </label>
                      <select
                        value={editingKating.school_id}
                        onChange={(e) =>
                          setEditingKating({
                            ...editingKating,
                            school_id: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                      >
                        {schools.map((s) => (
                          <option
                            key={s.id}
                            value={s.id}
                            className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                          >
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                          WhatsApp
                        </label>
                        <input
                          type="text"
                          value={editingKating.whatsapp ?? ""}
                          onChange={(e) =>
                            setEditingKating({
                              ...editingKating,
                              whatsapp: e.target.value,
                            })
                          }
                          placeholder="628..."
                          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                          Instagram
                        </label>
                        <input
                          type="text"
                          value={editingKating.instagram ?? ""}
                          onChange={(e) =>
                            setEditingKating({
                              ...editingKating,
                              instagram: e.target.value,
                            })
                          }
                          placeholder="@username"
                          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                        Tagline / Pesan Singkat
                      </label>
                      <textarea
                        rows={2}
                        value={editingKating.tagline}
                        onChange={(e) =>
                          setEditingKating({
                            ...editingKating,
                            tagline: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditingKating(null)}
                      className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={busyKatingId === editingKating.id}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-extrabold text-[#F59E0B] hover:bg-slate-800 disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Simpan Perubahan
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: DATA SEKOLAH & MERGE DUPLIKAT                              */}
        {/* ================================================================= */}
        {activeTab === "schools" && canManageAll && (
          <div className="space-y-5">
            {/* Alat Gabung (Merge) Sekolah Duplikat */}
            <form
              onSubmit={handleMergeSchools}
              className="rounded-2xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-700/50 dark:bg-amber-950/20 sm:p-5"
            >
              <div className="flex items-center gap-2">
                <GitMerge className="h-4 w-4 text-amber-700 dark:text-[#F59E0B]" />
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                  Gabung (Merge) Sekolah Duplikat
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Pindahkan semua kating dari sekolah duplikat (kiri) ke sekolah
                utama (kanan), lalu sekolah duplikat otomatis dihapus.
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                <select
                  value={mergeSourceId}
                  onChange={(e) => setMergeSourceId(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                >
                  <option
                    value=""
                    className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-200"
                  >
                    1. Pilih Sekolah Duplikat (dihapus)...
                  </option>
                  {schools.map((s) => (
                    <option
                      key={s.id}
                      value={s.id}
                      className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                    >
                      {s.name} ({s.kating_count} kating)
                    </option>
                  ))}
                </select>

                <select
                  value={mergeTargetId}
                  onChange={(e) => setMergeTargetId(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                >
                  <option
                    value=""
                    className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-200"
                  >
                    2. Pilih Sekolah Utama (dipertahankan)...
                  </option>
                  {schools
                    .filter((s) => s.id !== mergeSourceId)
                    .map((s) => (
                      <option
                        key={s.id}
                        value={s.id}
                        className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                      >
                        {s.name} ({s.kating_count} kating)
                      </option>
                    ))}
                </select>

                <button
                  type="submit"
                  disabled={
                    mergingSchools ||
                    !mergeSourceId ||
                    !mergeTargetId ||
                    mergeSourceId === mergeTargetId
                  }
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-extrabold text-[#F59E0B] transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                >
                  {mergingSchools ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <GitMerge className="h-3.5 w-3.5" />
                  )}
                  Gabungkan Sekarang
                </button>
              </div>
            </form>

            {/* Pencarian Sekolah */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={schoolQuery}
                onChange={(e) => setSchoolQuery(e.target.value)}
                placeholder="Cari nama sekolah atau kota..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-white sm:text-sm"
              />
            </div>

            {schoolsLoading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-10 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#F59E0B]" />
                Memuat daftar sekolah...
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSchools.map((school) => {
                  const isEditing = editingSchoolId === school.id;
                  const busy = busySchoolId === school.id;
                  return (
                    <div
                      key={school.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]"
                    >
                      {isEditing ? (
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            value={editSchoolName}
                            onChange={(e) => setEditSchoolName(e.target.value)}
                            placeholder="Nama Sekolah"
                            className="h-9 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white"
                          />
                          <input
                            type="text"
                            value={editSchoolCity}
                            onChange={(e) => setEditSchoolCity(e.target.value)}
                            placeholder="Kota / Kabupaten (opsional)"
                            className="h-9 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white sm:w-52"
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleSaveSchoolEdit(school.id)}
                              className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0F172A] px-3 text-xs font-extrabold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                            >
                              <Save className="h-3.5 w-3.5" />
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSchoolId(null)}
                              className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-500 dark:border-slate-700 dark:text-slate-300"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                                {school.name}
                              </span>
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {school.kating_count} kating
                              </span>
                            </div>
                            {school.city && (
                              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {school.city}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSchoolId(school.id);
                                setEditSchoolName(school.name);
                                setEditSchoolCity(school.city ?? "");
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-extrabold text-[#0F172A] hover:border-[#F59E0B] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100"
                            >
                              <Edit3 className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={busy || school.kating_count > 0}
                              title={
                                school.kating_count > 0
                                  ? "Gabung (Merge) dulu karena masih ada kating terdaftar"
                                  : "Hapus sekolah kosong"
                              }
                              onClick={() => void handleDeleteSchool(school.id)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-extrabold text-rose-700 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: KONTROL CEPAT EXPO (SITE SETTINGS + TOGGLE GRUP WA)        */}
        {/* ================================================================= */}
        {activeTab === "settings" && canManageAll && (
          <form onSubmit={handleSaveSettings} className="space-y-5">
            {settingsTableMissing && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200">
                Tabel <code>site_settings</code> belum ada di Supabase. Jalankan
                migrasi{" "}
                <code>supabase/migrations/20261230_admin_and_analytics.sql</code>{" "}
                terlebih dahulu sebelum menyimpan.
              </div>
            )}

            {settingsLoading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#F59E0B]" />
                Memuat pengaturan Expo...
              </div>
            ) : (
              <>
                {/* 1. Pengaturan Grup WA Calon Maba */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                        Grup WA Calon Maba (Halaman /tanya-kating)
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Matikan toggle jika grup belum siap — tombol di web
                        otomatis berubah jadi nonaktif bertuliskan{" "}
                        <strong>&ldquo;{settings.maba_group_disabled_label}&rdquo;</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.maba_group_enabled}
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          maba_group_enabled: !prev.maba_group_enabled,
                        }))
                      }
                      className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-extrabold transition ${
                        settings.maba_group_enabled
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          settings.maba_group_enabled
                            ? "bg-white"
                            : "bg-slate-400"
                        }`}
                      />
                      {settings.maba_group_enabled
                        ? "Link WA: AKTIF"
                        : "Link WA: NONAKTIF"}
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                        URL Invite Grup WhatsApp
                      </label>
                      <input
                        type="url"
                        value={settings.maba_group_url}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            maba_group_url: e.target.value,
                          }))
                        }
                        placeholder="https://chat.whatsapp.com/..."
                        className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A] dark:text-slate-200">
                        Teks Tombol Saat Nonaktif
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={settings.maba_group_disabled_label}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            maba_group_disabled_label: e.target.value,
                          }))
                        }
                        placeholder="Grup WA Belum Tersedia"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222]"
                      />
                    </div>
                  </div>

                  {/* Live Preview Tombol di /tanya-kating */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#131C31]">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Preview tampilan tombol di halaman Kating:
                    </span>
                    {settings.maba_group_enabled ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-extrabold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]">
                        Gabung Grup WA Maba
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-200/80 px-4 py-2 text-xs font-extrabold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5" />
                        {settings.maba_group_disabled_label ||
                          "Grup WA Belum Tersedia"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Saklar Mading & Pendaftaran Kating */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div>
                      <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                        Kirim Pesan Mading Harapan
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Jika ditutup sementara, papan mading tetap bisa dibaca
                        siswa namun form &amp; API kirim pesan dikunci.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.mading_enabled}
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          mading_enabled: !prev.mading_enabled,
                        }))
                      }
                      className={`inline-flex h-10 w-fit items-center gap-2 rounded-full px-4 text-xs font-extrabold transition ${
                        settings.mading_enabled
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {settings.mading_enabled
                        ? "Mading: TERBUKA"
                        : "Mading: DITUTUP SEMENTARA"}
                    </button>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div>
                      <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                        Pendaftaran Kating Baru (/daftar-kating)
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Jika ditutup, mahasiswa baru tidak bisa membuat profil
                        kating baru (kating lama tetap bisa edit profilnya).
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.kating_registration_enabled}
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          kating_registration_enabled:
                            !prev.kating_registration_enabled,
                        }))
                      }
                      className={`inline-flex h-10 w-fit items-center gap-2 rounded-full px-4 text-xs font-extrabold transition ${
                        settings.kating_registration_enabled
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {settings.kating_registration_enabled
                        ? "Pendaftaran Kating: TERBUKA"
                        : "Pendaftaran Kating: DITUTUP"}
                    </button>
                  </div>
                </div>

                {/* 3. Banner Pengumuman Singkat Beranda */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-[#D4AF37]" />
                    <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                      Banner Pengumuman Singkat di Beranda (Opsional)
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Kosongkan kolom ini jika tidak ingin menampilkan banner
                    pengumuman di bagian atas Beranda.
                  </p>
                  <input
                    type="text"
                    maxLength={180}
                    value={settings.expo_announcement}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        expo_announcement: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Booth ITERA hari ini buka di Lapangan Utama s.d. 15.00 WIB!"
                    className="mt-3 h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:text-sm"
                  />
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {settings.updated_by
                        ? `Terakhir diubah oleh ${settings.updated_by} (${formatDateTime(settings.updated_at)})`
                        : "Belum pernah diubah dari panel admin"}
                    </span>
                    <span>{settings.expo_announcement.length}/180</span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={settingsSaving}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#0F172A] px-6 py-2.5 text-sm font-extrabold text-[#F59E0B] shadow-md transition hover:bg-slate-800 disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                  >
                    {settingsSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Simpan &amp; Terapkan Live
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {/* ================================================================= */}
        {/* TAB 6: KELOLA ADMIN (EKSKLUSIF SUPER ADMIN)                       */}
        {/* ================================================================= */}
        {activeTab === "admins" && isSuperAdmin && (
          <div className="space-y-5">
            {adminsTableMissing && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200">
                Tabel <code>admin_users</code> belum dibuat di Supabase. Jalankan
                migrasi{" "}
                <code>supabase/migrations/20261230_admin_and_analytics.sql</code>{" "}
                untuk mengelola co-admin panitia.
              </div>
            )}

            {/* Super Admin Utama (Terkunci di Server) */}
            <div className="rounded-2xl border border-[#D4AF37]/50 bg-amber-50/50 p-5 dark:border-[#D4AF37]/40 dark:bg-amber-950/20">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-[#D4AF37]" />
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                  Super Admin Utama (Terkunci di Server)
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Akun ini berasal dari environment variable{" "}
                <code>SUPER_ADMIN_EMAIL</code> di server dan tidak dapat dicabut
                oleh siapa pun dari halaman web.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {superAdmins.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white px-3 py-1 text-xs font-extrabold text-[#0F172A] dark:bg-[#0F172A] dark:text-[#FDE68A]"
                  >
                    <Lock className="h-3 w-3 text-[#D4AF37]" />
                    {email}
                  </span>
                ))}
              </div>
            </div>

            {/* Form Tambah Co-Admin / Moderator Panitia */}
            <form
              onSubmit={handleAddAdmin}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                Tambah Admin / Moderator Panitia
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                <strong>Moderator Mading:</strong> hanya lihat Overview &amp;
                moderasi Mading. <strong>Admin Penuh:</strong> bisa kelola
                Mading, Kating, Sekolah &amp; Kontrol Expo (tidak bisa ubah
                daftar Admin).
              </p>

              <div className="mt-3.5 grid gap-3 sm:grid-cols-12">
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="nama.nim@student.itera.ac.id"
                  className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:col-span-5"
                />
                <select
                  value={newAdminRole}
                  onChange={(e) =>
                    setNewAdminRole(e.target.value as "moderator" | "admin")
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-white sm:col-span-3"
                >
                  <option
                    value="moderator"
                    className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                  >
                    Moderator Mading
                  </option>
                  <option
                    value="admin"
                    className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                  >
                    Admin Penuh
                  </option>
                </select>
                <input
                  type="text"
                  maxLength={100}
                  value={newAdminNotes}
                  onChange={(e) => setNewAdminNotes(e.target.value)}
                  placeholder="Catatan (mis. Divisi Humas)"
                  className="h-10 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:col-span-4"
                />
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={addingAdmin}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-extrabold text-[#F59E0B] transition hover:bg-slate-800 disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                >
                  {addingAdmin ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Berikan Akses
                </button>
              </div>
            </form>

            {/* Daftar Co-Admin Terdaftar */}
            {adminsLoading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-10 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0F172A]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#F59E0B]" />
                Memuat daftar admin...
              </div>
            ) : coAdmins.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-400">
                Belum ada co-admin panitia tambahan. Saat ini hanya akun Super
                Admin lo yang memiliki akses.
              </div>
            ) : (
              <div className="space-y-2.5">
                {coAdmins.map((adm) => {
                  const busy = busyAdminEmail === adm.email;
                  return (
                    <div
                      key={adm.email}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Shield className="h-4 w-4 text-[#F59E0B]" />
                          <span className="break-all font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                            {adm.email}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {adm.notes ? `${adm.notes} • ` : ""}Ditambahkan{" "}
                          {formatDateTime(adm.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          disabled={busy}
                          value={adm.role}
                          onChange={(e) =>
                            void handleChangeCoAdminRole(
                              adm.email,
                              e.target.value as "admin" | "moderator"
                            )
                          }
                          className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100"
                        >
                          <option
                            value="moderator"
                            className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                          >
                            Moderator Mading
                          </option>
                          <option
                            value="admin"
                            className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                          >
                            Admin Penuh
                          </option>
                        </select>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRevokeCoAdmin(adm.email)}
                          className="inline-flex h-9 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-extrabold text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Cabut
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
