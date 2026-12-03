import { createHash, createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface IntakeResult {
  ok: boolean;
  status: number;
  code: string;
  message: string;
  duplicate?: boolean;
  retryAfter?: number;
}

const RATE_LIMIT_FALLBACK_SECONDS = 600;

/**
 * Nguồn request: ưu tiên header hạ tầng Vercel, sau đó IP kết nối.
 * Không lưu IP thô; chỉ gửi HMAC sang database.
 */
export function getSourceHash(request: NextRequest): string {
  const forwarded = request.headers.get("x-vercel-forwarded-for")
    ?? request.headers.get("x-forwarded-for")
    ?? "";
  const ip = forwarded.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
  const secret =
    process.env.INTAKE_HASH_SECRET ??
    process.env.SUPABASE_SECRET_KEY ??
    "dev-only-intake-secret";
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export function hashPayload(payload: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

interface RpcErrorLike {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
}

function mapRpcError(error: RpcErrorLike | null, fallbackMessage: string): IntakeResult {
  const raw = `${error?.message ?? ""} ${error?.details ?? ""}`.toUpperCase();
  if (raw.includes("RATE_LIMITED") || raw.includes("RATE_LIMIT")) {
    return {
      ok: false,
      status: 429,
      code: "RATE_LIMITED",
      message: "Bạn đã gửi hơi nhiều lần. Vui lòng thử lại sau vài phút.",
      retryAfter: RATE_LIMIT_FALLBACK_SECONDS,
    };
  }
  if (raw.includes("SUBMISSION_CONFLICT")) {
    return {
      ok: false,
      status: 409,
      code: "SUBMISSION_CONFLICT",
      message:
        "Mã gửi này đã được dùng với nội dung khác. Hãy tải lại trang rồi thử lại.",
    };
  }
  if (raw.includes("RSVP_CLOSED")) {
    return {
      ok: false,
      status: 409,
      code: "RSVP_CLOSED",
      message: "RSVP đã đóng. Bạn vẫn có thể gửi lời chúc.",
    };
  }
  if (raw.includes("COMPANIONS_EXCEEDED")) {
    return {
      ok: false,
      status: 400,
      code: "COMPANIONS_EXCEEDED",
      message: "Số người đi cùng vượt giới hạn hiện tại.",
    };
  }
  if (raw.includes("INVALID_")) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_INPUT",
      message: "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.",
    };
  }
  return {
    ok: false,
    status: 503,
    code: "DB_ERROR",
    message: fallbackMessage,
  };
}

export async function submitRsvp(params: {
  eventId: string;
  clientSubmissionId: string;
  guestName: string;
  attendance: "attending" | "declined";
  accompanyingGuests: number;
  privateMessage: string | null;
  publicWish: {
    displayName: string;
    body: string;
    consentToPublish: true;
  } | null;
  sourceHash: string;
  payloadHash: string;
}): Promise<IntakeResult> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      status: 503,
      code: "NOT_CONFIGURED",
      message:
        "Hệ thống chưa kết nối cơ sở dữ liệu. Vui lòng thử lại sau hoặc liên hệ chủ thiệp.",
    };
  }

  const { data, error } = await admin.rpc("intake_rsvp", {
    p_event_id: params.eventId,
    p_client_submission_id: params.clientSubmissionId,
    p_guest_name: params.guestName,
    p_attendance: params.attendance,
    p_accompanying_guests: params.accompanyingGuests,
    p_private_message: params.privateMessage,
    p_public_wish: params.publicWish,
    p_source_hash: params.sourceHash,
    p_payload_hash: params.payloadHash,
  });

  if (error) {
    return mapRpcError(
      error,
      "Chưa lưu được phản hồi. Thông tin bạn nhập vẫn được giữ để thử lại.",
    );
  }

  const result = (data ?? {}) as { duplicate?: boolean };
  return {
    ok: true,
    status: result.duplicate ? 200 : 201,
    code: "OK",
    message: "Mình đã nhận được phản hồi của bạn. Cảm ơn bạn nhé!",
    duplicate: Boolean(result.duplicate),
  };
}

export async function submitWish(params: {
  eventId: string;
  clientSubmissionId: string;
  displayName: string;
  body: string;
  sourceHash: string;
  payloadHash: string;
}): Promise<IntakeResult> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      status: 503,
      code: "NOT_CONFIGURED",
      message:
        "Hệ thống chưa kết nối cơ sở dữ liệu. Vui lòng thử lại sau hoặc liên hệ chủ thiệp.",
    };
  }

  const { data, error } = await admin.rpc("intake_wish", {
    p_event_id: params.eventId,
    p_client_submission_id: params.clientSubmissionId,
    p_display_name: params.displayName,
    p_body: params.body,
    p_source_hash: params.sourceHash,
    p_payload_hash: params.payloadHash,
  });

  if (error) {
    return mapRpcError(
      error,
      "Chưa gửi được lời chúc. Nội dung bạn nhập vẫn được giữ để thử lại.",
    );
  }

  const result = (data ?? {}) as { duplicate?: boolean };
  return {
    ok: true,
    status: result.duplicate ? 200 : 201,
    code: "OK",
    message: "Đã nhận lời chúc, đang chờ duyệt. Cảm ơn bạn!",
    duplicate: Boolean(result.duplicate),
  };
}

export function getEventId(): string | null {
  return process.env.EVENT_ID ?? process.env.NEXT_PUBLIC_EVENT_ID ?? null;
}

/** EVENT_ID cố định từ env; nếu lệch DB thì fallback về event đang publish. */
export async function resolveEventId(): Promise<string | null> {
  const configured = getEventId();
  const { createPublicClient } = await import("@/lib/supabase/public");
  const supabase = createPublicClient();
  if (!supabase) return configured;

  if (configured) {
    const { data } = await supabase
      .from("event_info")
      .select("id")
      .eq("id", configured)
      .eq("is_published", true)
      .maybeSingle<{ id: string }>();
    if (data?.id) return data.id;
  }

  const { data } = await supabase
    .from("event_info")
    .select("id")
    .eq("singleton_key", "main")
    .eq("is_published", true)
    .maybeSingle<{ id: string }>();

  return data?.id ?? configured;
}

export function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin form posts/navigation không gửi Origin.
  const allowed = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site) allowed.push(site);
  if (allowed.length === 0) {
    // Chưa cấu hình: chỉ chấp nhận origin trùng host của request.
    try {
      return new URL(origin).host === request.nextUrl.host;
    } catch {
      return false;
    }
  }
  return allowed.some((value) => {
    try {
      return new URL(value).origin === origin;
    } catch {
      return value === origin;
    }
  });
}
