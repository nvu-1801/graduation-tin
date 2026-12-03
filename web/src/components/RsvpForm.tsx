"use client";

import { useEffect, useRef, useState } from "react";
import { clearStoredId, createClientId, readStoredId, storeId } from "@/lib/client-id";

type Status = "idle" | "submitting" | "success" | "error";

const STORAGE_KEY = "graduation-tin-rsvp-id";

interface RsvpFormProps {
  maxCompanions: number;
  rsvpOpen: boolean;
}

export default function RsvpForm({ maxCompanions, rsvpOpen }: RsvpFormProps) {
  const [attendance, setAttendance] = useState<"attending" | "declined">("attending");
  const [accompanying, setAccompanying] = useState(0);
  const [wantsWish, setWantsWish] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const idRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const stored = readStoredId(STORAGE_KEY);
    idRef.current = stored ?? createClientId();
    if (!stored && idRef.current) storeId(STORAGE_KEY, idRef.current);
  }, []);

  const ensureId = () => {
    if (!idRef.current) {
      idRef.current = readStoredId(STORAGE_KEY) ?? createClientId();
      storeId(STORAGE_KEY, idRef.current);
    }
    return idRef.current;
  };

  const resetForRetry = () => {
    setStatus("idle");
    setMessage("");
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const guestName = String(data.get("guestName") ?? "").trim();
    if (guestName.length < 2) {
      setStatus("error");
      setMessage("Vui lòng nhập họ tên (ít nhất 2 ký tự).");
      return;
    }

    const companions = attendance === "declined" ? 0 : accompanying;
    const privateMessage = String(data.get("privateMessage") ?? "").trim();

    let publicWish: { displayName: string; body: string; consentToPublish: true } | null = null;
    if (wantsWish) {
      const displayName = String(data.get("wishName") ?? "").trim();
      const body = String(data.get("wishBody") ?? "").trim();
      const consent = data.get("wishConsent") === "on";
      if (displayName.length < 2) {
        setStatus("error");
        setMessage("Tên hiển thị của lời chúc cần ít nhất 2 ký tự.");
        return;
      }
      if (!body) {
        setStatus("error");
        setMessage("Vui lòng nhập nội dung lời chúc.");
        return;
      }
      if (!consent) {
        setStatus("error");
        setMessage("Cần đồng ý công khai lời chúc sau khi duyệt.");
        return;
      }
      publicWish = { displayName, body, consentToPublish: true };
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientSubmissionId: ensureId(),
          guestName,
          attendance,
          accompanyingGuests: companions,
          privateMessage,
          publicWish,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        code?: string;
      };

      if (!response.ok || !payload.ok) {
        if (payload.code === "SUBMISSION_CONFLICT") {
          idRef.current = createClientId();
          storeId(STORAGE_KEY, idRef.current);
        }
        setStatus("error");
        setMessage(
          payload.message ??
            "Chưa gửi được. Thông tin bạn nhập vẫn được giữ để thử lại.",
        );
        return;
      }

      setStatus("success");
      setMessage(payload.message ?? "Mình đã nhận được phản hồi của bạn. Cảm ơn bạn nhé!");
      formRef.current?.reset();
      setWantsWish(false);
      setAttendance("attending");
      setAccompanying(0);
      clearStoredId(STORAGE_KEY);
      idRef.current = null;
    } catch {
      setStatus("error");
      setMessage(
        "Không kết nối được máy chủ. Nội dung bạn nhập vẫn được giữ để thử lại.",
      );
    }
  };

  if (status === "success") {
    return (
      <div className="panel" role="status">
        <h3>Đã ghi nhận phản hồi</h3>
        <p>{message}</p>
        <p className="form-note" style={{ marginTop: 12 }}>
          Bạn có thể gửi thêm một lời chúc ở khung bên cạnh.
        </p>
        <button
          type="button"
          className="btn btn--ghost"
          style={{ marginTop: 18 }}
          onClick={resetForRetry}
        >
          Gửi phản hồi khác
        </button>
      </div>
    );
  }

  if (!rsvpOpen) {
    return (
      <div className="panel">
        <h3>RSVP đã đóng</h3>
        <p>
          Thời gian xác nhận tham dự đã kết thúc. Bạn vẫn có thể để lại một lời chúc
          cho Tín ở khung bên cạnh.
        </p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h3>Xác nhận tham dự</h3>
      <p>Phản hồi của bạn chỉ dùng để chuẩn bị chỗ ngồi và liên hệ khi cần.</p>

      <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="guestName">Họ và tên</label>
          <input
            id="guestName"
            name="guestName"
            className="input"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            required
            placeholder="Ví dụ: Nguyễn Minh Anh"
          />
        </div>

        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label" style={{ marginBottom: 8 }}>
            Bạn có thể tham dự không?
          </legend>
          <div className="choice-row">
            <label className="choice">
              <input
                type="radio"
                name="attendance"
                value="attending"
                checked={attendance === "attending"}
                onChange={() => setAttendance("attending")}
              />
              <span className="choice__dot" aria-hidden="true" />
              Có, mình sẽ đến
            </label>
            <label className="choice">
              <input
                type="radio"
                name="attendance"
                value="declined"
                checked={attendance === "declined"}
                onChange={() => {
                  setAttendance("declined");
                  setAccompanying(0);
                }}
              />
              <span className="choice__dot" aria-hidden="true" />
              Không thể tham dự
            </label>
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="accompanyingGuests">Số người đi cùng</label>
          <select
            id="accompanyingGuests"
            name="accompanyingGuests"
            className="select"
            value={accompanying}
            onChange={(event) => setAccompanying(Number(event.target.value))}
            disabled={attendance === "declined" || maxCompanions === 0}
          >
            {Array.from({ length: maxCompanions + 1 }, (_, index) => (
              <option key={index} value={index}>
                {index === 0 ? "0 — chỉ mình mình" : `${index} người`}
              </option>
            ))}
          </select>
          <p className="field-hint">
            Không gồm bạn. Tối đa {maxCompanions} người.
            {attendance === "declined" ? " Không áp dụng khi không tham dự." : ""}
          </p>
        </div>

        <div className="field">
          <label htmlFor="privateMessage">Lời nhắn riêng (không bắt buộc)</label>
          <textarea
            id="privateMessage"
            name="privateMessage"
            className="textarea"
            maxLength={500}
            placeholder="Chỉ Tín đọc được. Tối đa 500 ký tự."
          />
        </div>

        <div className="field">
          <label className="checkline" htmlFor="wantsWish">
            <input
              id="wantsWish"
              type="checkbox"
              checked={wantsWish}
              onChange={(event) => setWantsWish(event.target.checked)}
            />
            <span>Gửi kèm một lời chúc công khai (sẽ chờ duyệt)</span>
          </label>
        </div>

        {wantsWish ? (
          <div className="field" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="wishName">Tên hiển thị của lời chúc</label>
              <input
                id="wishName"
                name="wishName"
                className="input"
                type="text"
                minLength={2}
                maxLength={80}
                placeholder="Tên bạn muốn hiển thị"
              />
            </div>
            <div className="field">
              <label htmlFor="wishBody">Lời chúc</label>
              <textarea
                id="wishBody"
                name="wishBody"
                className="textarea"
                maxLength={500}
                placeholder="Một lời chúc gửi đến Tín…"
              />
            </div>
            <label className="checkline" htmlFor="wishConsent">
              <input id="wishConsent" name="wishConsent" type="checkbox" />
              <span>
                Cho phép công khai lời chúc sau khi được duyệt. Lời chúc sẽ chưa hiện
                ngay.
              </span>
            </label>
          </div>
        ) : null}

        {status === "error" && message ? (
          <p className="form-status form-status--error" role="alert">
            <span className="form-status__icon" aria-hidden="true">
              !
            </span>
            {message}
          </p>
        ) : null}

        <button className="btn btn--block" type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Đang gửi…" : "Gửi xác nhận"}
        </button>

        <p className="form-note">
          Phản hồi được gửi trực tiếp tới chủ thiệp. Không cần tạo tài khoản.
        </p>
      </form>
    </div>
  );
}
