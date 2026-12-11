import { supabase, isSupabaseConfigured, LISTINGS_TABLE, SETTINGS_TABLE } from "@/utils/supabase";
import { LISTINGS } from "@/utils/helpers";
import { SITE_CONFIG } from "@/config/site";
import HomePageClient from "./HomePageClient";

export const revalidate = 60;

export default async function Page() {
  let listings = LISTINGS;
  let settings = SITE_CONFIG.defaultSettings;

  if (isSupabaseConfigured) {
    try {
      const [{ data: listData }, { data: setArr }] = await Promise.all([
        supabase.from(LISTINGS_TABLE).select("*").order("id", { ascending: false }),
        supabase.from(SETTINGS_TABLE).select("*"),
      ]);

      if (listData && listData.length > 0) {
        listings = listData;
      }

      if (setArr && setArr.length > 0) {
        const dbSettings = Object.fromEntries(setArr.map((x) => [x.key, x.value]));
        settings = { ...SITE_CONFIG.defaultSettings, ...dbSettings };
      }
    } catch {
      // Fallback gracefully to defaults if Supabase is unreachable
    }
  }

  return <HomePageClient initialListings={listings} initialSettings={settings} />;
}
