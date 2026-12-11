"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export function BrandLogo({ href = "/" }) {
  const inner = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
          <path
            d="M14 44V26L32 13L50 26V44"
            stroke="#DFC48F"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M22 49H42" stroke="#DFC48F" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="31" r="4.5" fill="#DFC48F" />
        </svg>
      </span>
      <span className="brand-text">
        <b>
          {SITE_CONFIG.brandName} <span>{SITE_CONFIG.brandSuffix}</span>
        </b>
        <small>{SITE_CONFIG.brandEn}</small>
      </span>
    </>
  );

  if (href.startsWith("#")) {
    return (
      <a className="brand" href={href} aria-label={`${SITE_CONFIG.brandFull} หน้าแรก`}>
        {inner}
      </a>
    );
  }
  return (
    <Link className="brand" href={href} aria-label={`${SITE_CONFIG.brandFull} หน้าแรก`}>
      {inner}
    </Link>
  );
}

export function SiteHeader({ solid = false }) {
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (solid) return;
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  const prefix = solid ? "/" : "";

  return (
    <header className={`site-head ${solid ? "solid" : scrolled ? "scrolled" : ""}`}>
      <div className="wrap">
        <BrandLogo href={solid ? "/" : "#top"} />

        <nav
          className={`nav ${navOpen ? "open" : ""}`}
          id="nav"
          onClick={() => setNavOpen(false)}
          aria-label="เมนูหลัก"
        >
          <a href={`${prefix}#listings`}>ประกาศขาย</a>
          <a href={`${prefix}#places`}>ทำเลศักยภาพ</a>
          <a href={`${prefix}#why`}>มาตรฐานของเรา</a>
          <a href={`${prefix}#steps`}>ขั้นตอนการซื้อ</a>
          <a href={`${prefix}#contact`}>ฝากขาย / ติดต่อ</a>

          <div className="mobile-nav-ctas">
            <a className="btn btn-tel" href={SITE_CONFIG.phoneHref}>
              โทร {SITE_CONFIG.phoneDisplay}
            </a>
            <a className="btn btn-line" href={SITE_CONFIG.lineHref} target="_blank" rel="noreferrer">
              LINE {SITE_CONFIG.lineId}
            </a>
          </div>
        </nav>

        <div className="head-actions">
          <a className="btn btn-tel" href={SITE_CONFIG.phoneHref}>
            <PhoneIcon />
            {SITE_CONFIG.phoneDisplay}
          </a>
          <a className="btn btn-line" href={SITE_CONFIG.lineHref} target="_blank" rel="noreferrer">
            <LineIcon />
            แอดไลน์ {SITE_CONFIG.lineId}
          </a>
        </div>

        <button
          className="menu-btn"
          type="button"
          aria-expanded={navOpen}
          aria-controls="nav"
          onClick={() => setNavOpen(!navOpen)}
        >
          {navOpen ? "ปิด" : "เมนู"}
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div style={{ marginBottom: "14px" }}>
              <BrandLogo href="/" />
            </div>
            <p style={{ margin: "0 0 16px", lineHeight: 1.7, maxWidth: "42ch", opacity: 0.78 }}>
              ตัวแทนและที่ปรึกษาด้านอสังหาริมทรัพย์ คัดสรรที่ดินริมทะเล วิวภูเขา พูลวิลล่า
              และแปลงเพื่อการลงทุน ตรวจสอบโฉนดและทางเข้าออกชัดเจน พร้อมดูแลจนถึงวันโอนกรรมสิทธิ์
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <a className="btn btn-tel" href={SITE_CONFIG.phoneHref} style={{ padding: "8px 16px", fontSize: "0.86rem" }}>
                <PhoneIcon />
                {SITE_CONFIG.phoneDisplay}
              </a>
              <a
                className="btn btn-line"
                href={SITE_CONFIG.lineHref}
                target="_blank"
                rel="noreferrer"
                style={{ padding: "8px 16px", fontSize: "0.86rem" }}
              >
                <LineIcon />
                {SITE_CONFIG.lineId}
              </a>
            </div>
          </div>

          <div>
            <h4>เมนูนำทาง</h4>
            <ul className="footer-links">
              <li><Link href="/#listings">ประกาศขายล่าสุด</Link></li>
              <li><Link href="/#places">ทำเลศักยภาพ</Link></li>
              <li><Link href="/#why">มาตรฐานการคัดสรร</Link></li>
              <li><Link href="/#steps">ขั้นตอนการซื้อ–ขาย</Link></li>
              <li><Link href="/#contact">ฝากขายอสังหาฯ / ติดต่อทีมงาน</Link></li>
            </ul>
          </div>

          <div>
            <h4>ข้อมูลติดต่อ</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", opacity: 0.85 }}>
              <div>
                โทรศัพท์:{" "}
                <a href={SITE_CONFIG.phoneHref} style={{ color: "var(--brass-soft)", fontWeight: 600, textDecoration: "none" }}>
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </div>
              <div>
                LINE Official:{" "}
                <a
                  href={SITE_CONFIG.lineHref}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--brass-soft)", fontWeight: 600, textDecoration: "none" }}
                >
                  {SITE_CONFIG.lineId}
                </a>
              </div>
              <div>เว็บไซต์: {SITE_CONFIG.domain}</div>
              <div>เวลาทำการ: {SITE_CONFIG.hours}</div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear() + 543} {SITE_CONFIG.brandFull} ({SITE_CONFIG.domain}) สงวนลิขสิทธิ์</span>
          <Link href="/admin" style={{ color: "rgba(252, 251, 248, 0.55)", textDecoration: "none" }}>
            เข้าสู่ระบบจัดการหลังบ้าน
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function FloatingContact() {
  return (
    <div className="fab" aria-label="ปุ่มติดต่อด่วน">
      <a className="btn btn-tel-solid" href={SITE_CONFIG.phoneHref}>
        <PhoneIcon />
        โทร {SITE_CONFIG.phoneDisplay}
      </a>
      <a className="btn btn-line" href={SITE_CONFIG.lineHref} target="_blank" rel="noreferrer">
        <LineIcon />
        ไลน์ {SITE_CONFIG.lineId}
      </a>
    </div>
  );
}

export function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function LineIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 5.82 2 10.5c0 3.74 2.86 6.91 6.84 8.03.27.06.64.18.73.42.08.21.05.54.03.75l-.12.7c-.04.21-.17.83.73.45.9-.38 4.86-2.86 6.63-4.9C18.92 14.2 22 12.55 22 10.5 22 5.82 17.52 2 12 2z" />
    </svg>
  );
}
