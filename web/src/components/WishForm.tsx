"use client";

import { useEffect, useRef, useState } from "react";
import { clearStoredId, createClientId, readStoredId, storeId } from "@/lib/client-id";

type Status = "idle" | "submitting" | "success" | "error";

const STORAGE_KEY = "graduation-tin-wish-id";

export default function WishForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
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

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const data = new FormData(event.currentTarget);
    const displayName = String(data.get("wishName") ?? "").trim();
    const body = String(data.get("wishBody") ?? "").trim();

    if (displayName.length < 2) {
      setStatus("error");
      setMessage("Tên hiển thị cần ít nhất 2 ký tự.");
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

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientSubmissionId: ensureId(),
          displayName,
          body,
          consentToPublish: true,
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
            "Chưa gửi được lời chúc. Nội dung bạn nhập vẫn được giữ để thử lại.",
        );
        return;
      }

      setStatus("success");
      setMessage(payload.message ?? "Đã nhận lời chúc, đang chờ duyệt. Cảm ơn bạn!");
      formRef.current?.reset();
      setConsent(false);
      clearStoredId(STORAGE_KEY);
      idRef.current = null;
    } catch {
      setStatus("error");
      setMessage("Không kết nối được máy chủ. Nội dung vẫn được giữ để thử lại.");
    }
  };

  if (status === "success") {
    return (
      <div className="panel panel--navy" role="status">
        <h3>Đã nhận lời chúc</h3>
        <p>{message}</p>
        <p className="form-note" style={{ marginTop: 12 }}>
          Lời chúc sẽ xuất hiện trong sổ lưu bút sau khi được duyệt.
        </p>
        <button
          type="button"
          className="btn"
          style={{ marginTop: 18 }}
          onClick={() => {
            setStatus("idle");
            setMessage("");
          }}
        >
          Gửi lời chúc khác
        </button>
      </div>
    );
  }

  return (
    <div className="panel panel--navy">
      <h3>Gửi một lời chúc</h3>
      <p>Không cần RSVP. Lời chúc hiển thị sau khi chủ thiệp duyệt.</p>

      <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="wishDisplayName">Tên hiển thị</label>
          <input
            id="wishDisplayName"
            name="wishName"
            className="input"
            type="text"
            minLength={2}
            maxLength={80}
            required
            placeholder="Tên bạn muốn hiển thị"
          />
        </div>

        <div className="field">
          <label htmlFor="wishContent">Lời chúc</label>
          <textarea
            id="wishContent"
            name="wishBody"
            className="textarea"
            maxLength={500}
            required
            placeholder="Một lời chúc gửi đến Tín…"
          />
          <p className="field-hint">Tối đa 500 ký tự.</p>
        </div>

        <label className="checkline" htmlFor="wishConsentStandalone">
          <input
            id="wishConsentStandalone"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            Cho phép công khai lời chúc sau khi được duyệt. Mặc định chưa chọn.
          </span>
        </label>

        {status === "error" && message ? (
          <p className="form-status form-status--error" role="alert">
            <span className="form-status__icon" aria-hidden="true">
              !
            </span>
            {message}
          </p>
        ) : null}

        <button className="btn" type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Đang gửi…" : "Gửi lời chúc"}
        </button>
      </form>
    </div>
  );
}
