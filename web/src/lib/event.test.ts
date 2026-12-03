import { describe, expect, it } from "vitest";
import { getCountdown, getDateParts, getIcsWindow, toIcsUtc } from "./event";

const START = "2026-12-20T08:00:00+07:00";

describe("getCountdown", () => {
  it("trả về 0 khi đã qua giờ bắt đầu", () => {
    const result = getCountdown(START, new Date("2026-12-21T00:00:00+07:00").getTime());
    expect(result.total).toBe(0);
    expect(result.days).toBe(0);
  });

  it("đếm đúng trước giờ bắt đầu 1 ngày 2 giờ", () => {
    const now = new Date("2026-12-19T06:00:00+07:00").getTime();
    const result = getCountdown(START, now);
    expect(result.days).toBe(1);
    expect(result.hours).toBe(2);
    expect(result.minutes).toBe(0);
    expect(result.seconds).toBe(0);
  });
});

describe("getDateParts", () => {
  it("dùng đúng timezone Việt Nam", () => {
    const parts = getDateParts(START);
    expect(parts.day).toBe("20");
    expect(parts.month).toBe("12");
    expect(parts.year).toBe("2026");
  });
});

describe("getIcsWindow", () => {
  it("bắt đầu đúng UTC 01:00", () => {
    const { start, end } = getIcsWindow(START);
    expect(start.toISOString()).toBe("2026-12-20T01:00:00.000Z");
    expect(end.getTime() - start.getTime()).toBe(2 * 60 * 60 * 1000);
  });

  it("format ICS đúng", () => {
    const { start } = getIcsWindow(START);
    expect(toIcsUtc(start)).toBe("20261220T010000Z");
  });
});
