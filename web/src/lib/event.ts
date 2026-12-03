const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

export const EVENT_TARGET_ISO = "2026-12-20T08:00:00+07:00";

export function getEventDate(startsAt: string): Date {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) {
    return new Date(EVENT_TARGET_ISO);
  }
  return date;
}

export function formatEventDate(
  startsAt: string,
  timeZone = VN_TIME_ZONE,
): string {
  const date = getEventDate(startsAt);
  const formatter = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return formatter.format(date);
}

export function formatEventTime(
  startsAt: string,
  timeZone = VN_TIME_ZONE,
): string {
  const date = getEventDate(startsAt);
  const formatter = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return formatter.format(date);
}

export function getDateParts(
  startsAt: string,
  timeZone = VN_TIME_ZONE,
): { day: string; month: string; year: string; weekday: string } {
  const date = getEventDate(startsAt);
  const formatter = new Intl.DateTimeFormat("vi-VN", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    weekday: "long",
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: pick("day"),
    month: pick("month"),
    year: pick("year"),
    weekday: pick("weekday"),
  };
}

export interface CountdownRemaining {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getCountdown(
  targetIso: string,
  nowMs: number = Date.now(),
): CountdownRemaining {
  const target = getEventDate(targetIso).getTime();
  const total = Math.max(0, target - nowMs);
  const seconds = Math.floor(total / 1000);
  return {
    total,
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Thời điểm kết thúc dự kiến cho file ICS: cộng 2 giờ, không khẳng định giờ kết thúc thật. */
export function getIcsWindow(startsAt: string): { start: Date; end: Date } {
  const start = getEventDate(startsAt);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  return { start, end };
}

export function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}
