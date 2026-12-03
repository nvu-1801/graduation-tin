"use client";

import { useCallback, useState } from "react";

interface ShareActionsProps {
  url: string;
  title: string;
  mapsUrl?: string | null;
  icsUrl?: string;
}

export default function ShareActions({
  url,
  title,
  mapsUrl,
  icsUrl = "/api/calendar",
}: ShareActionsProps) {
  const [copied, setCopied] = useState(false);

  const share = useCallback(async () => {
    const shareData = {
      title,
      text: "Trân trọng mời bạn đến dự lễ tốt nghiệp của Nguyễn Trọng Tín.",
      url,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Người dùng hủy; fallback sang copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Sao chép liên kết thiệp:", url);
    }
  }, [title, url]);

  return (
    <div className="ticket__actions">
      <a className="btn" href={icsUrl} download>
        Thêm vào lịch
      </a>
      {mapsUrl ? (
        <a
          className="btn"
          href={mapsUrl}
          target="_blank"
          rel="noreferrer noopener"
        >
          Xem đường đi
        </a>
      ) : (
        <button className="btn" type="button" disabled title="Đang cập nhật địa chỉ">
          Xem đường đi
        </button>
      )}
      <button className="btn" type="button" onClick={share}>
        {copied ? "Đã sao chép liên kết" : "Chia sẻ thiệp"}
      </button>
    </div>
  );
}
