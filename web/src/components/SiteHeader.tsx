"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#about", label: "Về Tín" },
  { href: "#event", label: "Sự kiện" },
  { href: "#journey", label: "Hành trình" },
  { href: "#gallery", label: "Thư viện" },
  { href: "#rsvp", label: "RSVP" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="container site-header__inner">
        <a className="monogram" href="#home" aria-label="Về đầu trang">
          <span className="monogram__seal" aria-hidden="true">
            T
          </span>
          <span>
            Trọng Tín
            <small>The Golden Chapter</small>
          </span>
        </a>

        <nav className="site-nav" aria-label="Điều hướng chính">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a className="btn btn--ghost" href="#gallery">
            Xem ảnh
          </a>
          <a className="btn" href="#rsvp">
            Xác nhận tham dự
          </a>
        </div>
      </div>
    </header>
  );
}
