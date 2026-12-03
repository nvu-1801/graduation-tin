"use client";

import { useEffect, useState } from "react";
import { getCountdown, pad2, type CountdownRemaining } from "@/lib/event";

const CELLS: Array<{ key: keyof CountdownRemaining; label: string }> = [
  { key: "days", label: "Ngày" },
  { key: "hours", label: "Giờ" },
  { key: "minutes", label: "Phút" },
  { key: "seconds", label: "Giây" },
];

export default function Countdown({ startsAt }: { startsAt: string }) {
  const [remaining, setRemaining] = useState<CountdownRemaining | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(getCountdown(startsAt));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [startsAt]);

  if (remaining && remaining.total === 0) {
    return (
      <p className="countdown__done" role="status">
        Đã đến giờ bắt đầu buổi lễ. Hẹn gặp bạn tại Trung tâm hội nghị.
      </p>
    );
  }

  return (
    <div className="countdown" aria-label="Đếm ngược đến giờ bắt đầu">
      {CELLS.map((cell) => (
        <div className="countdown__cell" key={cell.key}>
          <span className="countdown__value">
            {remaining ? pad2(remaining[cell.key]) : "--"}
          </span>
          <span className="countdown__label">{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
