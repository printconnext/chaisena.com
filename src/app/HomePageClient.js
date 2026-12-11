"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured, SETTINGS_TABLE } from "@/utils/supabase";
import { SITE_CONFIG, getLineInquiryUrl } from "@/config/site";
import {
  PLACE_NOTE,
  TYPE_OPTIONS,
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

export default function HomePageClient({ initialListings = [], initialSettings = {} }) {
  const settings = { ...SITE_CONFIG.defaultSettings, ...initialSettings };

  const [qLoc, setQLoc] = useState("");
  const [qType, setQType] = useState("");
  const [qBudget, setQBudget] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [copiedKey, setCopiedKey] = useState("");
  const [formMsg, setFormMsg] = useState({ text: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const provs = useMemo(
    () => [...new Set(initialListings.map((l) => l.prov).filter(Boolean))],
    [initialListings]
  );

  const filteredListings = useMemo(() => {
    const matched = initialListings.filter((l) => {
      if (qType && !(l.type || "").includes(qType)) return false;
      if (qLoc && l.prov !== qLoc) return false;
      if (qBudget) {
        const [a, b] = qBudget.split("-").map(Number);
        const m = priceOf(l) / 1e6;
        if (m < a || m >= b) return false;
      }
      return true;
    });

    const sorted = [...matched];
    if (sortBy === "price-asc") sorted.sort((a, b) => priceOf(a) - priceOf(b));
    if (sortBy === "price-desc") sorted.sort((a, b) => priceOf(b) - priceOf(a));
    if (sortBy === "area-desc") sorted.sort((a, b) => toWa(b) - toWa(a));
    return sorted;
  }, [initialListings, qLoc, qType, qBudget, sortBy]);

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.target;
    const formData = new FormData(formEl);
    const data = Object.fromEntries(formData.entries());

    if (!data.name?.trim() || !data.phone?.trim()) {
      setFormMsg({
        text: "กรุณากรอกชื่อและเบอร์โทรศัพท์ เพื่อให้ทีมงานชัยเสนาติดต่อกลับได้ครับ",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    setFormMsg({ text: "กำลังส่งข้อมูลให้ทีมงาน...", type: "" });

    const newMessage = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || "-",
      subject: `สนใจ${data.intent || "ซื้อ"} · ทำเล: ${data.area || "ยังไม่แน่ใจ"} · งบ: ${data.budget || "-"}`,
      message: data.message?.trim() || "(ไม่ได้ระบุข้อความเพิ่มเติม)",
      link: typeof window !== "undefined" ? window.location.href : SITE_CONFIG.url,
    };

    try {
      if (isSupabaseConfigured) {
        const { data: existing } = await supabase
          .from(SETTINGS_TABLE)
          .select("value")
          .eq("key", "inbox")
          .single();

        let inbox = [];
        if (existing?.value) {
          try {
            inbox = JSON.parse(existing.value);
          } catch {
            inbox = [];
          }
        }
        inbox.unshift(newMessage);

        if (existing) {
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

      setFormMsg({
        text: `ขอบคุณคุณ${newMessage.name} ทีมงานได้รับข้อมูลเรียบร้อยแล้ว จะติดต่อกลับที่เบอร์ ${newMessage.phone} โดยเร็วที่สุด หรือทัก LINE ${SITE_CONFIG.lineId} ได้ทันทีครับ`,
        type: "success",
      });
      formEl.reset();
    } catch {
      setFormMsg({
        text: `ไม่สามารถบันทึกผ่านระบบได้ชั่วคราว กรุณาโทร ${SITE_CONFIG.phoneDisplay} หรือแอดไลน์ ${SITE_CONFIG.lineId} ได้เลยครับ`,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetFilters = () => {
    setQLoc("");
    setQType("");
    setQBudget("");
    setSortBy("newest");
  };

  return (
    <>
      <SiteHeader />

      <main id="top">
        {/* Hero */}
        <section className="hero" style={{ padding: 0 }}>
          <img
            className="bg"
            src={settings.hero_banner}
            alt="ภาพวิวภูเขาและแสงอาทิตย์ยามเช้า อสังหาริมทรัพย์คัดพิเศษ"
          />
          <div className="wrap">
            <p className="eyebrow" style={{ color: "var(--brass-soft)" }}>
              {settings.hero_eyebrow}
            </p>
            <h1 dangerouslySetInnerHTML={{ __html: settings.hero_title }} />
            <p className="lead">{settings.hero_subtitle}</p>

            <form
              className="search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <label>
                <span>ทำเล / จังหวัด</span>
                <select value={qLoc} onChange={(e) => setQLoc(e.target.value)}>
                  <option value="">ทุกทำเลทั่วประเทศ</option>
                  {provs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>ประเภททรัพย์</span>
                <select value={qType} onChange={(e) => setQType(e.target.value)}>
                  <option value="">ทุกประเภท</option>
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>งบประมาณ</span>
                <select value={qBudget} onChange={(e) => setQBudget(e.target.value)}>
                  <option value="">ไม่จำกัดงบประมาณ</option>
                  <option value="0-20">ไม่เกิน 20 ล้านบาท</option>
                  <option value="20-40">20 – 40 ล้านบาท</option>
                  <option value="40-80">40 – 80 ล้านบาท</option>
                  <option value="80-9999">80 ล้านบาทขึ้นไป</option>
                </select>
              </label>

              <button className="btn btn-brass" type="submit">
                ค้นหาทรัพย์
              </button>
            </form>

            <div className="hero-foot">
              <span>คัดเฉพาะที่ดินมีโฉนด น.ส.4 จ.</span>
              <span>ตรวจสอบหน้างานและแนวเขตจริง</span>
              <span>รับนายหน้าและเจรจาต่อรองได้</span>
              <span>ดูแลครบจนถึงวันโอนกรรมสิทธิ์</span>
            </div>
          </div>
        </section>

        {/* Trust Strip */}
        <div className="trust-strip">
          <div className="wrap" style={{ paddingInline: 0 }}>
            <div className="trust-grid">
              <div className="trust-item">
                <div className="trust-icon" aria-hidden="true">✓</div>
                <div>
                  <b>ตรวจโฉนด น.ส.4 จ. ทุกแปลง</b>
                  <small>เอกสารสิทธิ์ถูกต้อง โปร่งใส พร้อมโอน</small>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-icon" aria-hidden="true">◎</div>
                <div>
                  <b>ลงพื้นที่จริงทุกทำเล</b>
                  <small>เช็กทางเข้าออก ไฟฟ้า ประปา และผังสี</small>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-icon" aria-hidden="true">⇄</div>
                <div>
                  <b>ยินดีรับนายหน้า · ต่อรองได้</b>
                  <small>เปิดกว้างร่วมงาน Co-Broker ทุกเคส</small>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-icon" aria-hidden="true">★</div>
                <div>
                  <b>ปรึกษาฟรี ดูแลจนวันโอน</b>
                  <small>ติดต่อตรง โทร {SITE_CONFIG.phoneDisplay}</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Listings Section */}
        <section id="listings">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow">ประกาศขายคัดพิเศษ</p>
                <h2>ทรัพย์เด่นพร้อมโอน</h2>
              </div>
              <p className="sec-desc">
                แสดงขนาดพื้นที่ตามโฉนดแบบ ไร่ – งาน – ตารางวา พร้อมราคาต่อไร่และต่อตารางวาชัดเจน
                คลิกที่แต่ละแปลงเพื่อดูแกลลอรี่ พิกัด และรายละเอียดทั้งหมด
              </p>
            </div>

            <div className="filter-bar">
              <div className="chips" role="group" aria-label="กรองตามประเภทอสังหาฯ">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={qType === ""}
                  onClick={() => setQType("")}
                >
                  ทั้งหมด ({initialListings.length})
                </button>
                {TYPE_OPTIONS.map((opt) => {
                  const count = initialListings.filter((l) =>
                    (l.type || "").includes(opt.id)
                  ).length;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      className="chip"
                      aria-pressed={qType === opt.id}
                      onClick={() => setQType(opt.id)}
                    >
                      {opt.label}
                      {count > 0 ? ` (${count})` : ""}
                    </button>
                  );
                })}
              </div>

              <label className="sort-box">
                <span>เรียงตาม:</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="newest">มาใหม่ล่าสุด</option>
                  <option value="price-asc">ราคา: ต่ำ → สูง</option>
                  <option value="price-desc">ราคา: สูง → ต่ำ</option>
                  <option value="area-desc">เนื้อที่: มาก → น้อย</option>
                </select>
              </label>
            </div>

            {(qLoc || qBudget || qType) && (
              <p className="result-note">
                <span>
                  พบ <b>{filteredListings.length}</b> รายการ
                  {qLoc ? ` · ทำเล ${qLoc}` : ""}
                  {qBudget ? ` · งบ ${qBudget.replace("-9999", "+")} ล้านบาท` : ""}
                </span>
                <button type="button" onClick={resetFilters}>
                  ล้างตัวกรองทั้งหมด
                </button>
              </p>
            )}

            <div className="grid">
              {filteredListings.length > 0 ? (
                filteredListings.map((l) => {
                  const total = priceOf(l);
                  return (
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
                          <div>
                            <span className="price num">{million(total)}</span>
                            {l.ppw ? (
                              <span className="ppr-note num">
                                ไร่ละ {baht(l.ppw * 400)} บาท
                              </span>
                            ) : null}
                          </div>
                          <span className="ppw num">
                            {l.ppw ? `${baht(l.ppw)} บ./ตร.ว.` : l.front}
                          </span>
                        </div>

                        <div className="broker-badge">
                          <span className="broker-pill">รับนายหน้า · ต่อรองราคาได้</span>
                          <span className="card-link-hint">ดูรายละเอียด →</span>
                        </div>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="empty">
                  <p style={{ margin: "0 0 14px", fontSize: "1.05rem", color: "var(--ink)" }}>
                    ยังไม่มีแปลงที่ตรงกับเงื่อนไขที่เลือก
                  </p>
                  <p style={{ margin: "0 0 18px" }}>
                    ลองล้างตัวกรอง หรือฝากสเปกที่ดินที่ต้องการไว้ให้ทีมงานช่วยหาแปลงนอกตลาด (Off-Market) ได้ครับ
                  </p>
                  <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                    แสดงทรัพย์ทั้งหมด
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Destinations */}
        <section className="band" id="places">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow" style={{ color: "var(--brass-soft)" }}>
                  ทำเลที่เราดูแล
                </p>
                <h2>คัดสรรทำเลทองทั่วไทย</h2>
              </div>
              <p className="sec-desc">
                ทีมงานลงพื้นที่จริงในทุกทำเลศักยภาพ คลิกเลือกจังหวัดเพื่อดูรายการทรัพย์ที่เปิดขายอยู่ในขณะนี้
              </p>
            </div>
            <div className="dest">
              {provs.map((p) => {
                const items = initialListings.filter((l) => l.prov === p);
                const prices = items.map(priceOf).filter((x) => x > 0);
                const min = prices.length ? Math.min(...prices) : 0;
                return (
                  <button
                    type="button"
                    key={p}
                    onClick={() => {
                      setQLoc(p);
                      setQType("");
                      document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <small>{PLACE_NOTE[p] || "ทำเลศักยภาพ"}</small>
                    <b>{p}</b>
                    <span>
                      {items.length} แปลง{min > 0 ? ` · เริ่ม ${million(min)}` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section id="why">
          <div className="wrap promise">
            <div className="ph">
              <img src={settings.why_img} alt={settings.why_title} loading="lazy" />
            </div>
            <div>
              <p className="eyebrow">{settings.why_eyebrow}</p>
              <h2>{settings.why_title}</h2>
              <ul>
                <li>
                  <i>01</i>
                  <div>
                    <b>{settings.why_1_title}</b>
                    <p>{settings.why_1_desc}</p>
                  </div>
                </li>
                <li>
                  <i>02</i>
                  <div>
                    <b>{settings.why_2_title}</b>
                    <p>{settings.why_2_desc}</p>
                  </div>
                </li>
                <li>
                  <i>03</i>
                  <div>
                    <b>{settings.why_3_title}</b>
                    <p>{settings.why_3_desc}</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="steps-sec" id="steps">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow">ขั้นตอนการซื้อ–ขาย</p>
                <h2>โปร่งใสทุกขั้นตอน จากทักไลน์ถึงวันโอน</h2>
              </div>
              <p className="sec-desc">
                ไม่ว่าจะเป็นผู้ซื้อ นักลงทุน หรือเจ้าของที่ดินที่ต้องการฝากขาย เราดูแลแบบตัวต่อตัวอย่างเป็นระบบ
              </p>
            </div>
            <ol className="steps">
              <li>
                <b>บอกโจทย์และงบประมาณ</b>
                <p>โทรหรือทักไลน์ {SITE_CONFIG.lineId} แจ้งทำเล ขนาดที่ดิน หรือความต้องการ</p>
              </li>
              <li>
                <b>คัดส่งแปลงตรงสเปก</b>
                <p>ส่งข้อมูลแปลงที่ตรงโจทย์ พร้อมภาพหน้างาน พิกัด และรายละเอียดโฉนด</p>
              </li>
              <li>
                <b>นัดชมพื้นที่จริง</b>
                <p>ทีมงานพาลงพื้นที่ดูแปลงจริง ชี้แนวเขต และตรวจสอบสภาพแวดล้อมรอบแปลง</p>
              </li>
              <li>
                <b>เจรจาและทำสัญญา</b>
                <p>ช่วยเจรจาราคาและเงื่อนไขอย่างเป็นธรรม จัดทำสัญญาจะซื้อจะขายชัดเจน</p>
              </li>
              <li>
                <b>โอนกรรมสิทธิ์ครบจบ</b>
                <p>ประสานงานและดูแลที่สำนักงานที่ดินจนรับโฉนดเรียบร้อย</p>
              </li>
            </ol>
          </div>
        </section>

        {/* Contact & Consignment */}
        <section className="contact" id="contact">
          <div className="wrap">
            <div className="contact-card">
              <div className="contact-grid">
                <div className="contact-info">
                  <p className="eyebrow">ติดต่อ / ฝากขายอสังหาฯ</p>
                  <h2>กำลังมองหาที่ดินทำเลดี หรือต้องการฝากขายทรัพย์กับเรา</h2>
                  <p style={{ color: "var(--stone)", marginTop: "12px", maxWidth: "46ch" }}>
                    ฝากข้อมูลไว้ให้ทีมงานติดต่อกลับ หรือโทรและแอดไลน์เพื่อพูดคุยประเมินราคาและวางแผนการขายได้ทันที
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "22px" }}>
                    <a className="btn btn-tel-solid" href={SITE_CONFIG.phoneHref}>
                      <PhoneIcon />
                      โทร {SITE_CONFIG.phoneDisplay}
                    </a>
                    <a
                      className="btn btn-line"
                      href={getLineInquiryUrl("สวัสดีครับ สนใจสอบถาม/ฝากขายอสังหาริมทรัพย์กับชัยเสนา Property")}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <LineIcon />
                      ทักไลน์ {SITE_CONFIG.lineId}
                    </a>
                  </div>

                  <dl>
                    <dt>LINE ID</dt>
                    <dd>
                      <span>{SITE_CONFIG.lineId}</span>
                      <button
                        type="button"
                        className="copy-btn"
                        onClick={() => handleCopy("line", SITE_CONFIG.lineId)}
                      >
                        {copiedKey === "line" ? "คัดลอกแล้ว ✓" : "คัดลอก"}
                      </button>
                    </dd>
                    <dt>เบอร์โทร</dt>
                    <dd>
                      <span className="num">{SITE_CONFIG.phoneDisplay}</span>
                      <button
                        type="button"
                        className="copy-btn"
                        onClick={() => handleCopy("phone", SITE_CONFIG.phoneRaw)}
                      >
                        {copiedKey === "phone" ? "คัดลอกแล้ว ✓" : "คัดลอก"}
                      </button>
                    </dd>
                    <dt>เว็บไซต์</dt>
                    <dd>{SITE_CONFIG.domain}</dd>
                    <dt>เวลาทำการ</dt>
                    <dd>{SITE_CONFIG.hours}</dd>
                  </dl>
                </div>

                <form className="lead" onSubmit={handleFormSubmit} noValidate>
                  <div className="full">
                    <p style={{ margin: "0 0 8px", fontSize: "0.86rem", fontWeight: 500, color: "var(--stone)" }}>
                      ความต้องการของคุณ
                    </p>
                    <div className="seg">
                      <input type="radio" name="intent" id="iBuy" value="ซื้อที่ดิน/อสังหาฯ" defaultChecked />
                      <label htmlFor="iBuy">หาซื้อที่ดิน / บ้านพัก</label>
                      <input type="radio" name="intent" id="iSell" value="ฝากขายที่ดิน/อสังหาฯ" />
                      <label htmlFor="iSell">ฝากขายอสังหาฯ</label>
                      <input type="radio" name="intent" id="iBroker" value="ร่วมงานนายหน้า" />
                      <label htmlFor="iBroker">ร่วมงานนายหน้า (Co-Broker)</label>
                    </div>
                  </div>

                  <label htmlFor="fName">
                    ชื่อ–นามสกุล *
                    <input id="fName" name="name" type="text" required autoComplete="name" placeholder="เช่น คุณสมชาย" />
                  </label>
                  <label htmlFor="fPhone">
                    เบอร์โทรศัพท์ *
                    <input id="fPhone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="09x-xxx-xxxx" />
                  </label>

                  <label htmlFor="fArea">
                    ทำเลที่สนใจ / ทำเลทรัพย์
                    <select id="fArea" name="area">
                      <option value="ยังไม่แน่ใจ / หลายทำเล">ยังไม่แน่ใจ / หลายทำเล</option>
                      {provs.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                      <option value="จังหวัดอื่นๆ">จังหวัดอื่นๆ</option>
                    </select>
                  </label>

                  <label htmlFor="fBudget">
                    งบประมาณ / ราคาเสนอขาย
                    <select id="fBudget" name="budget">
                      <option value="ไม่เกิน 20 ล้านบาท">ไม่เกิน 20 ล้านบาท</option>
                      <option value="20 – 40 ล้านบาท">20 – 40 ล้านบาท</option>
                      <option value="40 – 80 ล้านบาท">40 – 80 ล้านบาท</option>
                      <option value="80 ล้านบาทขึ้นไป">80 ล้านบาทขึ้นไป</option>
                    </select>
                  </label>

                  <label className="full" htmlFor="fMsg">
                    รายละเอียดเพิ่มเติม
                    <textarea
                      id="fMsg"
                      name="message"
                      placeholder="เช่น ต้องการที่ดินติดหาด หน้ากว้าง 40 ม. ขึ้นไป หรือรายละเอียดแปลงที่ต้องการฝากขาย"
                    />
                  </label>

                  <div className="full">
                    <button
                      className="btn btn-brass"
                      type="submit"
                      disabled={isSubmitting}
                      style={{ width: "100%", paddingBlock: "14px", fontSize: "1rem" }}
                    >
                      {isSubmitting ? "กำลังส่งข้อมูล..." : "ส่งข้อมูลให้ทีมงานชัยเสนา"}
                    </button>
                  </div>

                  {formMsg.text && (
                    <p className={`form-msg ${formMsg.type}`}>{formMsg.text}</p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingContact />
    </>
  );
}
