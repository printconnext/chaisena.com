export const SITE_CONFIG = {
  brandName: "ชัยเสนา",
  brandSuffix: "Property",
  brandFull: "ชัยเสนา Property",
  brandEn: "CHAISENA PROPERTY",
  domain: "chaisena.com",
  url: "https://chaisena.com",
  phoneRaw: "0995965456",
  phoneDisplay: "099-596-5456",
  phoneHref: "tel:0995965456",
  lineId: "@0995965456",
  lineHref: "https://line.me/ti/p/~@0995965456",
  hours: "ทุกวัน 09:00 – 19:00 น.",
  description:
    "ที่ปรึกษาและนายหน้าอสังหาริมทรัพย์มืออาชีพ คัดสรรที่ดินทำเลศักยภาพ ที่ดินริมทะเล พูลวิลล่า บ้านพักตากอากาศ และที่ดินเพื่อการลงทุน ตรวจสอบโฉนดชัดเจน ดูแลครบทุกขั้นตอนจนถึงวันโอนกรรมสิทธิ์",
  defaultSettings: {
    hero_banner:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=85&w=1920",
    hero_eyebrow: "ที่ปรึกษาและนายหน้าอสังหาริมทรัพย์ · ซื้อ–ขาย–ฝากขายครบวงจร",
    hero_title: "คัดสรรที่ดินและอสังหาฯ<br /><em>ตรวจโฉนดจริง</em>ทุกแปลง",
    hero_subtitle:
      "รวมที่ดินริมทะเล วิวภูเขา พูลวิลล่า และแปลงศักยภาพเพื่อการลงทุน ตรวจสอบเอกสารสิทธิ์และทางเข้าออกชัดเจน พร้อมดูแลคุณจนถึงวันโอนที่สำนักงานที่ดิน",
    why_eyebrow: "มาตรฐานชัยเสนา Property",
    why_title: "ก่อนลงประกาศ เราตรวจให้ครบ 3 เรื่องสำคัญ",
    why_img:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000",
    why_1_title: "ตรวจสอบเอกสารสิทธิ์ชัดเจน",
    why_1_desc:
      "ตรวจสารบัญโฉนด น.ส.4 จ. ที่สำนักงานที่ดิน ตรวจสอบภาระจำนองและชื่อผู้ถือกรรมสิทธิ์ให้ตรงกับผู้ขายจริงก่อนนำเสนอ",
    why_2_title: "ทางเข้าออกและสาธารณูปโภคพร้อม",
    why_2_desc:
      "ยืนยันทางสาธารณะหรือภาระจำยอมที่ถูกต้องตามกฎหมาย พร้อมเช็กระยะไฟฟ้า ประปา และผังสีเขตการใช้ประโยชน์ที่ดิน",
    why_3_title: "ลงพื้นที่จริงและประเมินราคาโปร่งใส",
    why_3_desc:
      "สำรวจหน้างานจริง ถ่ายภาพและวัดแนวเขตชัดเจน ให้ข้อมูลตรงไปตรงมา พร้อมช่วยเจรจาต่อรองราคาอย่างเป็นธรรม",
  },
};

export function getLineInquiryUrl(message) {
  if (!message) return SITE_CONFIG.lineHref;
  return `https://line.me/R/oaMessage/${SITE_CONFIG.lineId}/?${encodeURIComponent(message)}`;
}
