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
  const stageRef = useRef<HTMLDivElement>(null);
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
    window.setTimeout(() => {
      document.getElementById("main")?.focus({ preventScroll: true });
    }, 0);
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
    const focusTimer = window.setTimeout(() => stageRef.current?.focus(), 140);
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
    if (opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finish();
      return;
    }
    setOpening(true);
    const timer = window.setTimeout(finish, 950);
    timers.current.push(timer);
  }, [finish, opening]);

  const onStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  };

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

        <div
          ref={stageRef}
          className="envelope-stage"
          role="button"
          tabIndex={opening ? -1 : 0}
          aria-label="Mở phong bì thiệp mời"
          aria-disabled={opening}
          onClick={open}
          onKeyDown={onStageKeyDown}
        >
          <div className="envelope" aria-hidden="true">
            <div className="envelope__back" />
            <div className="envelope__liner" />
            <div className="envelope__card">
              <span className="envelope__card-brand">The Golden Chapter</span>
              <span className="envelope__card-monogram">T</span>
              <span className="envelope__card-note">Trân trọng kính mời</span>
            </div>
            <div className="envelope__front" />
            <div className="envelope__flap" />
            <div className="envelope__band" />
            <div className="envelope__seal">T</div>
          </div>
          <span className="envelope__open-hint">Nhấn để mở</span>
        </div>

        <p className="envelope-hint">Một tấm thiệp nhỏ, một lời mời trân trọng.</p>

        <div className="envelope-actions">
          <button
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
