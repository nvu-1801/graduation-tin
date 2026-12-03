import Image from "next/image";
import type { EventContent } from "@/content/types";
import TiltCard from "@/components/TiltCard";

export default function About({ event }: { event: EventContent }) {
  const degree = [event.university, event.major].filter(Boolean).join(" · ");

  return (
    <section id="about" className="section">
      <div className="container">
        <div className="about-grid">
          <div data-reveal>
            <div className="portrait-frame">
              <TiltCard maxTilt={4}>
                <div className="portrait-frame__mat">
                  <div className="portrait-frame__image">
                    {event.portraitUrl ? (
                      <Image
                        src={event.portraitUrl}
                        alt={`Chân dung ${event.graduateName}`}
                        fill
                        sizes="(max-width: 900px) 86vw, 430px"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <div className="portrait-placeholder">
                        <strong aria-hidden="true">T</strong>
                        <span>Ảnh chân dung</span>
                        <span style={{ letterSpacing: "0.08em", textTransform: "none" }}>
                          Cập nhật trong trang quản trị
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </TiltCard>
              <p className="portrait-frame__caption">The Golden Chapter · 2026</p>
            </div>
          </div>

          <div
            className="about-copy"
            data-reveal
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <p className="eyebrow">The Graduate · Về người tốt nghiệp</p>
            <h2 className="about-copy__title">Một hành trình đáng để kỷ niệm</h2>
            <p className="about-name">{event.graduateName}</p>
            <p className={`about-degree${degree ? "" : " is-placeholder"}`}>
              {degree || "Trường & ngành · đang cập nhật"}
            </p>
            <p className="about-class">Class of 2026</p>
            <p className="about-intro">
              {event.introduction ??
                "Mỗi chặng đường đều có những bài học và sự đồng hành đáng quý. Mình rất vui được chia sẻ cột mốc này cùng bạn."}
            </p>
            {event.quote ? (
              <blockquote className="about-quote">{event.quote}</blockquote>
            ) : null}
            <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a className="btn" href="#event">
                Xem thông tin buổi lễ
              </a>
              <a className="btn btn--ghost" href="#gallery">
                Mở thư viện ảnh
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
