"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/admin-auth";

const BUCKET = "graduation-public";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function refresh(tab: string, notice?: string, error?: string): never {
  const params = new URLSearchParams({ tab });
  if (notice) params.set("notice", notice);
  if (error) params.set("error", error);
  redirect(`/admin?${params.toString()}`);
}

function refreshContent(tab: string, notice?: string, error?: string): never {
  revalidateTag("content");
  revalidatePath("/");
  revalidatePath("/admin");
  refresh(tab, notice, error);
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullable(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  return value.length > 0 ? value : null;
}

function numberValue(formData: FormData, key: string, fallback: number): number {
  const parsed = Number.parseInt(text(formData, key), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function checkbox(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function localDateTimeToIso(value: string): string | null {
  if (!value) return null;
  // input datetime-local: 2026-12-20T08:00 (giờ Việt Nam)
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return `${value}:00+07:00`;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

async function ensureEventId(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
): Promise<string | null> {
  const { data } = await supabase
    .from("event_info")
    .select("id")
    .eq("singleton_key", "main")
    .maybeSingle<{ id: string }>();
  return data?.id ?? null;
}

export async function signOutAction(): Promise<void> {
  const { createSupabaseServerClient } = await import("@/lib/supabase/server");
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveEventAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();

  const startsAt = localDateTimeToIso(text(formData, "startsAt"));
  if (!startsAt) refresh("content", undefined, "Ngày giờ chưa hợp lệ.");

  const graduateName = text(formData, "graduateName");
  if (graduateName.length < 2) refresh("content", undefined, "Tên cần ít nhất 2 ký tự.");

  const venueLabel = text(formData, "venueLabel");
  if (!venueLabel) refresh("content", undefined, "Cần nhập địa điểm.");

  const maxCompanions = Math.min(20, Math.max(0, numberValue(formData, "maxCompanions", 5)));

  const payload = {
    singleton_key: "main",
    graduate_name: graduateName,
    university: nullable(formData, "university"),
    major: nullable(formData, "major"),
    introduction: nullable(formData, "introduction"),
    quote: nullable(formData, "quote"),
    starts_at: startsAt,
    timezone: "Asia/Ho_Chi_Minh",
    venue_label: venueLabel,
    venue_address: nullable(formData, "venueAddress"),
    maps_url: nullable(formData, "mapsUrl"),
    rsvp_open: checkbox(formData, "rsvpOpen"),
    max_companions: maxCompanions,
    is_published: checkbox(formData, "isPublished"),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("event_info")
    .upsert(payload, { onConflict: "singleton_key" });

  if (error) refresh("content", undefined, `Không lưu được nội dung: ${error.message}`);
  refreshContent("content", "Đã lưu thông tin sự kiện.");
}

export async function uploadPortraitAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const file = formData.get("portrait");
  if (!(file instanceof File) || file.size === 0) {
    refresh("content", undefined, "Chưa chọn ảnh chân dung.");
  }
  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) refresh("content", undefined, "Chỉ nhận JPEG, PNG, WebP hoặc AVIF.");
  if (file.size > MAX_IMAGE_BYTES) refresh("content", undefined, "Ảnh tối đa 5MB.");

  const path = `portrait/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) refresh("content", undefined, `Tải ảnh lên thất bại: ${uploadError.message}`);

  const eventId = await ensureEventId(supabase);
  if (!eventId) {
    refresh("content", undefined, "Hãy lưu thông tin sự kiện trước khi tải ảnh.");
  }

  const { error } = await supabase
    .from("event_info")
    .update({ portrait_path: path, updated_at: new Date().toISOString() })
    .eq("id", eventId);
  if (error) refresh("content", undefined, `Không cập nhật được ảnh: ${error.message}`);
  refreshContent("content", "Đã cập nhật ảnh chân dung.");
}

export async function uploadGalleryAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const eventId = await ensureEventId(supabase);
  if (!eventId) refresh("gallery", undefined, "Hãy lưu thông tin sự kiện trước.");

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    refresh("gallery", undefined, "Chưa chọn ảnh.");
  }
  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) refresh("gallery", undefined, "Chỉ nhận JPEG, PNG, WebP hoặc AVIF.");
  if (file.size > MAX_IMAGE_BYTES) refresh("gallery", undefined, "Ảnh tối đa 5MB.");

  const alt = text(formData, "alt") || "Ảnh kỷ niệm tốt nghiệp";
  const caption = nullable(formData, "caption");
  const path = `gallery/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) refresh("gallery", undefined, `Tải ảnh lên thất bại: ${uploadError.message}`);

  const { data: last } = await supabase
    .from("gallery")
    .select("display_order")
    .eq("event_id", eventId)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle<{ display_order: number }>();

  const { error } = await supabase.from("gallery").insert({
    event_id: eventId,
    storage_path: path,
    alt_text: alt,
    caption,
    width: 0,
    height: 0,
    display_order: (last?.display_order ?? 0) + 10,
    is_published: true,
  });
  if (error) refresh("gallery", undefined, `Không lưu được ảnh: ${error.message}`);
  refreshContent("gallery", "Đã thêm ảnh vào thư viện.");
}

export async function updateGalleryAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  if (!id) refresh("gallery", undefined, "Thiếu ID ảnh.");

  const { error } = await supabase
    .from("gallery")
    .update({
      alt_text: text(formData, "alt") || "Ảnh kỷ niệm tốt nghiệp",
      caption: nullable(formData, "caption"),
      display_order: numberValue(formData, "displayOrder", 0),
      is_published: checkbox(formData, "isPublished"),
    })
    .eq("id", id);
  if (error) refresh("gallery", undefined, `Không cập nhật được ảnh: ${error.message}`);
  refreshContent("gallery", "Đã cập nhật thông tin ảnh.");
}

export async function deleteGalleryAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  if (!id) refresh("gallery", undefined, "Thiếu ID ảnh.");

  const { data: row } = await supabase
    .from("gallery")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle<{ storage_path: string }>();

  const { error } = await supabase.from("gallery").delete().eq("id", id);
  if (error) refresh("gallery", undefined, `Không xóa được ảnh: ${error.message}`);

  if (row?.storage_path) {
    await supabase.storage.from(BUCKET).remove([row.storage_path]);
  }
  refreshContent("gallery", "Đã xóa ảnh.");
}

export async function saveJourneyAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const eventId = await ensureEventId(supabase);
  if (!eventId) refresh("journey", undefined, "Hãy lưu thông tin sự kiện trước.");

  const id = text(formData, "id");
  const payload = {
    event_id: eventId,
    year_label: text(formData, "yearLabel"),
    title: text(formData, "title"),
    description: text(formData, "description"),
    display_order: numberValue(formData, "displayOrder", 0),
    is_published: checkbox(formData, "isPublished"),
  };

  if (!payload.title) refresh("journey", undefined, "Cần nhập tiêu đề mốc.");

  const { error } = id
    ? await supabase.from("journey").update(payload).eq("id", id)
    : await supabase.from("journey").insert(payload);

  if (error) refresh("journey", undefined, `Không lưu được mốc: ${error.message}`);
  refreshContent("journey", id ? "Đã cập nhật mốc hành trình." : "Đã thêm mốc hành trình.");
}

