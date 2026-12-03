import { getPublicContent } from "@/lib/content";
import { getIcsWindow, toIcsUtc } from "@/lib/event";

export const revalidate = 60;

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export async function GET() {
  const { event } = await getPublicContent();
  const { start, end } = getIcsWindow(event.startsAt);
  const summary = `Lễ tốt nghiệp của ${event.graduateName}`;
  const location = [event.venueLabel, event.venueAddress].filter(Boolean).join(", ");
  const description =
    "Trân trọng mời bạn đến dự lễ tốt nghiệp. Thời lượng hiển thị trong lịch là dự kiến; vui lòng xem thiệp để biết thông tin mới nhất.";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Graduation Tin//The Golden Chapter//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-TIMEZONE:Asia/Ho_Chi_Minh",
    "BEGIN:VEVENT",
    "UID:graduation-tin-2026-12-20@the-golden-chapter",
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new Response(`${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="thiep-moi-tot-nghiep.ics"',
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
