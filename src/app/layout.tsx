import type { Metadata } from "next";
import "@fontsource/frank-ruhl-libre/500.css";
import "@fontsource/frank-ruhl-libre/700.css";
import "@fontsource/frank-ruhl-libre/900.css";
import "@fontsource/assistant/hebrew-400.css";
import "@fontsource/assistant/hebrew-600.css";
import "@fontsource/assistant/hebrew-700.css";
import "@fontsource/assistant/latin-400.css";
import "@fontsource/assistant/latin-700.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";
import HideOnAdmin from "@/components/HideOnAdmin";
import { Providers, WhatsAppFab } from "@/components/providers";
import { getSettings } from "@/lib/data";
import NavProgress from "@/components/NavProgress";
import ScrollTop from "@/components/ScrollTop";
import A11yMenu, { A11Y_BOOT } from "@/components/A11yMenu";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "מזוזות, תפילין, מגילות וספרי תורה בעבודת יד – בכל סוגי הכתב ובהידור. מור לוי, סופר סת״ם מוסמך ממכון עליה.",
  openGraph: { locale: "he_IL", type: "website", siteName: SITE.name },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  // suppressHydrationWarning: browser extensions (translators, Grammarly, password managers…)
  // add attributes to <html>/<body> before React loads – that is not a bug in the site
  return (
    <html lang="he" dir="rtl" className="h-full" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        {/* apply the visitor's saved accessibility settings before the page is painted */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-parchment">
          דילוג לתוכן
        </a>
        <Providers settings={settings}>
        <NavProgress />
        <HideOnAdmin>
          <Header />
        </HideOnAdmin>
        <main id="main" className="flex-1">{children}</main>
        <HideOnAdmin>
          <Footer />
        </HideOnAdmin>
        <WhatsAppFab />
        <ScrollTop />
        <A11yMenu />
        </Providers>
      </body>
    </html>
  );
}
