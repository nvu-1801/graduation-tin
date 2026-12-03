import { ImageResponse } from "next/og";
import { getPublicContent } from "@/lib/content";
import { formatEventDate, formatEventTime } from "@/lib/event";

export const runtime = "nodejs";
export const alt = "Thiệp mời tốt nghiệp của Nguyễn Trọng Tín";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { event } = await getPublicContent();
  const date = formatEventDate(event.startsAt, event.timezone);
  const time = formatEventTime(event.startsAt, event.timezone);
  const venue = [event.venueLabel, event.venueAddress].filter(Boolean).join(" · ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(900px 500px at 15% 0%, #dfe9f1 0%, #f7f3ea 55%, #f2ebdd 100%)",
          color: "#263d56",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: "50%",
              border: "1px solid #b89c69",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              background: "rgba(255,255,255,0.5)",
            }}
          >
            T
          </div>
          <div
            style={{
              fontSize: 18,
              letterSpacing: 6,
              textTransform: "uppercase",
              fontFamily: "Arial, sans-serif",
              color: "#54799b",
            }}
          >
            The Golden Chapter
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              fontSize: 22,
              letterSpacing: 8,
              textTransform: "uppercase",
              color: "#54799b",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Trân trọng kính mời
          </div>
          <div style={{ fontSize: 86, lineHeight: 1.02, letterSpacing: -2 }}>
            {event.graduateName}
          </div>
          <div
            style={{
              fontSize: 38,
              fontStyle: "italic",
              color: "#45617c",
              marginTop: 4,
            }}
          >
            Một chương mới bắt đầu
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid rgba(38,61,86,0.22)",
            paddingTop: 22,
            fontFamily: "Arial, sans-serif",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 26, fontWeight: 600 }}>{`${time} · ${date}`}</div>
            <div style={{ fontSize: 20, color: "#5f7185" }}>{venue}</div>
          </div>
          <div
            style={{
              fontSize: 16,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#b89c69",
            }}
          >
            Blue Elegance
          </div>
        </div>
      </div>
    ),
    size,
  );
}
