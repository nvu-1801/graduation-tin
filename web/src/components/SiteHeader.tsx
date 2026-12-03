"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { id: "home", href: "#home", label: "Trang đầu" },
  { id: "about", href: "#about", label: "Về Tín" },
  { id: "event", href: "#event", label: "Sự kiện" },
  { id: "journey", href: "#journey", label: "Hành trình" },
  { id: "gallery", href: "#gallery", label: "Thư viện" },
  { id: "rsvp", href: "#rsvp", label: "RSVP" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      let current = "home";
      for (const link of LINKS) {
        const element = document.getElementById(link.id);
        if (element && element.getBoundingClientRect().top <= 140) {
          current = link.id;
        }
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container site-header__inner">
          <a
            className="monogram"
            href="#home"
            aria-label="Về đầu trang"
            onClick={() => setMenuOpen(false)}
          >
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
              <a
                key={link.href}
                href={link.href}
                className={active === link.id ? "is-active" : undefined}
                aria-current={active === link.id ? "true" : undefined}
              >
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

          <button
            type="button"
            className={`nav-toggle${menuOpen ? " is-open" : ""}`}
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div className="mobile-nav" id="mobile-nav">
          <nav aria-label="Điều hướng di động">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={active === link.id ? "is-active" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a className="btn" href="#rsvp" onClick={() => setMenuOpen(false)}>
            Xác nhận tham dự
          </a>
        </div>
      ) : null}
    </>
  );
}
