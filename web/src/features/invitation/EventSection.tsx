import Image from "next/image";
import Countdown from "@/components/Countdown";
import ShareActions from "@/components/ShareActions";
import TiltCard from "@/components/TiltCard";
import type { EventContent } from "@/content/types";
import { formatEventDate, formatEventTime, getDateParts } from "@/lib/event";

export default function EventSection({
  event,
  siteUrl,
}: {
  event: EventContent;
  siteUrl: string;
}) {
  const parts = getDateParts(event.startsAt, event.timezone);
  const time = formatEventTime(event.startsAt, event.timezone);
  const fullDate = formatEventDate(event.startsAt, event.timezone);

  return (
    <section id="event" className="section">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">The Celebration · Thông tin buổi lễ</p>
          <h2 className="section-title">Cùng mình đón chào ngày đặc biệt</h2>
          <p className="section-lede">
            Mình rất vui nếu bạn có thể cùng mình chia sẻ cột mốc này. Dưới đây là
            thời gian và địa điểm để bạn sắp xếp lịch.
          </p>
        </div>

        <div className="event-wrap" data-reveal>
          <TiltCard maxTilt={3} className="ticket-tilt">
            <div className="ticket">
            <div className="ticket__main">
              <div className="ticket__date">
                <span className="ticket__day">{parts.day}</span>
                <span>
                  <span className="ticket__month">Tháng {parts.month}</span>
                  <br />
                  <span className="ticket__year">{parts.year}</span>
                </span>
              </div>
              <p className="ticket__class">Graduation Celebration · Class of 2026</p>
              <p className="ticket__time">
                <span aria-hidden="true">◷</span>
                {time} · {parts.weekday}
              </p>
              <div className="ticket__venue">
                <strong>{event.venueLabel}</strong>
                <span>{event.venueAddress ?? "Địa chỉ chi tiết đang cập nhật."}</span>
              </div>
              <p className="field-hint" style={{ marginTop: 18 }}>
                Múi giờ Việt Nam (UTC+07:00). {fullDate}.
              </p>
              <Countdown startsAt={event.startsAt} />
            </div>

            <aside className="ticket__side">
              <div>
                <h3>Lưu vào lịch</h3>
                <p style={{ marginTop: 8, color: "rgba(255,255,255,0.66)", fontSize: 14 }}>
                  Thêm sự kiện vào Google Calendar, Apple Calendar hoặc ứng dụng lịch
                  của bạn.
                </p>
              </div>
              <div className="ticket__qr">
                <Image
                  src="/api/qr?size=180"
                  alt="Mã QR dẫn tới thiệp mời"
                  width={92}
                  height={92}
                />
                <span>
                  Quét mã
                  <br />
                  để mở thiệp
                  <br />
                  trên điện thoại
                </span>
              </div>
              <ShareActions
                url={siteUrl}
                title={`Lễ tốt nghiệp của ${event.graduateName}`}
                mapsUrl={event.mapsUrl}
                icsUrl="/api/calendar"
              />
            </aside>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
