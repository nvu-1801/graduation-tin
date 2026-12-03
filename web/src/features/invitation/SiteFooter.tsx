export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <strong>The Golden Chapter</strong>
          <div style={{ marginTop: 6 }}>
            Nguyễn Trọng Tín · 20.12.2026 · Quy Nhơn, Bình Định
          </div>
        </div>
        <div>
          <a href="#home">Về đầu trang</a>
          <span className="footer-sep" aria-hidden="true">
            ·
          </span>
          <a href="/admin/login">Quản trị</a>
        </div>
      </div>
    </footer>
  );
}
