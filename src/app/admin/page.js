"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured, LISTINGS_TABLE, SETTINGS_TABLE } from "@/utils/supabase";
import { SITE_CONFIG } from "@/config/site";
import { TYPE_OPTIONS, LISTINGS } from "@/utils/helpers";

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "0995965456";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("listings");

  const [listings, setListings] = useState([]);
  const [mode, setMode] = useState("create");

  const defaultForm = {
    title: "",
    prov: "",
    area: "",
    type: ["sea"],
    rai: 0,
    ngan: 0,
    wa: 0,
    ppw: "",
    ppr: "",
    total: "",
    road: "",
    util: "",
    front: "",
    feat: "",
    deed: "โฉนด น.ส.4 จ.",
    img: "",
    gallery: [],
    map_url: "",
  };

  const [form, setForm] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);

  // Homepage Settings
  const defaults = SITE_CONFIG.defaultSettings;
  const [heroBanner, setHeroBanner] = useState(defaults.hero_banner);
  const [bannerFile, setBannerFile] = useState(null);
  const [heroEyebrow, setHeroEyebrow] = useState(defaults.hero_eyebrow);
  const [heroTitle, setHeroTitle] = useState(defaults.hero_title);
  const [heroSubtitle, setHeroSubtitle] = useState(defaults.hero_subtitle);

  const [whyEyebrow, setWhyEyebrow] = useState(defaults.why_eyebrow);
  const [whyTitle, setWhyTitle] = useState(defaults.why_title);
  const [whyImg, setWhyImg] = useState(defaults.why_img);
  const [whyFile, setWhyFile] = useState(null);
  const [why1Title, setWhy1Title] = useState(defaults.why_1_title);
  const [why1Desc, setWhy1Desc] = useState(defaults.why_1_desc);
  const [why2Title, setWhy2Title] = useState(defaults.why_2_title);
  const [why2Desc, setWhy2Desc] = useState(defaults.why_2_desc);
  const [why3Title, setWhy3Title] = useState(defaults.why_3_title);
  const [why3Desc, setWhy3Desc] = useState(defaults.why_3_desc);

  const [inbox, setInbox] = useState([]);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("chaisena_admin_auth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchListings();
      fetchSettings();
    } else {
      setListings(LISTINGS);
    }
  }, []);

  async function fetchSettings() {
    const { data } = await supabase.from(SETTINGS_TABLE).select("*");
    if (data) {
      const s = Object.fromEntries(data.map((x) => [x.key, x.value]));
      if (s.hero_banner) setHeroBanner(s.hero_banner);
      if (s.hero_eyebrow) setHeroEyebrow(s.hero_eyebrow);
      if (s.hero_title) setHeroTitle(s.hero_title);
      if (s.hero_subtitle) setHeroSubtitle(s.hero_subtitle);
      if (s.why_eyebrow) setWhyEyebrow(s.why_eyebrow);
      if (s.why_title) setWhyTitle(s.why_title);
      if (s.why_img) setWhyImg(s.why_img);
      if (s.why_1_title) setWhy1Title(s.why_1_title);
      if (s.why_1_desc) setWhy1Desc(s.why_1_desc);
      if (s.why_2_title) setWhy2Title(s.why_2_title);
      if (s.why_2_desc) setWhy2Desc(s.why_2_desc);
      if (s.why_3_title) setWhy3Title(s.why_3_title);
      if (s.why_3_desc) setWhy3Desc(s.why_3_desc);
      if (s.inbox) {
        try {
          setInbox(JSON.parse(s.inbox));
        } catch {
          setInbox([]);
        }
      }
    }
  }

  async function fetchListings() {
    const { data, error } = await supabase
      .from(LISTINGS_TABLE)
      .select("*")
      .order("id", { ascending: false });
    if (!error && data) {
      setListings(data);
    }
  }

  async function handleSettingsSave(e) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      alert("กรุณาเชื่อมต่อ Supabase ในไฟล์ .env.local ก่อนบันทึกการตั้งค่าครับ");
      return;
    }

    setSavingSettings(true);
    try {
      let imgUrl = heroBanner;
      if (bannerFile) {
        const fileExt = bannerFile.name.split(".").pop();
        const fileName = `chaisena/banner/${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(fileName, bannerFile);
        if (uploadError) throw new Error("อัปโหลดรูปภาพปกล้มเหลว: " + uploadError.message);
        const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
        imgUrl = data.publicUrl;
      }

      let wImgUrl = whyImg;
      if (whyFile) {
        const fileExt = whyFile.name.split(".").pop();
        const fileName = `chaisena/banner/${Date.now()}_why.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(fileName, whyFile);
        if (uploadError) throw new Error("อัปโหลดรูปประกอบล้มเหลว: " + uploadError.message);
        const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
        wImgUrl = data.publicUrl;
      }

      const updates = [
        { key: "hero_banner", value: imgUrl },
        { key: "hero_eyebrow", value: heroEyebrow },
        { key: "hero_title", value: heroTitle },
        { key: "hero_subtitle", value: heroSubtitle },
        { key: "why_img", value: wImgUrl },
        { key: "why_eyebrow", value: whyEyebrow },
        { key: "why_title", value: whyTitle },
        { key: "why_1_title", value: why1Title },
        { key: "why_1_desc", value: why1Desc },
        { key: "why_2_title", value: why2Title },
        { key: "why_2_desc", value: why2Desc },
        { key: "why_3_title", value: why3Title },
        { key: "why_3_desc", value: why3Desc },
      ];

      for (const item of updates) {
        if (!item.value && (item.key === "hero_banner" || item.key === "why_img")) continue;
        const { error } = await supabase
          .from(SETTINGS_TABLE)
          .upsert({ key: item.key, value: item.value }, { onConflict: "key" });
        if (error) {
          const { data: existing } = await supabase
            .from(SETTINGS_TABLE)
            .select("*")
            .eq("key", item.key);
          if (existing && existing.length > 0) {
            await supabase.from(SETTINGS_TABLE).update({ value: item.value }).eq("key", item.key);
          } else {
            await supabase.from(SETTINGS_TABLE).insert([{ key: item.key, value: item.value }]);
          }
        }
      }

      setHeroBanner(imgUrl);
      setBannerFile(null);
      setWhyImg(wImgUrl);
      setWhyFile(null);
      alert("บันทึกการตั้งค่าหน้าเว็บสำเร็จ!");
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก: " + err.message);
    }
    setSavingSettings(false);
  }

  const handleEdit = (item) => {
    setMode("edit");
    const itemPpw = item.ppw != null && item.ppw !== "" ? item.ppw : "";
    const itemPpr = itemPpw !== "" ? Math.round(Number(itemPpw) * 400) : "";
    const itemTotalWa =
      (Number(item.rai) || 0) * 400 + (Number(item.ngan) || 0) * 100 + (Number(item.wa) || 0);
    const itemTotal =
      item.total != null && item.total !== ""
        ? item.total
        : itemPpw !== "" && itemTotalWa > 0
          ? Math.round(itemTotalWa * Number(itemPpw))
          : "";

    setForm({
      id: item.id,
      title: item.title || "",
      prov: item.prov || "",
      area: item.area || "",
      type:
        typeof item.type === "string"
          ? item.type.split(",").filter(Boolean)
          : item.type || ["sea"],
      rai: item.rai || 0,
      ngan: item.ngan || 0,
      wa: item.wa || 0,
      ppw: itemPpw,
      ppr: itemPpr,
      total: itemTotal,
      road: item.road || "",
      util: item.util || "",
      front: item.front || "",
      feat: item.feat ? item.feat.join(", ") : "",
      deed: item.deed || "โฉนด น.ส.4 จ.",
      img: item.img || "",
      gallery: item.gallery || [],
      map_url: item.map_url || "",
    });
    setImageFile(null);
    setGalleryFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreateNew = () => {
    setMode("create");
    setForm(defaultForm);
    setImageFile(null);
    setGalleryFiles([]);
  };

  async function handleDelete(id) {
    if (!isSupabaseConfigured) {
      alert("กรุณาเชื่อมต่อ Supabase ก่อนลบข้อมูลครับ");
      return;
    }
    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้? (ไม่สามารถกู้คืนได้)")) {
      await supabase.from(LISTINGS_TABLE).delete().eq("id", id);
      alert("ลบประกาศเรียบร้อยแล้ว");
      fetchListings();
      if (form.id === id) handleCreateNew();
    }
  }

  async function handleDeleteMessage(msgId) {
    if (!isSupabaseConfigured) return;
    if (!confirm("ต้องการลบข้อความนี้ใช่หรือไม่?")) return;
    const nextInbox = inbox.filter((m) => m.id !== msgId);
    await supabase
      .from(SETTINGS_TABLE)
      .upsert({ key: "inbox", value: JSON.stringify(nextInbox) }, { onConflict: "key" });
    setInbox(nextInbox);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      alert("กรุณาตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local ก่อนครับ");
      return;
    }

    setLoading(true);
    let imgUrl = form.img || "";
    let galleryUrls = form.gallery || [];

    try {
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `chaisena/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(fileName, imageFile);
        if (uploadError) throw new Error("อัปโหลดรูปภาพหลักล้มเหลว: " + uploadError.message);
        const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
        imgUrl = data.publicUrl;
      }

      if (galleryFiles && galleryFiles.length > 0) {
        const newGalleryUrls = [];
        const maxFiles = Math.min(galleryFiles.length, 10);
        for (let i = 0; i < maxFiles; i++) {
          const file = galleryFiles[i];
          const fileExt = file.name.split(".").pop();
          const fileName = `chaisena/gallery/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from("property-images")
            .upload(fileName, file);
          if (!uploadError) {
            const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
            newGalleryUrls.push(data.publicUrl);
          }
        }
        galleryUrls = [...(form.gallery || []), ...newGalleryUrls];
      }

      const { id: _formId, ppr: _ppr, ...formDataToSave } = form;
      const payload = {
        ...formDataToSave,
        type: Array.isArray(form.type) ? form.type.join(",") : form.type,
        rai: form.rai === "" ? 0 : Number(form.rai),
        ngan: form.ngan === "" ? 0 : Number(form.ngan),
        wa: form.wa === "" ? 0 : Number(form.wa),
        ppw: form.ppw === "" ? null : Number(form.ppw),
        total: form.total === "" ? null : Number(form.total),
        img: imgUrl,
        gallery: galleryUrls,
        feat: form.feat
          ? form.feat
              .split(",")
              .map((f) => f.trim())
              .filter(Boolean)
          : [],
        map_url: form.map_url || null,
      };

      if (mode === "edit") {
        const { error } = await supabase.from(LISTINGS_TABLE).update(payload).eq("id", form.id);
        if (error) throw error;
        alert("อัปเดตข้อมูลเรียบร้อยแล้ว!");
      } else {
        const { error } = await supabase.from(LISTINGS_TABLE).insert([payload]);
        if (error) throw error;
        alert("เพิ่มประกาศทรัพย์ใหม่เรียบร้อยแล้ว!");
      }

      handleCreateNew();
      fetchListings();
    } catch (err) {
      alert("เกิดข้อผิดพลาด: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      const curRai = name === "rai" ? (value === "" ? 0 : Number(value)) : prev.rai === "" ? 0 : Number(prev.rai);
      const curNgan = name === "ngan" ? (value === "" ? 0 : Number(value)) : prev.ngan === "" ? 0 : Number(prev.ngan);
      const curWa = name === "wa" ? (value === "" ? 0 : Number(value)) : prev.wa === "" ? 0 : Number(prev.wa);
      const totalWa = curRai * 400 + curNgan * 100 + curWa;

      if (name === "ppw") {
        if (value === "") {
          next.ppr = "";
          next.total = "";
        } else {
          const numPpw = Number(value);
          next.ppr = Math.round(numPpw * 400);
          next.total = totalWa > 0 ? Math.round(totalWa * numPpw) : "";
        }
      } else if (name === "ppr") {
        if (value === "") {
          next.ppw = "";
          next.total = "";
        } else {
          const numPpr = Number(value);
          next.ppw = Math.round(numPpr / 400);
          next.total = totalWa > 0 ? Math.round(totalWa * (numPpr / 400)) : "";
        }
      } else if (name === "rai" || name === "ngan" || name === "wa") {
        if (next.ppw !== "" && next.ppw != null) {
          next.total = totalWa > 0 ? Math.round(totalWa * Number(next.ppw)) : "";
        } else if (next.ppr !== "" && next.ppr != null) {
          next.total = totalWa > 0 ? Math.round(totalWa * (Number(next.ppr) / 400)) : "";
        }
      }

      return next;
    });
  };

  const handleTypeToggle = (typeVal) => {
    setForm((prev) => {
      const currentTypes = Array.isArray(prev.type)
        ? prev.type
        : prev.type
          ? prev.type.split(",")
          : [];
      return {
        ...prev,
        type: currentTypes.includes(typeVal)
          ? currentTypes.filter((t) => t !== typeVal)
          : [...currentTypes, typeVal],
      };
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("chaisena_admin_auth", "true");
      }
    } else {
      alert("รหัสผ่านไม่ถูกต้อง");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("chaisena_admin_auth");
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "100vh", background: "var(--salt)", padding: "20px" }}>
        <form
          onSubmit={handleLogin}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            padding: "40px 34px",
            borderRadius: "18px",
            boxShadow: "var(--shadow-md)",
            textAlign: "center",
            width: "min(380px, 100%)",
          }}
        >
          <p className="eyebrow" style={{ justifyContent: "center" }}>{SITE_CONFIG.brandFull}</p>
          <h2 style={{ margin: "0 0 8px", fontSize: "1.65rem" }}>ระบบจัดการหลังบ้าน</h2>
          <p style={{ color: "var(--stone)", fontSize: "0.9rem", margin: "0 0 24px" }}>
            กรอกรหัสผ่านผู้ดูแลระบบเพื่อจัดการประกาศทรัพย์และข้อความลูกค้า
          </p>
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="รหัสผ่านผู้ดูแลระบบ..."
            style={{
              width: "100%",
              padding: "12px 16px",
              marginBottom: "16px",
              border: "1px solid var(--line-strong)",
              borderRadius: "10px",
              fontSize: "1rem",
              background: "var(--paper)",
            }}
            autoFocus
          />
          <button type="submit" className="btn btn-brass" style={{ width: "100%", paddingBlock: "12px" }}>
            เข้าสู่ระบบ
          </button>
          <div style={{ marginTop: "18px" }}>
            <Link href="/" style={{ fontSize: "0.86rem", color: "var(--stone)", textDecoration: "none" }}>
              ← กลับไปหน้าเว็บไซต์
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--salt)", paddingBottom: "48px" }}>
      <style>{`
        .adm-bar { background: var(--ink); color: var(--paper); padding: 16px 0; margin-bottom: 28px; }
        .adm-bar-inner { max-width: 1240px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
        .adm-wrap { max-width: 1240px; margin: 0 auto; padding: 0 20px; }
        .adm-tabs { display: flex; gap: 10px; margin-bottom: 24px; flex-wrap: wrap; }
        .adm-tab { padding: 10px 20px; border-radius: 999px; border: 1px solid var(--line-strong); background: var(--surface); color: var(--stone); font-weight: 600; cursor: pointer; font-size: 0.94rem; }
        .adm-tab.active { background: var(--ink); color: var(--paper); border-color: var(--ink); }
        .adm-layout { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); gap: 24px; align-items: start; }
        @media (max-width: 960px) { .adm-layout { grid-template-columns: 1fr; } }
        .adm-card { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 26px; box-shadow: var(--shadow-sm); }
        .adm-input { width: 100%; padding: 10px 12px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--paper); margin-top: 4px; font-size: 0.95rem; }
        .adm-input:focus { outline: none; border-color: var(--brass); background: #fff; }
        .adm-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 16px; }
        .adm-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
        @media (max-width: 640px) { .adm-grid-2, .adm-grid-3 { grid-template-columns: 1fr; } }
        .adm-box { background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
        .adm-list-item { display: flex; gap: 12px; border: 1px solid var(--line); padding: 12px; border-radius: 12px; margin-bottom: 10px; background: var(--paper); }
      `}</style>

      <div className="adm-bar">
        <div className="adm-bar-inner">
          <div>
            <strong style={{ fontFamily: "var(--f-display)", fontSize: "1.25rem" }}>
              {SITE_CONFIG.brandFull} · Admin
            </strong>
            <span style={{ display: "block", fontSize: "0.78rem", opacity: 0.72 }}>
              {SITE_CONFIG.domain} · โทร {SITE_CONFIG.phoneDisplay} · LINE {SITE_CONFIG.lineId}
            </span>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Link href="/" className="btn btn-tel" style={{ padding: "8px 16px", fontSize: "0.86rem" }}>
              ดูหน้าเว็บไซต์ ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn"
              style={{ padding: "8px 16px", fontSize: "0.86rem", background: "rgba(255,255,255,0.12)", color: "#fff" }}
            >
              ออกจากระบบ
            </button>
          </div>
        </div>
      </div>

      <div className="adm-wrap">
        {!isSupabaseConfigured && (
          <div
            style={{
              background: "#FFFBEB",
              border: "1px solid #F59E0B",
              borderRadius: "12px",
              padding: "16px 20px",
              marginBottom: "22px",
              color: "#92400E",
              fontSize: "0.92rem",
            }}
          >
            <strong>โหมดแสดงผลตัวอย่าง (ยังไม่เชื่อมต่อ Supabase):</strong> ตอนนี้หน้าเว็บแสดงข้อมูลตัวอย่าง
            หากต้องการเพิ่ม/แก้ไข/ลบประกาศจริง ให้สร้างโปรเจกต์ Supabase รันไฟล์ <code>supabase-schema.sql</code>{" "}
            และใส่ค่า <code>NEXT_PUBLIC_SUPABASE_URL</code> กับ <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> ใน <code>.env.local</code>
          </div>
        )}

        <div className="adm-tabs">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`adm-tab ${activeTab === "listings" ? "active" : ""}`}
          >
            จัดการประกาศทรัพย์ ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`adm-tab ${activeTab === "inbox" ? "active" : ""}`}
          >
            กล่องข้อความลูกค้า{inbox.length > 0 ? ` (${inbox.length})` : ""}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`adm-tab ${activeTab === "settings" ? "active" : ""}`}
          >
            ตั้งค่าหน้าแรก
          </button>
        </div>

        {/* Tab: Listings */}
        {activeTab === "listings" && (
          <div className="adm-layout">
            <div className="adm-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid var(--line)",
                  paddingBottom: "14px",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ fontSize: "1.4rem" }}>
                  {mode === "edit" ? "แก้ไขข้อมูลประกาศทรัพย์" : "เพิ่มประกาศทรัพย์ใหม่"}
                </h2>
                {mode === "edit" && (
                  <button
                    type="button"
                    onClick={handleCreateNew}
                    className="btn btn-ghost"
                    style={{ padding: "6px 14px", fontSize: "0.85rem" }}
                  >
                    + สร้างประกาศใหม่
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="adm-grid-2">
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ fontWeight: 600, fontSize: "0.88rem" }}>หัวข้อประกาศ *</label>
                    <input type="text" name="title" required value={form.title} onChange={handleChange} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: "0.88rem" }}>จังหวัด *</label>
                    <input type="text" name="prov" required value={form.prov} onChange={handleChange} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontWeight: 600, fontSize: "0.88rem" }}>อำเภอ / ทำเล / ย่าน *</label>
                    <input type="text" name="area" required value={form.area} onChange={handleChange} className="adm-input" />
                  </div>
                </div>

                <div className="adm-box">
                  <label style={{ display: "block", marginBottom: "10px", fontWeight: 600, fontSize: "0.88rem" }}>
                    ประเภททรัพย์ (เลือกได้มากกว่า 1 ข้อ)
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {TYPE_OPTIONS.map((opt) => {
                      const isChecked = Array.isArray(form.type)
                        ? form.type.includes(opt.id)
                        : (form.type || "").includes(opt.id);
                      return (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() => handleTypeToggle(opt.id)}
                          style={{
                            padding: "6px 14px",
                            borderRadius: "999px",
                            border: isChecked ? "1px solid var(--ink)" : "1px solid var(--line-strong)",
                            background: isChecked ? "var(--ink)" : "#fff",
                            color: isChecked ? "#fff" : "var(--stone)",
                            fontSize: "0.85rem",
                            cursor: "pointer",
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="adm-box">
                  <h3 style={{ fontSize: "1rem", marginBottom: "10px" }}>ขนาดพื้นที่ตามโฉนด</h3>
                  <div className="adm-grid-3">
                    <div>
                      <label style={{ fontSize: "0.84rem" }}>ไร่</label>
                      <input type="number" name="rai" value={form.rai} onChange={handleChange} className="adm-input" min="0" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.84rem" }}>งาน</label>
                      <input type="number" name="ngan" value={form.ngan} onChange={handleChange} className="adm-input" min="0" max="3" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.84rem" }}>ตารางวา</label>
                      <input type="number" name="wa" value={form.wa} onChange={handleChange} className="adm-input" min="0" max="99" />
                    </div>
                  </div>
                  {(() => {
                    const wa = (Number(form.rai) || 0) * 400 + (Number(form.ngan) || 0) * 100 + (Number(form.wa) || 0);
                    return wa > 0 ? (
                      <div style={{ marginTop: "8px", fontSize: "0.85rem", color: "var(--stone)" }}>
                        รวมทั้งสิ้น <b>{wa.toLocaleString("th-TH")}</b> ตารางวา ({(wa * 4).toLocaleString("th-TH")} ตร.ม.)
                      </div>
                    ) : null;
                  })()}
                </div>

                <div className="adm-box">
                  <h3 style={{ fontSize: "1rem", marginBottom: "10px" }}>ราคาเสนอขาย (คำนวณอัตโนมัติ)</h3>
                  <div className="adm-grid-3">
                    <div>
                      <label style={{ fontSize: "0.84rem", fontWeight: 600 }}>ราคาต่อตารางวา (บาท)</label>
                      <input type="number" name="ppw" value={form.ppw} onChange={handleChange} className="adm-input" placeholder="เช่น 25000" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.84rem", fontWeight: 600 }}>ราคาต่อไร่ (บาท)</label>
                      <input type="number" name="ppr" value={form.ppr} onChange={handleChange} className="adm-input" placeholder="คำนวณอัตโนมัติ" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.84rem", fontWeight: 600 }}>ราคารวมยกแปลง (บาท)</label>
                      <input type="number" name="total" value={form.total} onChange={handleChange} className="adm-input" placeholder="คำนวณอัตโนมัติ" />
                    </div>
                  </div>
                </div>

                <div className="adm-grid-2">
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>เอกสารสิทธิ์</label>
                    <input type="text" name="deed" value={form.deed} onChange={handleChange} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ทางเข้าออก / ถนน</label>
                    <input type="text" name="road" value={form.road} onChange={handleChange} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>สาธารณูปโภค</label>
                    <input type="text" name="util" value={form.util} onChange={handleChange} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>หน้ากว้าง / พื้นที่ใช้สอย</label>
                    <input type="text" name="front" value={form.front} onChange={handleChange} className="adm-input" />
                  </div>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>จุดเด่น (คั่นด้วยเครื่องหมายจุลภาค ,)</label>
                  <input type="text" name="feat" value={form.feat} onChange={handleChange} className="adm-input" placeholder="ติดหาดทราย, วิวพระอาทิตย์ตก, โฉนดพร้อมโอน" />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ลิงก์ Google Maps (ถ้ามี)</label>
                  <input type="url" name="map_url" value={form.map_url} onChange={handleChange} className="adm-input" placeholder="https://maps.app.goo.gl/..." />
                </div>

                <div className="adm-box">
                  <label style={{ display: "block", marginBottom: "10px", fontWeight: 600 }}>รูปภาพหลัก</label>
                  {(imageFile || form.img) && (
                    <img
                      src={imageFile ? URL.createObjectURL(imageFile) : form.img}
                      alt="Preview"
                      style={{ width: "100%", maxHeight: "260px", objectFit: "cover", borderRadius: "10px", marginBottom: "12px" }}
                    />
                  )}
                  <div className="adm-grid-2" style={{ marginBottom: 0 }}>
                    <div>
                      <label style={{ fontSize: "0.82rem", color: "var(--stone)" }}>อัปโหลดไฟล์รูปภาพ</label>
                      <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="adm-input" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.82rem", color: "var(--stone)" }}>หรือวางลิงก์รูปภาพ (URL)</label>
                      <input type="url" name="img" value={form.img} onChange={handleChange} className="adm-input" placeholder="https://..." />
                    </div>
                  </div>
                </div>

                <div className="adm-box">
                  <label style={{ display: "block", marginBottom: "10px", fontWeight: 600 }}>รูปภาพแกลลอรี่เพิ่มเติม</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                    {form.gallery?.map((url, i) => (
                      <div key={`old-${i}`} style={{ position: "relative" }}>
                        <img src={url} alt="" style={{ width: "76px", height: "76px", objectFit: "cover", borderRadius: "8px" }} />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, idx) => idx !== i),
                            }))
                          }
                          style={{
                            position: "absolute",
                            top: "-6px",
                            right: "-6px",
                            background: "#DC2626",
                            color: "#fff",
                            border: 0,
                            borderRadius: "50%",
                            width: "20px",
                            height: "20px",
                            cursor: "pointer",
                            fontSize: "11px",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {galleryFiles.map((file, i) => (
                      <div key={`new-${i}`} style={{ position: "relative" }}>
                        <img
                          src={URL.createObjectURL(file)}
                          alt=""
                          style={{ width: "76px", height: "76px", objectFit: "cover", borderRadius: "8px", border: "2px solid var(--brass)" }}
                        />
                        <button
                          type="button"
                          onClick={() => setGalleryFiles((prev) => prev.filter((_, idx) => idx !== i))}
                          style={{
                            position: "absolute",
                            top: "-6px",
                            right: "-6px",
                            background: "#DC2626",
                            color: "#fff",
                            border: 0,
                            borderRadius: "50%",
                            width: "20px",
                            height: "20px",
                            cursor: "pointer",
                            fontSize: "11px",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setGalleryFiles((prev) => [...prev, ...Array.from(e.target.files || [])])}
                    className="adm-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-brass"
                  style={{ width: "100%", paddingBlock: "14px", fontSize: "1rem" }}
                >
                  {loading
                    ? "กำลังบันทึกข้อมูล..."
                    : mode === "edit"
                      ? "บันทึกการแก้ไขประกาศ"
                      : "เพิ่มประกาศทรัพย์ใหม่"}
                </button>
              </form>
            </div>

            <div className="adm-card" style={{ position: "sticky", top: "20px", maxHeight: "calc(100vh - 40px)", display: "flex", flexDirection: "column" }}>
              <h3 style={{ fontSize: "1.2rem", paddingBottom: "12px", marginBottom: "14px", borderBottom: "1px solid var(--line)" }}>
                ประกาศในระบบ ({listings.length})
              </h3>
              <div style={{ overflowY: "auto", flex: 1 }}>
                {listings.map((l) => (
                  <div key={l.id} className="adm-list-item">
                    <img
                      src={l.img}
                      alt=""
                      style={{ width: "76px", height: "58px", objectFit: "cover", borderRadius: "8px", flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {l.title}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--stone)", marginBottom: "8px" }}>
                        {l.prov} · {l.area}
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => handleEdit(l)}
                          style={{ flex: 1, padding: "4px 8px", border: "1px solid var(--line-strong)", borderRadius: "6px", background: "#fff", cursor: "pointer", fontSize: "0.8rem" }}
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(l.id)}
                          style={{ padding: "4px 10px", border: "1px solid #FECACA", borderRadius: "6px", background: "#FEF2F2", color: "#DC2626", cursor: "pointer", fontSize: "0.8rem" }}
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Inbox */}
        {activeTab === "inbox" && (
          <div className="adm-card" style={{ maxWidth: "880px" }}>
            <h2 style={{ fontSize: "1.45rem", marginBottom: "20px", paddingBottom: "12px", borderBottom: "1px solid var(--line)" }}>
              กล่องข้อความติดต่อจากลูกค้า ({inbox.length})
            </h2>
            {inbox.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {inbox.map((msg) => (
                  <div key={msg.id} className="adm-box" style={{ marginBottom: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "1.05rem" }}>{msg.name}</strong>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{msg.date}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          style={{ border: "1px solid #FECACA", background: "#FEF2F2", color: "#DC2626", borderRadius: "6px", padding: "2px 8px", fontSize: "0.78rem", cursor: "pointer" }}
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", fontSize: "0.9rem", marginBottom: "8px" }}>
                      <span>โทร: <a href={`tel:${msg.phone}`} style={{ color: "var(--brass-dark)", fontWeight: 600 }}>{msg.phone}</a></span>
                      {msg.email && msg.email !== "-" && <span>อีเมล: {msg.email}</span>}
                    </div>
                    {msg.subject && (
                      <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--emerald-ink)", marginBottom: "8px" }}>
                        {msg.subject}
                      </div>
                    )}
                    <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: "8px", padding: "12px 14px", whiteSpace: "pre-wrap", fontSize: "0.94rem" }}>
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--stone)", textAlign: "center", padding: "36px 0" }}>
                ยังไม่มีข้อความติดต่อจากลูกค้า
              </p>
            )}
          </div>
        )}

        {/* Tab: Settings */}
        {activeTab === "settings" && (
          <div className="adm-card" style={{ maxWidth: "880px" }}>
            <h2 style={{ fontSize: "1.45rem", marginBottom: "20px", paddingBottom: "12px", borderBottom: "1px solid var(--line)" }}>
              ตั้งค่าเนื้อหาและรูปภาพหน้าแรก
            </h2>
            <form onSubmit={handleSettingsSave}>
              <div className="adm-box">
                <h3 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>ส่วนหัวเว็บไซต์ (Hero Section)</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ข้อความบรรทัดบน (Eyebrow)</label>
                    <input type="text" value={heroEyebrow} onChange={(e) => setHeroEyebrow(e.target.value)} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>พาดหัวหลัก (รองรับ HTML เช่น &lt;br /&gt; และ &lt;em&gt;)</label>
                    <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>คำอธิบายรอง (Subtitle)</label>
                    <textarea value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="adm-input" rows="3" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ภาพพื้นหลัง Hero Banner</label>
                    {heroBanner && (
                      <img src={heroBanner} alt="" style={{ width: "220px", height: "110px", objectFit: "cover", borderRadius: "8px", margin: "8px 0" }} />
                    )}
                    <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="adm-input" />
                  </div>
                </div>
              </div>

              <div className="adm-box">
                <h3 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>ส่วนมาตรฐานการทำงาน (Why Choose Us)</h3>
                <div className="adm-grid-2">
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ข้อความบรรทัดบน</label>
                    <input type="text" value={whyEyebrow} onChange={(e) => setWhyEyebrow(e.target.value)} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>หัวข้อหลัก</label>
                    <input type="text" value={whyTitle} onChange={(e) => setWhyTitle(e.target.value)} className="adm-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ข้อ 1: หัวข้อ</label>
                    <input type="text" value={why1Title} onChange={(e) => setWhy1Title(e.target.value)} className="adm-input" />
                    <textarea value={why1Desc} onChange={(e) => setWhy1Desc(e.target.value)} className="adm-input" rows="2" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ข้อ 2: หัวข้อ</label>
                    <input type="text" value={why2Title} onChange={(e) => setWhy2Title(e.target.value)} className="adm-input" />
                    <textarea value={why2Desc} onChange={(e) => setWhy2Desc(e.target.value)} className="adm-input" rows="2" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>ข้อ 3: หัวข้อ</label>
                    <input type="text" value={why3Title} onChange={(e) => setWhy3Title(e.target.value)} className="adm-input" />
                    <textarea value={why3Desc} onChange={(e) => setWhy3Desc(e.target.value)} className="adm-input" rows="2" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.86rem", fontWeight: 600 }}>รูปประกอบแนวตั้ง</label>
                    {whyImg && (
                      <img src={whyImg} alt="" style={{ width: "110px", height: "90px", objectFit: "cover", borderRadius: "8px", margin: "8px 0" }} />
                    )}
                    <input type="file" accept="image/*" onChange={(e) => setWhyFile(e.target.files?.[0] || null)} className="adm-input" />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="btn btn-brass"
                style={{ width: "100%", paddingBlock: "14px", fontSize: "1rem" }}
              >
                {savingSettings ? "กำลังบันทึก..." : "บันทึกการตั้งค่าหน้าแรก"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
