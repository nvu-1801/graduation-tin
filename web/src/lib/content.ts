import { unstable_cache } from "next/cache";
import { DEFAULT_EVENT } from "@/content/defaults";
import type {
  EventContent,
  GalleryItem,
  JourneyItem,
  PublicContent,
  WishItem,
} from "@/content/types";
import {
  createPublicClient,
  getPublicStorageUrl,
} from "@/lib/supabase/public";

type EventRow = {
  id: string;
  graduate_name: string;
  university: string | null;
  major: string | null;
  introduction: string | null;
  quote: string | null;
  portrait_path: string | null;
  starts_at: string;
  timezone: string;
  venue_label: string;
  venue_address: string | null;
  maps_url: string | null;
  rsvp_open: boolean;
  max_companions: number;
  music_path: string | null;
  updated_at: string | null;
};

export function mapEventRow(row: EventRow): EventContent {
  return {
    id: row.id,
    graduateName: row.graduate_name,
    university: row.university,
    major: row.major,
    introduction: row.introduction,
    quote: row.quote,
    portraitUrl: getPublicStorageUrl(row.portrait_path),
    startsAt: row.starts_at,
    timezone: row.timezone ?? "Asia/Ho_Chi_Minh",
    venueLabel: row.venue_label,
    venueAddress: row.venue_address,
    mapsUrl: row.maps_url,
    rsvpOpen: row.rsvp_open,
    maxCompanions: row.max_companions,
    musicUrl: getPublicStorageUrl(row.music_path),
    updatedAt: row.updated_at,
  };
}

async function loadPublicContent(): Promise<PublicContent> {
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      event: DEFAULT_EVENT,
      journey: [],
      gallery: [],
      wishes: [],
      source: "defaults",
      setupError: "Supabase chưa được cấu hình.",
    };
  }

  const eventResult = await supabase
    .from("event_info")
    .select(
      "id, graduate_name, university, major, introduction, quote, portrait_path, starts_at, timezone, venue_label, venue_address, maps_url, rsvp_open, max_companions, music_path, updated_at",
    )
    .eq("singleton_key", "main")
    .eq("is_published", true)
    .maybeSingle<EventRow>();

  if (eventResult.error || !eventResult.data) {
    return {
      event: DEFAULT_EVENT,
      journey: [],
      gallery: [],
      wishes: [],
      source: "defaults",
      setupError: eventResult.error
        ? "Chưa đọc được dữ liệu sự kiện từ Supabase. Kiểm tra migration/RLS."
        : "Chưa có event_info được publish. Đang hiển thị nội dung mặc định.",
    };
  }

  const event = mapEventRow(eventResult.data);

  const [journeyResult, galleryResult, wishesResult] = await Promise.all([
    supabase
      .from("journey")
      .select("id, year_label, title, description, image_path")
      .eq("event_id", event.id)
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("gallery")
      .select("id, storage_path, alt_text, caption, width, height")
      .eq("event_id", event.id)
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("wishes")
      .select("id, display_name, body, created_at")
      .eq("event_id", event.id)
      .eq("approval_status", "approved")
      .eq("consent_to_publish", true)
      .order("created_at", { ascending: false })
      .limit(60),
  ]);

  const journey: JourneyItem[] = (journeyResult.data ?? []).map((row) => ({
    id: row.id as string,
    yearLabel: (row.year_label as string) ?? "",
    title: (row.title as string) ?? "",
    description: (row.description as string) ?? "",
    imageUrl: getPublicStorageUrl(row.image_path as string | null),
  }));

  const gallery: GalleryItem[] = (galleryResult.data ?? [])
    .map((row) => {
      const url = getPublicStorageUrl(row.storage_path as string);
      if (!url) return null;
      return {
        id: row.id as string,
        url,
        alt: (row.alt_text as string) || "Ảnh kỷ niệm tốt nghiệp",
        caption: (row.caption as string | null) ?? null,
        width: Number(row.width ?? 0),
        height: Number(row.height ?? 0),
      } satisfies GalleryItem;
    })
    .filter((item): item is GalleryItem => item !== null);

  const wishes: WishItem[] = (wishesResult.data ?? []).map((row) => ({
    id: row.id as string,
    displayName: (row.display_name as string) ?? "",
    body: (row.body as string) ?? "",
    createdAt: (row.created_at as string) ?? new Date().toISOString(),
  }));

  return {
    event,
    journey,
    gallery,
    wishes,
    source: "supabase",
    setupError: null,
  };
}

export const getPublicContent = unstable_cache(
  loadPublicContent,
  ["graduation-tin-public-content"],
  { revalidate: 60, tags: ["content"] },
);
