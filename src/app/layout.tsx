import type { Metadata } from "next";
import "./globals.css";
import StorefrontShell from "../components/storefront-shell";
import { Toaster } from "react-hot-toast";
import { absoluteUrl, siteUrl } from "../lib/seo";
import RecoveryRedirect from "../components/recovery-redirect";
import MetaPixel from "../components/meta-pixel";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "بابا عبدو | BABABDO للملابس الرجالي",
    template: "%s | BABABDO",
  },
  description:
    "تسوق ملابس رجالي من BABABDO. اكتشف الهوديز، التيشيرتات، الجاكيتات والبناطيل، واختر اللون والمقاس المناسبين.",
  applicationName: "BABABDO",
  keywords: ["ملابس رجالي", "ملابس شبابي", "هوديز رجالي", "تيشيرتات رجالي", "BABABDO", "بابا عبدو"],
  creator: "BABABDO",
  publisher: "BABABDO",
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "بابا عبدو | BABABDO للملابس الرجالي",
    description: "تسوق ملابس رجالي من BABABDO واكتشف أحدث الموديلات والألوان والمقاسات.",
    locale: "ar_EG",
    type: "website",
    url: siteUrl,
    siteName: "BABABDO",
    images: [{ url: absoluteUrl("/bababdo-hero.webp"), alt: "تشكيلة ملابس BABABDO الرجالي" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "بابا عبدو | BABABDO للملابس الرجالي",
    description: "تسوق ملابس رجالي من BABABDO واكتشف أحدث الموديلات.",
    images: [absoluteUrl("/bababdo-hero.webp")],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <body className="m-0 bg-[#f7f7f6] font-[IBM_Plex_Sans_Arabic,Arial,Tahoma,sans-serif] text-sm text-[#171717] antialiased">
        <StorefrontShell>
          {children}
        </StorefrontShell>
        <RecoveryRedirect />
        <MetaPixel />
        <Toaster position="top-center" toastOptions={{ duration: 2500 }} />
      </body>
    </html>
  );
}
