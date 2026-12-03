import { NextResponse, type NextRequest } from "next/server";
import { MAX_BODY_BYTES, firstIssue, normalizeWishPayload, wishSchema } from "@/shared/submission-schema";
import {
  getSourceHash,
  hashPayload,
  isAllowedOrigin,
  resolveEventId,
  submitWish,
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

  const parsed = wishSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", firstIssue(parsed.error));
  }

  const input = parsed.data;
  const eventId = await resolveEventId();
  if (!eventId) {
    return errorResponse(
      503,
      "NOT_CONFIGURED",
      "Hệ thống chưa sẵn sàng nhận lời chúc. Vui lòng thử lại sau.",
    );
  }

  const result = await submitWish({
    eventId,
    clientSubmissionId: input.clientSubmissionId,
    displayName: input.displayName,
    body: input.body,
    sourceHash: getSourceHash(request),
    payloadHash: hashPayload(normalizeWishPayload(input)),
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
