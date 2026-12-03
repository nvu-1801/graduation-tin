"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_PLACEHOLDERS } from "@/content/defaults";
import type { GalleryItem } from "@/content/types";
import TiltCard from "@/components/TiltCard";

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setActiveIndex(null);
    lastFocus.current?.focus();
  }, []);

  const move = useCallback(
    (direction: number) => {
      setActiveIndex((current) => {
        if (current === null) return current;
        return (current + direction + items.length) % items.length;
      });
    },
    [items.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex, close, move]);

  const active = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div
        className={`gallery-grid${items.length === 0 ? " gallery-grid--placeholder" : ""}`}
      >
        {items.length === 0
          ? GALLERY_PLACEHOLDERS.map((placeholder) => (
              <div
                key={placeholder.key}
                className={`gallery-card gallery-card--placeholder${placeholder.wide ? " gallery-card--wide" : ""}`}
                aria-label={`${placeholder.title} — ${placeholder.note}`}
              >
                <div className="gallery-placeholder">
                  <strong>{placeholder.title}</strong>
                  <span>{placeholder.note}</span>
                </div>
              </div>
            ))
          : items.map((item, index) => (
              <TiltCard
                key={item.id}
                className="gallery-card"
                maxTilt={4}
              >
                <button
                  type="button"
                  className="gallery-card"
                  style={{ position: "absolute", inset: 0, borderRadius: 0 }}
                  onClick={(event) => {
                    lastFocus.current = event.currentTarget;
                    setActiveIndex(index);
                  }}
                  aria-label={`Mở ảnh: ${item.alt}`}
                >
                  <Image
                    src={item.url}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 900px) 50vw, 25vw"
                    style={{ objectFit: "cover" }}
                  />
                  {item.caption ? (
                    <span className="gallery-card__caption">{item.caption}</span>
                  ) : null}
                </button>
              </TiltCard>
            ))}
      </div>

      {active ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button
            ref={closeRef}
            type="button"
            className="lightbox__close"
            onClick={close}
            aria-label="Đóng"
          >
            ×
          </button>
          {items.length > 1 ? (
            <>
              <button
                type="button"
                className="lightbox__nav lightbox__nav--prev"
                onClick={() => move(-1)}
                aria-label="Ảnh trước"
              >
                ‹
              </button>
              <button
                type="button"
                className="lightbox__nav lightbox__nav--next"
                onClick={() => move(1)}
                aria-label="Ảnh sau"
              >
                ›
              </button>
            </>
          ) : null}
          <figure className="lightbox__figure">
            <Image
              src={active.url}
              alt={active.alt}
              width={Math.max(active.width, 1200)}
              height={Math.max(active.height, 1500)}
              style={{ objectFit: "contain" }}
              priority
            />
            {active.caption ? <figcaption>{active.caption}</figcaption> : null}
          </figure>
        </div>
      ) : null}
    </>
  );
}
