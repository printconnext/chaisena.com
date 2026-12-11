import { supabase, isSupabaseConfigured, LISTINGS_TABLE } from "@/utils/supabase";
import { LISTINGS, getTypeDisplay } from "@/utils/helpers";
import { SITE_CONFIG } from "@/config/site";

export async function generateMetadata({ params }) {
  const { id } = await params;
  let property = null;

  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.from(LISTINGS_TABLE).select("*").eq("id", id).single();
      if (data) property = data;
    } catch {
      // Fallback to local listings
    }
  }

  if (!property) {
    property = LISTINGS.find((l) => l.id.toString() === String(id));
  }

  if (!property) return { title: "ไม่พบข้อมูลทรัพย์" };

  const typeLabel = getTypeDisplay(property.type);
  const desc = `ขาย ${property.title} ทำเล ${property.prov} ${property.area} (${typeLabel}) ติดต่อ ${SITE_CONFIG.brandFull} โทร ${SITE_CONFIG.phoneDisplay} LINE ${SITE_CONFIG.lineId}`;

  return {
    title: property.title,
    description: desc,
    openGraph: {
      title: `${property.title} | ${SITE_CONFIG.brandFull}`,
      description: desc,
      url: `${SITE_CONFIG.url}/property/${id}`,
      images: property.img
        ? [
            {
              url: property.img,
              width: 1000,
              height: 750,
              alt: property.title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: property.title,
      description: desc,
    },
  };
}

export default function PropertyLayout({ children }) {
  return children;
}
