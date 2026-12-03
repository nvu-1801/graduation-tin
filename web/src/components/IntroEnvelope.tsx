"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface IntroEnvelopeProps {
  graduateName: string;
  dateLabel: string;
}

const STORAGE_KEY = "graduation-tin-envelope-seen";

export default function IntroEnvelope({
  graduateName,
  dateLabel,
}: IntroEnvelopeProps) {
  const [visible, setVisible] = useState(true);
  const [opening, setOpening] = useState(false);
  const [gone, setGone] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);

  const unlock = useCallback(() => {
    document.body.classList.remove("is-locked");
    setVisible(false);
  }, []);

  const finish = useCallback(() => {
    unlock();
    setGone(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sessionStorage có thể bị chặn; không ảnh hưởng nội dung.
    }
  }, [unlock]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }

    if (seen) {
      setGone(true);
      document.body.classList.remove("is-locked");
      return;
    }

    document.body.classList.add("is-locked");
    const focusTimer = window.setTimeout(() => openButtonRef.current?.focus(), 120);
    timers.current.push(focusTimer);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      timers.current.forEach((id) => window.clearTimeout(id));
      document.body.classList.remove("is-locked");
    };
  }, [finish]);

  const open = useCallback(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finish();
      return;
    }
    setOpening(true);
    const timer = window.setTimeout(finish, 900);
    timers.current.push(timer);
  }, [finish]);

  if (gone) return null;

  return (
    <div
      className={`envelope-overlay${opening ? " is-opening" : ""}${visible ? "" : " is-open"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Thiệp mời tốt nghiệp"
    >
      <div className="envelope-overlay__inner">
        <p className="envelope-overlay__kicker">You are warmly invited</p>
        <p className="envelope-overlay__name">{graduateName}</p>
        <p className="envelope-overlay__date">{dateLabel}</p>

        <div className="envelope-stage" aria-hidden="true">
          <div className="envelope">
            <div className="envelope__back" />
            <div className="envelope__card">
              <span>T</span>
              <small>Trân trọng kính mời</small>
            </div>
            <div className="envelope__front" />
            <div className="envelope__flap" />
            <div className="envelope__seal">T</div>
          </div>
        </div>

        <p className="envelope-hint">Một tấm thiệp nhỏ, một lời mời trân trọng.</p>

        <div className="envelope-actions">
          <button
            ref={openButtonRef}
            type="button"
            className="btn"
            onClick={open}
            disabled={opening}
          >
            {opening ? "Đang mở…" : "Mở thiệp mời"}
          </button>
          <button type="button" className="envelope-skip" onClick={finish}>
            Xem thiệp ngay
          </button>
        </div>
      </div>
    </div>
  );
}
