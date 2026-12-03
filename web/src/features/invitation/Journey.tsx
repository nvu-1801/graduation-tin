import type { JourneyItem } from "@/content/types";

export default function Journey({ items }: { items: JourneyItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="journey" className="section">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">The Journey · Hành trình</p>
          <h2 className="section-title">Những mốc đáng nhớ</h2>
          <p className="section-lede">
            Một vài dấu mốc trên chặng đường vừa qua, được cập nhật bởi chủ thiệp.
          </p>
        </div>

        <ol className="journey-list">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="journey-item"
              data-reveal
              style={{ "--reveal-delay": `${Math.min(index * 70, 280)}ms` } as React.CSSProperties}
            >
              <span className="journey-item__year">{item.yearLabel}</span>
              <h3 className="journey-item__title">{item.title}</h3>
              <p className="journey-item__desc">{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
