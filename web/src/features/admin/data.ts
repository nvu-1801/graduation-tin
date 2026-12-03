import type { SupabaseClient } from "@supabase/supabase-js";
import { getPublicStorageUrl } from "@/lib/supabase/public";

export interface AdminEvent {
  id: string;
  graduateName: string;
  university: string | null;
  major: string | null;
  introduction: string | null;
  quote: string | null;
  portraitPath: string | null;
  portraitUrl: string | null;
  startsAt: string;
  timezone: string;
  venueLabel: string;
  venueAddress: string | null;
  mapsUrl: string | null;
  rsvpOpen: boolean;
  maxCompanions: number;
  isPublished: boolean;
  updatedAt: string | null;
}

export interface AdminGallery {
  id: string;
  storagePath: string;
  url: string;
  alt: string;
  caption: string | null;
  displayOrder: number;
  isPublished: boolean;
}

export interface AdminJourney {
  id: string;
  yearLabel: string;
  title: string;
  description: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface AdminWish {
  id: string;
  displayName: string;
  body: string;
  status: "pending" | "approved" | "rejected";
  consent: boolean;
  createdAt: string;
}

export interface AdminRsvp {
  id: string;
  guestName: string;
  attendance: "attending" | "declined";
  accompanyingGuests: number;
  privateMessage: string | null;
  createdAt: string;
}

export interface AdminStats {
  total: number;
  attending: number;
  declined: number;
  companions: number;
  headcount: number;
  pendingWishes: number;
  approvedWishes: number;
}

export interface AdminData {
  event: AdminEvent | null;
  gallery: AdminGallery[];
  journey: AdminJourney[];
  wishes: AdminWish[];
  rsvps: AdminRsvp[];
  stats: AdminStats;
  error: string | null;
}

const EMPTY_STATS: AdminStats = {
  total: 0,
  attending: 0,
  declined: 0,
  companions: 0,
  headcount: 0,
  pendingWishes: 0,
  approvedWishes: 0,
};

export async function loadAdminData(supabase: SupabaseClient): Promise<AdminData> {
  const eventResult = await supabase
    .from("event_info")
    .select(
      "id, graduate_name, university, major, introduction, quote, portrait_path, starts_at, timezone, venue_label, venue_address, maps_url, rsvp_open, max_companions, is_published, updated_at",
    )
    .eq("singleton_key", "main")
    .maybeSingle();

  if (eventResult.error) {
    return {
      event: null,
      gallery: [],
      journey: [],
      wishes: [],
      rsvps: [],
      stats: EMPTY_STATS,
      error:
        "Chưa đọc được bảng dữ liệu. Hãy chạy migration Supabase và kiểm tra RLS cho admin.",
    };
  }

  const row = eventResult.data;
  const event: AdminEvent | null = row
    ? {
        id: row.id,
        graduateName: row.graduate_name,
        university: row.university,
        major: row.major,
        introduction: row.introduction,
        quote: row.quote,
        portraitPath: row.portrait_path,
        portraitUrl: getPublicStorageUrl(row.portrait_path),
        startsAt: row.starts_at,
        timezone: row.timezone,
        venueLabel: row.venue_label,
        venueAddress: row.venue_address,
        mapsUrl: row.maps_url,
        rsvpOpen: row.rsvp_open,
        maxCompanions: row.max_companions,
        isPublished: row.is_published,
        updatedAt: row.updated_at,
      }
    : null;

  const eventId = event?.id ?? null;

  const [galleryResult, journeyResult, wishesResult, rsvpResult] = await Promise.all([
    eventId
      ? supabase
          .from("gallery")
          .select("id, storage_path, alt_text, caption, display_order, is_published")
          .eq("event_id", eventId)
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    eventId
      ? supabase
          .from("journey")
          .select("id, year_label, title, description, display_order, is_published")
          .eq("event_id", eventId)
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    eventId
      ? supabase
          .from("wishes")
          .select("id, display_name, body, approval_status, consent_to_publish, created_at")
          .eq("event_id", eventId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    eventId
      ? supabase
          .from("rsvps")
          .select("id, guest_name, attendance, accompanying_guests, private_message, created_at")
          .eq("event_id", eventId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  const gallery: AdminGallery[] = (galleryResult.data ?? [])
    .map((item) => {
      const url = getPublicStorageUrl(item.storage_path);
      if (!url) return null;
      return {
        id: item.id,
        storagePath: item.storage_path,
        url,
        alt: item.alt_text ?? "",
        caption: item.caption,
        displayOrder: item.display_order ?? 0,
        isPublished: Boolean(item.is_published),
      } satisfies AdminGallery;
    })
    .filter((item): item is AdminGallery => item !== null);

  const journey: AdminJourney[] = (journeyResult.data ?? []).map((item) => ({
    id: item.id,
    yearLabel: item.year_label ?? "",
    title: item.title ?? "",
    description: item.description ?? "",
    displayOrder: item.display_order ?? 0,
    isPublished: Boolean(item.is_published),
  }));

  const wishes: AdminWish[] = (wishesResult.data ?? []).map((item) => ({
    id: item.id,
    displayName: item.display_name ?? "",
    body: item.body ?? "",
    status: item.approval_status,
    consent: Boolean(item.consent_to_publish),
    createdAt: item.created_at,
  }));

  const rsvps: AdminRsvp[] = (rsvpResult.data ?? []).map((item) => ({
    id: item.id,
    guestName: item.guest_name ?? "",
    attendance: item.attendance,
    accompanyingGuests: item.accompanying_guests ?? 0,
    privateMessage: item.private_message,
    createdAt: item.created_at,
  }));

  const attending = rsvps.filter((item) => item.attendance === "attending");
  const companions = attending.reduce((sum, item) => sum + item.accompanyingGuests, 0);
  const stats: AdminStats = {
    total: rsvps.length,
    attending: attending.length,
    declined: rsvps.length - attending.length,
    companions,
    headcount: attending.length + companions,
    pendingWishes: wishes.filter((item) => item.status === "pending").length,
    approvedWishes: wishes.filter((item) => item.status === "approved").length,
  };

  return { event, gallery, journey, wishes, rsvps, stats, error: null };
}

export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const formatted = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return formatted.replace(" ", "T");
}

export function formatAdminDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
