import { z } from "zod";

export const MAX_MESSAGE_LENGTH = 500;
export const MAX_NAME_LENGTH = 80;
export const MIN_NAME_LENGTH = 2;
export const MAX_BODY_BYTES = 8 * 1024;

const nameSchema = z
  .string()
  .trim()
  .min(MIN_NAME_LENGTH, "Tên cần ít nhất 2 ký tự.")
  .max(MAX_NAME_LENGTH, "Tên tối đa 80 ký tự.");

const optionalMessage = z
  .string()
  .trim()
  .max(MAX_MESSAGE_LENGTH, "Lời nhắn tối đa 500 ký tự.")
  .nullish()
  .transform((value) => (value && value.length > 0 ? value : null));

export const publicWishSchema = z.object({
  displayName: nameSchema,
  body: z
    .string()
    .trim()
    .min(1, "Lời chúc không được để trống.")
    .max(MAX_MESSAGE_LENGTH, "Lời chúc tối đa 500 ký tự."),
  consentToPublish: z.literal(true, {
    errorMap: () => ({
      message: "Cần đồng ý công khai lời chúc sau khi duyệt.",
    }),
  }),
});

export const rsvpSchema = z
  .object({
    clientSubmissionId: z.string().uuid("Mã gửi không hợp lệ."),
    guestName: nameSchema,
    attendance: z.enum(["attending", "declined"]),
    accompanyingGuests: z.number().int().min(0).max(20),
    privateMessage: optionalMessage,
    publicWish: publicWishSchema.nullish(),
  })
  .superRefine((value, ctx) => {
    if (value.attendance === "declined" && value.accompanyingGuests !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["accompanyingGuests"],
        message: "Không thể đi cùng khi không tham dự.",
      });
    }
  });

export const wishSchema = z.object({
  clientSubmissionId: z.string().uuid("Mã gửi không hợp lệ."),
  displayName: nameSchema,
  body: z
    .string()
    .trim()
    .min(1, "Lời chúc không được để trống.")
    .max(MAX_MESSAGE_LENGTH, "Lời chúc tối đa 500 ký tự."),
  consentToPublish: z.literal(true, {
    errorMap: () => ({
      message: "Cần đồng ý công khai lời chúc sau khi duyệt.",
    }),
  }),
});

export type RsvpInput = z.infer<typeof rsvpSchema>;
export type WishInput = z.infer<typeof wishSchema>;

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ.";
}

/** Chuẩn hoá payload để hash idempotency ổn định với khoảng trắng/unicode. */
export function normalizeRsvpPayload(input: RsvpInput): Record<string, unknown> {
  return {
    guestName: input.guestName.normalize("NFC"),
    attendance: input.attendance,
    accompanyingGuests: input.accompanyingGuests,
    privateMessage: input.privateMessage?.normalize("NFC") ?? null,
    publicWish: input.publicWish
      ? {
          displayName: input.publicWish.displayName.normalize("NFC"),
          body: input.publicWish.body.normalize("NFC"),
          consentToPublish: true,
        }
      : null,
  };
}

export function normalizeWishPayload(input: WishInput): Record<string, unknown> {
  return {
    displayName: input.displayName.normalize("NFC"),
    body: input.body.normalize("NFC"),
    consentToPublish: true,
  };
}
