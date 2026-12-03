import QRCode from "qrcode";
import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/lib/site";

export const runtime = "nodejs";
export const revalidate = 300;

export async function GET(request: NextRequest) {
  const requested = Number.parseInt(
    request.nextUrl.searchParams.get("size") ?? "320",
    10,
  );
  const size = Math.min(720, Math.max(160, Number.isFinite(requested) ? requested : 320));

  const buffer = await QRCode.toBuffer(getSiteUrl(), {
    type: "png",
    width: size,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#263d56ff", light: "#ffffffff" },
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
