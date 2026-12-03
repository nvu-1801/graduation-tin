import Link from "next/link";

export default function NotFound() {
  return (
    <div className="notice-page">
      <div className="notice-card">
        <p className="eyebrow">404</p>
        <h1>Không tìm thấy trang này</h1>
        <p>
          Có thể liên kết đã đổi hoặc bạn gõ sai địa chỉ. Thiệp mời vẫn ở ngay đây.
        </p>
        <Link className="btn" href="/">
          Về thiệp mời
        </Link>
      </div>
    </div>
  );
}
