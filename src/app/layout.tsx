import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { getSettings } from "@/lib/content";
import { safeImage } from "@/lib/image-utils";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", weight: ["400", "500", "600", "700"] });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", display: "swap", weight: ["500", "600", "700"] });


export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const og = safeImage(s.brand.ogImage);
  const favicon = safeImage(s.brand.favicon);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.brand.businessName, template: `%s | ${s.brand.businessName}` },
    description: s.footer.description,
    applicationName: s.brand.businessName,
    openGraph: { type: "website", siteName: s.brand.businessName, locale: "en_US", images: og ? [{ url: og, width: 1200, height: 630 }] : [] },
    twitter: { card: "summary_large_image" },
    icons: favicon ? { icon: favicon, apple: favicon } : undefined,
    robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#234735", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${cormorant.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        {children}
        <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: "var(--font-dm-sans)" } }} />
      </body>
    </html>
  );
}
