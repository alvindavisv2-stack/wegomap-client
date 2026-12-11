import type { Metadata } from "next";
import { Outfit, Dancing_Script } from "next/font/google";
import "./globals.css";
import AppGoogleAuthProvider from "@/components/GoogleAuthProvider";
import BootstrapClient from "@/components/BootstrapClient";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-writing",
});

import { getImageUrl } from "@/config";
import { parseSeoMeta } from "@/utils/parseSeoMeta";
import { fetchApi } from "@/utils/apiFetch";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const [options, pages] = await Promise.all([
      fetchApi('/options'),
      fetchApi('/pages?slug=home')
    ]);

    let defaultTitle = "Best Kerala Tour Packages | WEGOMAP";
    let defaultDesc = "Experience the magic of God’s Own Country with WEGOMAP, your reliable Kerala travel partner.";
    let favIconUrl = "/favicon.ico";

    let pageKeywords: string | undefined = undefined;
    let analyticsMeta: any = {};

    if (options) {
      const titleOpt = options.find((o: any) => o.key === 'site_title');
      const favOpt = options.find((o: any) => o.key === 'site_favicon');
      const descOpt = options.find((o: any) => o.key === 'site_description');
      const keysOpt = options.find((o: any) => o.key === 'site_keywords');
      const scriptOpt = options.find((o: any) => o.key === 'analytics_script');

      if (titleOpt?.value) defaultTitle = titleOpt.value;
      if (descOpt?.value) defaultDesc = descOpt.value;
      if (favOpt?.value) favIconUrl = getImageUrl(favOpt.value);
      if (keysOpt?.value) pageKeywords = keysOpt.value;

      if (scriptOpt?.value) {
        analyticsMeta = parseSeoMeta(scriptOpt.value);
      }
    }

    // Try to get specific 'home' page SEO overrides
    let canonicalUrl: string | undefined = undefined;
    let parsedHomeMeta: ReturnType<typeof parseSeoMeta> = {};
    if (pages) {
      const homePage = pages.find((p: any) => p.slug === 'home');
      if (homePage) {
        if (homePage.seo_title) defaultTitle = homePage.seo_title;
        if (homePage.seo_description) {
          defaultDesc = homePage.seo_description;
        }
        if (homePage.seo_keys) {
          pageKeywords = homePage.seo_keys;
        }
        if (homePage.seo_canonical) {
          canonicalUrl = homePage.seo_canonical;
        }
        if (homePage.seo_meta) {
          parsedHomeMeta = parseSeoMeta(homePage.seo_meta);
          // seo_canonical takes priority over any canonical in seo_meta
          if (!canonicalUrl && parsedHomeMeta.alternates?.canonical) {
            canonicalUrl = parsedHomeMeta.alternates.canonical;
          }
        }
      }
    }

    const getGoogleVerification = (metaObj: any) => {
      const gv = metaObj?.['google-site-verification'];
      if (!gv) return undefined;
      return Array.isArray(gv) ? gv : [gv];
    };

    let googleVerifications = [
      ...(getGoogleVerification(analyticsMeta.other) || []),
      ...(getGoogleVerification(parsedHomeMeta.other) || [])
    ];

    // remove duplicates
    googleVerifications = Array.from(new Set(googleVerifications));

    return {
      metadataBase: new URL('https://www.wegomap.com'),
      title: defaultTitle,
      description: defaultDesc,
      keywords: pageKeywords,
      robots: "index, follow",
      formatDetection: { telephone: false, address: false, email: false, date: false },
      icons: {
        icon: favIconUrl,
        shortcut: favIconUrl,
        apple: favIconUrl,
      },
      alternates: canonicalUrl ? {
        canonical: canonicalUrl,
      } : undefined,
      verification: googleVerifications.length > 0 ? {
        google: googleVerifications.length === 1 ? googleVerifications[0] : googleVerifications,
      } : undefined,
      other: {
        ...analyticsMeta.other,
        ...parsedHomeMeta.other,
      },
      openGraph: {
        ...analyticsMeta.openGraph,
        ...parsedHomeMeta.openGraph,
      } as any,
    };
  } catch (err) {
    console.error("Metadata fetch error:", err);
  }

  return {
    title: "Best Kerala Tour Packages | WEGOMAP",
    description: "Experience the magic of God’s Own Country with WEGOMAP, your reliable Kerala travel partner.",
    robots: "index, follow",
    formatDetection: { telephone: false, address: false, email: false, date: false },
  };
}

import type { Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import LayoutWrapper from "@/components/LayoutWrapper";
import { Toaster } from 'react-hot-toast';
import { EnquiryProvider } from '@/context/EnquiryContext';
import CaptchaProvider from '@/components/CaptchaProvider';


import "../../scss/style.scss";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const options = await fetchApi('/options');
  const analyticsScript: string = options?.find((o: any) => o.key === 'analytics_script')?.value || '';

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${outfit.variable} ${dancingScript.variable} font-sans antialiased text-slate-900 bg-white`}>
        {analyticsScript && (
          <div id="site-tracking-scripts" dangerouslySetInnerHTML={{ __html: analyticsScript }} style={{ display: 'none' }} />
        )}
        <AppGoogleAuthProvider>
          <CaptchaProvider>
            <EnquiryProvider>
              <LayoutWrapper>
                {children}
              </LayoutWrapper>
            </EnquiryProvider>
          </CaptchaProvider>

          <BootstrapClient />
          <Toaster position="top-right" containerStyle={{ zIndex: 999999999 }} />
        </AppGoogleAuthProvider>
      </body>
    </html>
  );
}
