import { describe, expect, it } from "vitest";
import { rsvpSchema, wishSchema } from "./submission-schema";

const base = {
  clientSubmissionId: "0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f",
  guestName: "Nguyễn Minh Anh",
  attendance: "attending" as const,
  accompanyingGuests: 2,
  privateMessage: "Hẹn gặp bạn",
  publicWish: null,
};

describe("rsvpSchema", () => {
  it("chấp nhận payload hợp lệ", () => {
    const result = rsvpSchema.safeParse(base);
    expect(result.success).toBe(true);
  });

  it("trim tên và biến chuỗi rỗng thành null", () => {
    const result = rsvpSchema.parse({ ...base, guestName: "  Tín  ", privateMessage: "   " });
    expect(result.guestName).toBe("Tín");
    expect(result.privateMessage).toBeNull();
  });

  it("từ chối declined kèm người đi cùng", () => {
    const result = rsvpSchema.safeParse({
      ...base,
      attendance: "declined",
      accompanyingGuests: 1,
    });
    expect(result.success).toBe(false);
  });

  it("từ chối tên quá ngắn hoặc quá dài", () => {
    expect(rsvpSchema.safeParse({ ...base, guestName: "A" }).success).toBe(false);
    expect(
      rsvpSchema.safeParse({ ...base, guestName: "a".repeat(81) }).success,
    ).toBe(false);
  });

  it("bắt buộc consent thật khi gửi kèm wish", () => {
    const result = rsvpSchema.safeParse({
      ...base,
      publicWish: {
        displayName: "Minh Anh",
        body: "Chúc mừng Tín!",
        consentToPublish: false,
      },
    });
    expect(result.success).toBe(false);
  });
});

describe("wishSchema", () => {
  it("chấp nhận lời chúc hợp lệ", () => {
    const result = wishSchema.safeParse({
      clientSubmissionId: "0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f",
      displayName: "Minh Anh",
      body: "Chúc mừng Tín!",
      consentToPublish: true,
    });
    expect(result.success).toBe(true);
  });

  it("từ chối body rỗng", () => {
    const result = wishSchema.safeParse({
      clientSubmissionId: "0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f",
      displayName: "Minh Anh",
      body: "   ",
      consentToPublish: true,
    });
    expect(result.success).toBe(false);
  });
});
