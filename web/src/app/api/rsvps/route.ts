import { NextResponse, type NextRequest } from "next/server";
import { MAX_BODY_BYTES, firstIssue, normalizeRsvpPayload, rsvpSchema } from "@/shared/submission-schema";
import {
  hashPayload,
  isAllowedOrigin,
  resolveEventId,
  submitRsvp,
  getSourceHash,
} from "@/server/intake";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorResponse(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json(
    { ok: false, code, message, ...extra },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return errorResponse(403, "FORBIDDEN_ORIGIN", "Nguồn gửi không hợp lệ.");
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return errorResponse(415, "UNSUPPORTED_MEDIA_TYPE", "Cần gửi JSON.");
  }

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return errorResponse(413, "PAYLOAD_TOO_LARGE", "Nội dung gửi quá lớn.");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400, "INVALID_JSON", "JSON không hợp lệ.");
  }

  const parsed = rsvpSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", firstIssue(parsed.error));
  }

  const input = parsed.data;
  const eventId = await resolveEventId();
  if (!eventId) {
    return errorResponse(
      503,
      "NOT_CONFIGURED",
      "Hệ thống chưa sẵn sàng nhận phản hồi. Vui lòng thử lại sau.",
    );
  }

  const result = await submitRsvp({
    eventId,
    clientSubmissionId: input.clientSubmissionId,
    guestName: input.guestName,
    attendance: input.attendance,
    accompanyingGuests: input.attendance === "declined" ? 0 : input.accompanyingGuests,
    privateMessage: input.privateMessage,
    publicWish: input.publicWish ?? null,
    sourceHash: getSourceHash(request),
    payloadHash: hashPayload(normalizeRsvpPayload(input)),
  });

  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (result.retryAfter) headers["Retry-After"] = String(result.retryAfter);

  return NextResponse.json(
    {
      ok: result.ok,
      code: result.code,
      message: result.message,
      duplicate: result.duplicate ?? false,
    },
    { status: result.status, headers },
  );
}

export function GET() {
  return errorResponse(405, "METHOD_NOT_ALLOWED", "Chỉ hỗ trợ POST.");
}
