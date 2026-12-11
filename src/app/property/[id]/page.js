"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase, isSupabaseConfigured, LISTINGS_TABLE, SETTINGS_TABLE } from "@/utils/supabase";
import { SITE_CONFIG, getLineInquiryUrl } from "@/config/site";
import {
  LISTINGS,
  toWa,
  priceOf,
  baht,
  million,
  getTypeDisplay,
  Deed,
} from "@/utils/helpers";
import {
  SiteHeader,
  SiteFooter,
  FloatingContact,
  PhoneIcon,
  LineIcon,
} from "@/components/SiteChrome";

export default function PropertyPage() {
  const params = useParams();
  const id = params?.id;

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [relatedListings, setRelatedListings] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState({ text: "", type: "" });
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    async function fetchProperty() {
      if (!id) return;
      setLoading(true);
      try {
        if (isSupabaseConfigured) {
          const { data, error } = await supabase
            .from(LISTINGS_TABLE)
            .select("*")
            .eq("id", id)
            .single();
          if (!error && data) {
            setProperty(data);
            setActiveImg(data.img);

            const { data: related } = await supabase
              .from(LISTINGS_TABLE)
              .select("*")
              .neq("id", id)
              .limit(3);
            if (related) setRelatedListings(related);

            setLoading(false);
            return;
          }
        }

        const found = LISTINGS.find((l) => l.id.toString() === String(id));
        if (found) {
          setProperty(found);
          setActiveImg(found.img);
          setRelatedListings(
            LISTINGS.filter((l) => l.id.toString() !== String(id)).slice(0, 3)
          );
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    fetchProperty();
  }, [id]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.target;
    setIsSubmitting(true);
    setSubmitFeedback({ text: "", type: "" });

    const formData = new FormData(formEl);
    const newMessage = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      name: formData.get("name"),
      email: formData.get("email") || "-",
      phone: formData.get("phone"),
      message: formData.get("message"),
      subject: formData.get("_subject"),
      link: typeof window !== "undefined" ? window.location.href : "",
    };

    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from(SETTINGS_TABLE)
          .select("value")
          .eq("key", "inbox")
          .single();

        let inbox = [];
        if (data?.value) {
          try {
            inbox = JSON.parse(data.value);
          } catch {
            inbox = [];
          }
        }
        inbox.unshift(newMessage);

        if (data) {
          await supabase
            .from(SETTINGS_TABLE)
            .update({ value: JSON.stringify(inbox) })
            .eq("key", "inbox");
        } else {
          await supabase
            .from(SETTINGS_TABLE)
            .insert([{ key: "inbox", value: JSON.stringify(inbox) }]);
        }
      }

      setSubmitFeedback({
        text: `ส่งข้อความสำเร็จ ทีมงานได้รับข้อมูลของคุณ${newMessage.name}แล้ว และจะติดต่อกลับโดยเร็วที่สุดครับ`,
        type: "success",
      });
      formEl.reset();
    } catch (error) {
      console.error(error);
      setSubmitFeedback({
        text: `เกิดข้อผิดพลาดในการส่งข้อความ กรุณาโทร ${SITE_CONFIG.phoneDisplay} หรือทักไลน์ ${SITE_CONFIG.lineId} ได้เลยครับ`,
        type: "error",
      });
    }
    setIsSubmitting(false);
  };

  const handleCopyUrl = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <>
        <SiteHeader solid />
        <div
          style={{
            display: "grid",
            placeItems: "center",
            minHeight: "70vh",
            background: "var(--salt)",
            color: "var(--stone)",
          }}
        >
          กำลังโหลดข้อมูลทรัพย์...
        </div>
        <SiteFooter />
      </>
    );
  }

  if (!property) {
    return (
      <>
        <SiteHeader solid />
        <div
          style={{
            display: "grid",
            placeItems: "center",
            minHeight: "70vh",
            background: "var(--salt)",
            textAlign: "center",
            padding: "40px 20px",
          }}
        >
          <div>
            <h2 style={{ marginBottom: "10px" }}>ไม่พบข้อมูลทรัพย์ที่คุณค้นหา</h2>
            <p style={{ color: "var(--stone)", marginBottom: "22px" }}>
              ประกาศนี้อาจปิดการขายแล้วหรือไม่มีอยู่ในระบบ
            </p>
            <Link href="/#listings" className="btn btn-brass">
              กลับไปดูประกาศทั้งหมด
            </Link>
          </div>
        </div>
        <SiteFooter />
      </>
    );
  }

  const allImages = [property.img, ...(property.gallery || [])].filter(Boolean);
  const totalWa = toWa(property);
  const totalPrice = priceOf(property);
  const lineInquiryHref = getLineInquiryUrl(
    `สวัสดีครับ สนใจทรัพย์: ${property.title} (รหัส #${property.id}) ทำเล ${property.prov} ${property.area}`
  );

  return (
    <>
      <SiteHeader solid />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "RealEstateListing",
            name: property.title,
            image: allImages,
            description: `ขาย ${property.title} ทำเล ${property.prov} ${property.area} เอกสารสิทธิ์ ${property.deed}`,
            offers: {
              "@type": "Offer",
              url: `${SITE_CONFIG.url}/property/${property.id}`,
              priceCurrency: "THB",
              price: totalPrice || 0,
              availability: "https://schema.org/InStock",
            },
          }),
        }}
      />

      <main style={{ background: "var(--salt)", minHeight: "calc(100vh - 80px)", padding: "32px 0 72px" }}>
        <div className="wrap">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "22px",
            }}
          >
            <Link
              href="/#listings"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                color: "var(--stone)",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              ← กลับไปดูประกาศทั้งหมด
            </Link>

            <button type="button" className="btn btn-ghost" onClick={handleCopyUrl} style={{ padding: "7px 16px", fontSize: "0.85rem" }}>
              {copiedLink ? "คัดลอกลิงก์แล้ว ✓" : "แชร์ / คัดลอกลิงก์ทรัพย์"}
            </button>
          </div>

          <div className="detail-shell">
            <div className="m-grid">
              {/* Left: Gallery */}
              <div className="gallery-section">
                <div
                  className="main-ph"
                  onClick={() => setLightboxOpen(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setLightboxOpen(true)}
                  aria-label="คลิกเพื่อขยายรูปภาพ"
                >
                  <img src={activeImg || property.img} alt={property.title} />
                  <span
                    style={{
                      position: "absolute",
                      bottom: "12px",
                      right: "12px",
                      background: "rgba(12, 35, 32, 0.78)",
                      color: "#fff",
                      fontSize: "0.76rem",
                      padding: "4px 12px",
                      borderRadius: "999px",
                    }}
                  >
                    คลิกเพื่อขยายภาพ ({allImages.indexOf(activeImg || property.img) + 1}/{allImages.length})
                  </span>
                </div>

                {allImages.length > 1 && (
                  <div className="gallery-thumbs">
                    {allImages.map((imgUrl, idx) => (
                      <button
                        type="button"
                        key={`${imgUrl}-${idx}`}
                        className={(activeImg || property.img) === imgUrl ? "active" : ""}
                        onClick={() => setActiveImg(imgUrl)}
                        aria-label={`ดูรูปที่ ${idx + 1}`}
                      >
                        <img src={imgUrl} alt={`${property.title} รูปที่ ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Info & Pricing */}
              <div className="m-body">
                <div>
                  <p className="eyebrow">
                    {property.prov} · {property.area} · {getTypeDisplay(property.type)}
                  </p>
                  <h1 style={{ fontSize: "clamp(1.55rem, 2.5vw, 2.05rem)", lineHeight: 1.3 }}>
                    {property.title}
                  </h1>
                </div>

                <Deed rai={property.rai} ngan={property.ngan} wa={property.wa} />

                {/* Pricing Box */}
                <div className="calc">
                  {property.ppw ? (
                    <>
                      <div
                        className="row"
                        style={{ paddingBottom: "10px", borderBottom: "1px solid var(--line)" }}
                      >
                        <span style={{ fontWeight: 600, color: "var(--ink)" }}>ราคาต่อไร่</span>
                        <div style={{ textAlign: "right" }}>
                          <span
                            className="num"
                            style={{
                              fontFamily: "var(--f-display)",
                              fontSize: "1.8rem",
                              fontWeight: 700,
                              color: "var(--brass-dark)",
                            }}
                          >
                            {baht(property.ppw * 400)}
                          </span>
                          <span style={{ fontSize: "0.9rem", color: "var(--stone)", marginLeft: "6px" }}>
                            บาท / ไร่
                          </span>
                          {property.ppw * 400 >= 1000000 && (
                            <span
                              style={{
                                display: "block",
                                fontSize: "0.82rem",
                                color: "var(--emerald-ink)",
                                fontWeight: 600,
                              }}
                            >
                              ({(property.ppw * 400 / 1e6).toLocaleString("th-TH", { maximumFractionDigits: 2 })} ล้านบาท / ไร่)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="row" style={{ paddingTop: "4px" }}>
                        <span style={{ color: "var(--stone)" }}>ราคาต่อตารางวา</span>
                        <span className="num" style={{ fontWeight: 600 }}>
                          {baht(property.ppw)} บาท / ตร.ว.
                        </span>
                      </div>

                      <div className="row">
                        <span style={{ fontWeight: 600, color: "var(--ink)" }}>ราคารวมทั้งแปลง</span>
                        <div style={{ textAlign: "right" }}>
                          <span className="num" style={{ fontWeight: 700, fontSize: "1.3rem", color: "var(--ink)" }}>
                            {million(totalPrice)}
                          </span>
                          {totalPrice > 0 && (
                            <span style={{ display: "block", fontSize: "0.8rem", color: "var(--stone)" }}>
                              ({baht(totalPrice)} บาท)
                            </span>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className="row"
                        style={{ paddingBottom: "10px", borderBottom: "1px solid var(--line)" }}
                      >
                        <span style={{ fontWeight: 600, color: "var(--ink)" }}>ราคาเสนอขาย</span>
                        <div style={{ textAlign: "right" }}>
                          <span
                            className="num"
                            style={{
                              fontFamily: "var(--f-display)",
                              fontSize: "1.8rem",
                              fontWeight: 700,
                              color: "var(--brass-dark)",
                            }}
                          >
                            {million(totalPrice)}
                          </span>
                          {totalPrice > 0 && (
                            <span style={{ display: "block", fontSize: "0.82rem", color: "var(--stone)" }}>
                              ({baht(totalPrice)} บาท)
                            </span>
                          )}
                        </div>
                      </div>
                      {totalWa > 0 && totalPrice > 0 && (
                        <div className="row">
                          <span style={{ color: "var(--stone)" }}>เฉลี่ยต่อตารางวา</span>
                          <span className="num" style={{ fontWeight: 600 }}>
                            {baht(Math.round(totalPrice / totalWa))} บาท / ตร.ว.
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Co-Broker Banner */}
                  <div
                    style={{
                      marginTop: "6px",
                      padding: "12px 14px",
                      background: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
                      border: "1.5px solid #34D399",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span style={{ display: "block", fontWeight: 700, color: "#065F46", fontSize: "0.95rem" }}>
                        รับนายหน้า · ต่อรองราคาได้
                      </span>
                      <span style={{ fontSize: "0.78rem", color: "#047857" }}>
                        ยินดีร่วมงาน Co-Broker และเจรจาเงื่อนไขตรงกับเจ้าของ
                      </span>
                    </div>
                    <span
                      style={{
                        background: "#059669",
                        color: "#fff",
                        fontSize: "0.74rem",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        fontWeight: 600,
                      }}
                    >
                      ยินดีร่วมงาน
                    </span>
                  </div>
                </div>

                {/* Specs */}
                <dl className="specs">
                  <dt>เอกสารสิทธิ์</dt>
                  <dd>{property.deed || "-"}</dd>
                  <dt>เนื้อที่รวม</dt>
                  <dd className="num">
                    {baht(totalWa)} ตร.ว. ({baht(totalWa * 4)} ตร.ม.)
                  </dd>
                  <dt>ทางเข้าออก</dt>
                  <dd>{property.road || "-"}</dd>
                  <dt>สาธารณูปโภค</dt>
                  <dd>{property.util || "-"}</dd>
                  <dt>หน้ากว้าง / พื้นที่</dt>
                  <dd>{property.front || "-"}</dd>
                  {property.map_url && (
                    <>
                      <dt>พิกัดแปลง</dt>
                      <dd>
                        <a
                          href={property.map_url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "var(--brass-dark)", fontWeight: 600, textDecoration: "underline" }}
                        >
                          เปิดดูพิกัดบน Google Maps ↗
                        </a>
                      </dd>
                    </>
                  )}
                </dl>

                {property.feat && property.feat.length > 0 && (
                  <ul className="feat">
                    {property.feat.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "6px" }}>
                  <a className="btn btn-tel-solid" href={SITE_CONFIG.phoneHref} style={{ width: "100%" }}>
                    <PhoneIcon />
                    โทร {SITE_CONFIG.phoneDisplay}
                  </a>
                  <a
                    className="btn btn-line"
                    href={lineInquiryHref}
                    target="_blank"
                    rel="noreferrer"
                    style={{ width: "100%" }}
                  >
                    <LineIcon />
                    ทักไลน์ {SITE_CONFIG.lineId}
                  </a>
                </div>
              </div>
            </div>

            {/* Full-width Contact Form */}
            <div style={{ borderTop: "1px solid var(--line)", padding: "clamp(24px, 4vw, 44px)", background: "var(--paper)" }}>
              <div style={{ marginBottom: "22px" }}>
                <p className="eyebrow">นัดชมทรัพย์ / ขอสำเนาโฉนด</p>
                <h2 style={{ fontSize: "1.6rem" }}>ส่งข้อความสอบถามแปลงนี้</h2>
                <p style={{ color: "var(--stone)", margin: "6px 0 0" }}>
                  ฝากเบอร์โทรหรือข้อความไว้ ทีมงานชัยเสนาจะรีบติดต่อกลับพร้อมข้อมูลเพิ่มเติม
                </p>
              </div>

              <form onSubmit={handleContactSubmit} className="lead">
                <label>
                  ชื่อ–นามสกุล *
                  <input type="text" name="name" required placeholder="ระบุชื่อของคุณ" />
                </label>
                <label>
                  เบอร์โทรศัพท์ *
                  <input type="tel" name="phone" required placeholder="09x-xxx-xxxx" />
                </label>
                <label className="full">
                  อีเมล (ถ้ามี)
                  <input type="email" name="email" placeholder="name@example.com" />
                </label>
                <label className="full">
                  รายละเอียดที่ต้องการสอบถาม *
                  <textarea
                    name="message"
                    required
                    defaultValue={`สนใจทรัพย์ "${property.title}" ต้องการสอบถามรายละเอียดเพิ่มเติม / นัดดูพื้นที่จริงครับ`}
                  />
                </label>
                <input
                  type="hidden"
                  name="_subject"
                  value={`สนใจทรัพย์: ${property.title} (#${property.id})`}
                />
                <div className="full">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-brass"
                    style={{ padding: "13px 28px", fontSize: "0.98rem", opacity: isSubmitting ? 0.7 : 1 }}
                  >
                    {isSubmitting ? "กำลังส่งข้อความ..." : "ส่งข้อความถึงทีมงาน"}
                  </button>
                </div>
                {submitFeedback.text && (
                  <p className={`form-msg ${submitFeedback.type}`}>{submitFeedback.text}</p>
                )}
              </form>
            </div>
          </div>

          {/* Related Listings */}
          {relatedListings.length > 0 && (
            <div style={{ marginTop: "64px" }}>
              <div className="sec-head" style={{ marginBottom: "24px" }}>
                <div>
                  <p className="eyebrow">ทรัพย์แนะนำเพิ่มเติม</p>
                  <h2 style={{ fontSize: "1.9rem" }}>อสังหาริมทรัพย์ที่น่าสนใจอื่น ๆ</h2>
                </div>
                <Link href="/#listings" className="btn btn-ghost">
                  ดูทั้งหมด →
                </Link>
              </div>

              <div className="grid">
                {relatedListings.map((l) => (
                  <Link
                    key={l.id}
                    className="card"
                    href={`/property/${l.id}`}
                    aria-label={`ดูรายละเอียด ${l.title}`}
                  >
                    <div className="ph">
                      <img src={l.img} alt={l.title} loading="lazy" />
                      <span className="tag">{getTypeDisplay(l.type)}</span>
                    </div>
                    <div className="meta">
                      <span className="loc">
                        <span>●</span> {l.prov} · {l.area}
                      </span>
                      <h3>{l.title}</h3>
                      <Deed rai={l.rai} ngan={l.ngan} wa={l.wa} />
                      <div className="price-row">
                        <span className="price num">{million(priceOf(l))}</span>
                        <span className="ppw num">
                          {l.ppw ? `${baht(l.ppw)} บ./ตร.ว.` : l.front}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {lightboxOpen && (
        <div
          className="lightbox"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="ดูภาพขนาดเต็ม"
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="ปิดภาพขยาย"
          >
            ✕
          </button>
          <img
            src={activeImg || property.img}
            alt={property.title}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <SiteFooter />
      <FloatingContact />
    </>
  );
}
