"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import MusicToggle from "@/components/MusicToggle";

interface FloatingDockProps {
  url: string;
  title: string;
  musicUrl: string | null;
}

export default function FloatingDock({ url, title, musicUrl }: FloatingDockProps) {
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  const closeQr = useCallback(() => setQrOpen(false), []);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 220);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!qrOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeQr();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [qrOpen, closeQr]);

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Sao chép liên kết thiệp:", url);
    }
  };

  return (
    <>
      <div
        className={`floating-dock${visible ? " is-visible" : ""}`}
        inert={!visible}
        aria-hidden={!visible}
      >
        <MusicToggle src={musicUrl} />
        <button
          type="button"
          className="dock-btn"
          onClick={share}
          aria-label={copied ? "Đã sao chép liên kết" : "Chia sẻ thiệp"}
          title={copied ? "Đã sao chép liên kết" : "Chia sẻ thiệp"}
        >
          {copied ? "✓" : "↗"}
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={() => setQrOpen(true)}
          aria-label="Mở mã QR của thiệp"
          title="Mã QR"
        >
          ▦
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Về đầu trang"
          title="Về đầu trang"
        >
          ↑
        </button>
      </div>

      {qrOpen ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Mã QR của thiệp"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeQr();
          }}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={closeQr}
            aria-label="Đóng"
            autoFocus
          >
            ×
          </button>
          <figure className="lightbox__figure" style={{ background: "#fff", padding: 18, borderRadius: 12 }}>
            <Image
              src="/api/qr?size=360"
              alt="Mã QR dẫn tới thiệp mời"
              width={360}
              height={360}
            />
            <figcaption style={{ color: "#263d56" }}>
              Quét mã để mở thiệp trên điện thoại
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}
