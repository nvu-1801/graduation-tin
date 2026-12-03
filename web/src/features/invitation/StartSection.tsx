import type { EventContent } from "@/content/types";
import { formatEventTime, getDateParts } from "@/lib/event";

export default function StartSection({ event }: { event: EventContent }) {
  const parts = getDateParts(event.startsAt, event.timezone);
  const time = formatEventTime(event.startsAt, event.timezone);

  return (
    <section id="start" className="section">
      <div className="container">
        <div className="start-band" data-reveal>
          <p className="eyebrow" style={{ color: "rgba(216,195,154,0.92)", justifyContent: "center" }}>
            The Celebration Begins · Giờ bắt đầu
          </p>
          <p className="start-band__time">{time}</p>
          <p className="start-band__date">
            {parts.weekday} · {parts.day}/{parts.month}/{parts.year}
          </p>
          <p className="start-band__note">
            Một mốc duy nhất trong ngày: {event.venueLabel}
            {event.venueAddress ? ` · ${event.venueAddress}` : ""}. Hẹn gặp bạn đúng giờ.
          </p>
        </div>
      </div>
    </section>
  );
}