export async function deleteJourneyAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  if (!id) refresh("journey", undefined, "Thiếu ID mốc.");
  const { error } = await supabase.from("journey").delete().eq("id", id);
  if (error) refresh("journey", undefined, `Không xóa được mốc: ${error.message}`);
  refreshContent("journey", "Đã xóa mốc hành trình.");
}

export async function setWishStatusAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !["pending", "approved", "rejected"].includes(status)) {
    refresh("wishes", undefined, "Yêu cầu không hợp lệ.");
  }
  const { error } = await supabase
    .from("wishes")
    .update({ approval_status: status })
    .eq("id", id);
  if (error) refresh("wishes", undefined, `Không cập nhật được lời chúc: ${error.message}`);
  refreshContent("wishes", "Đã cập nhật trạng thái lời chúc.");
}

export async function deleteWishAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  if (!id) refresh("wishes", undefined, "Thiếu ID lời chúc.");
  const { error } = await supabase.from("wishes").delete().eq("id", id);
  if (error) refresh("wishes", undefined, `Không xóa được lời chúc: ${error.message}`);
  refreshContent("wishes", "Đã xóa lời chúc.");
}

export async function deleteRsvpAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  if (!id) refresh("rsvps", undefined, "Thiếu ID phản hồi.");
  const { error } = await supabase.from("rsvps").delete().eq("id", id);
  if (error) refresh("rsvps", undefined, `Không xóa được phản hồi: ${error.message}`);
  refresh("rsvps", "Đã xóa phản hồi.");
}

export async function toggleRsvpOpenAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const eventId = await ensureEventId(supabase);
  if (!eventId) refresh("content", undefined, "Chưa có sự kiện.");
  const open = text(formData, "open") === "true";
  const { error } = await supabase
    .from("event_info")
    .update({ rsvp_open: open, updated_at: new Date().toISOString() })
    .eq("id", eventId);
  if (error) refresh("content", undefined, `Không đổi được trạng thái RSVP: ${error.message}`);
  refreshContent("content", open ? "RSVP đang mở." : "RSVP đã đóng.");
}
