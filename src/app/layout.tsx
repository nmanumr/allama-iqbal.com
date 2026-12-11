import clsx from "clsx";
import { Suspense } from "react";

import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Literata, Noto_Nastaliq_Urdu } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import PatchLocationHash from "@/components/PatchLocationHash";

import "./globals.css";

export const metadata: Metadata = {
  title: "Allama Iqbal",
  description: "Search the poetry of Allama Muhammad Iqbal — books, poems, and verses in Urdu and Persian.",
};

// `viewport-fit=cover` lets the page draw under the iPhone home indicator and notch, so
// `env(safe-area-inset-*)` reports real values for the bottom bar (browser and standalone PWA alike).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

const font = Noto_Nastaliq_Urdu({
  variable: "--font-noto-nastaliq",
  subsets: ["arabic"],
});

/** All Latin text (English titles, translations, numbers) is Literata, upright: `font-serif-en`. No sans anywhere. */
const serifEn = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={clsx(font.variable, serifEn.variable, "h-full font-serif-en antialiased")}>
        <NuqsAdapter>
          <NextTopLoader />
          <Suspense fallback={null}>
            <PatchLocationHash />
          </Suspense>
          {children}
        </NuqsAdapter>

        <footer className="max-w-container mx-auto mt-32 w-full px-4 sm:px-6 lg:px-8" aria-labelledby="footer-heading">
          <h2 id="footer-heading" className="sr-only">
            Footer
          </h2>
          <div className="items-centers grid grid-cols-1 justify-between gap-4 border-t border-gray-100 py-6 md:grid-cols-2">
            <div />
            <div className="flex items-center justify-center space-x-4 px-4 text-sm/6 font-semibold text-slate-900 md:justify-end">
              <a target="_blank" href="https://github.com/nmanumr/allama-iqbal.com">
                Source Code
              </a>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
