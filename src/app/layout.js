import { Noto_Serif_Thai, Anuphan } from "next/font/google";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

const notoSerifThai = Noto_Serif_Thai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--f-display",
  display: "swap",
});

const anuphan = Anuphan({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--f-body",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.brandFull} | นายหน้าอสังหาริมทรัพย์ ขายที่ดินริมทะเล พูลวิลล่า`,
    template: `%s | ${SITE_CONFIG.brandFull}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "ชัยเสนา Property",
    "chaisena.com",
    "นายหน้าอสังหาริมทรัพย์",
    "ขายที่ดิน",
    "ที่ดินริมทะเล",
    "พูลวิลล่า",
    "บ้านพักตากอากาศ",
    "ฝากขายที่ดิน",
    "ที่ดินมีโฉนด",
  ],
  authors: [{ name: SITE_CONFIG.brandFull }],
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.brandFull,
    title: `${SITE_CONFIG.brandFull} | นายหน้าอสังหาริมทรัพย์ ขายที่ดิน พูลวิลล่า`,
    description: SITE_CONFIG.description,
    images: [
      {
        url: SITE_CONFIG.defaultSettings.hero_banner,
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.brandFull,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.brandFull,
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: SITE_CONFIG.brandFull,
    url: SITE_CONFIG.url,
    telephone: SITE_CONFIG.phoneDisplay,
    description: SITE_CONFIG.description,
    address: {
      "@type": "PostalAddress",
      addressCountry: "TH",
    },
  };

  return (
    <html lang="th" className={`${notoSerifThai.variable} ${anuphan.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
