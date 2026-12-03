import Image from "next/image";
import type { EventContent } from "@/content/types";
import { getDateParts, formatEventTime } from "@/lib/event";
import TiltCard from "@/components/TiltCard";

export default function Hero({
  event,
  heroImage,
}: {
  event: EventContent;
  heroImage: string | null;
}) {
  const parts = getDateParts(event.startsAt, event.timezone);
  const time = formatEventTime(event.startsAt, event.timezone);

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero__inner">
          <div className="hero__copy">
            <p className="hero__kicker">You are warmly invited</p>
            <h1 className="hero__title">
              {event.graduateName}
              <em>Một chương mới bắt đầu</em>
            </h1>
            <p className="hero__subtitle">
              Graduation Celebration <span aria-hidden="true">·</span> Class of 2026
            </p>
            <div className="hero__meta">
              <span>
                {parts.day}.{parts.month}.{parts.year}
              </span>
              <span>{time}</span>
              <span>{event.venueAddress ?? event.venueLabel}</span>
            </div>
            <p className="hero__lede">
              Một hành trình của ký ức, một khoảnh khắc biết ơn và khởi đầu của
              điều mới.
            </p>
            <div className="hero__actions">
              <a className="btn" href="#rsvp">
                Xác nhận tham dự
              </a>
              <a className="btn btn--ghost" href="#event">
                Thông tin buổi lễ
              </a>
            </div>
          </div>

          <div className="hero__art">
            <TiltCard maxTilt={4}>
              <div className="hero__postcard">
                {heroImage ? (
                  <Image
                    src={heroImage}
                    alt={`Ảnh kỷ niệm của ${event.graduateName}`}
                    fill
                    priority
                    sizes="(max-width: 900px) 92vw, 860px"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <>
                    <Image
                      src="/images/hero-still-life.svg"
                      alt=""
                      fill
                      priority
                      sizes="(max-width: 900px) 92vw, 860px"
                      style={{ objectFit: "cover" }}
                    />
                    <div className="hero__postcard-art hero__postcard-art--overlay">
                      <span className="hero__postcard-monogram" aria-hidden="true">
                        T
                      </span>
                      <span className="hero__postcard-script">The Golden Chapter</span>
                      <span className="hero__postcard-sub">Blue Elegance · 2026</span>
                    </div>
                  </>
                )}
                <span className="hero__postcard-frame" aria-hidden="true" />
                <span className="hero__postcard-label">
                  {heroImage
                    ? "Khoảnh khắc tốt nghiệp"
                    : "The Golden Chapter · Blue Elegance"}
                </span>
              </div>
            </TiltCard>
          </div>

          <div style={{ textAlign: "center" }}>
            <span className="scroll-cue">
              <span className="scroll-cue__line" aria-hidden="true" />
              Cuộn xuống
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
