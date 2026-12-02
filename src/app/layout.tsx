import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { OrganizationSchema, WebsiteSchema } from "@/components/StructuredData";
import MobileNav from "@/components/MobileNav";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  // latin-ext obsahuje česká písmena (č, ř, ž…); bez něj se kreslí náhradním fontem
  subsets: ["latin", "latin-ext"],
  display: "swap", // Optimalizace pro Core Web Vitals
});

const siteUrl = "https://www.flylady.cz";

// Viewport konfigurace pro mobile optimalizaci
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Flylady.cz | Letecké zážitky a dárky",
    template: "%s | Flylady.cz",
  },
  description:
    "Darujte nezapomenutelný letecký zážitek. Vyhlídkové lety, tandemové seskoky, simulátory. Nabídky, ceny a průvodce výběrem.",
  authors: [{ name: "Flylady.cz" }],
  creator: "Flylady.cz",
  publisher: "Flylady.cz",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "cs_CZ",
    url: siteUrl,
    siteName: "Flylady.cz",
    images: [{ url: "/opengraph-image", alt: "Flylady.cz — Letecké zážitky" }],
    title: "Flylady.cz | Letecké zážitky a dárky",
    description:
      "Darujte nezapomenutelný letecký zážitek. Nabídky, ceny a průvodce výběrem.",

  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
    title: "Flylady.cz | Letecké zážitky",
    description: "Darujte nezapomenutelný letecký zážitek.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Dva tokeny, protože web má v Search Console dvě property. Druhý token
    // vznikl v dubnu 2026, ale jeho větev se nikdy nezmergovala, takže na
    // produkci chyběl a ověření té property padalo. Google přijímá víc
    // ověřovacích značek na jedné stránce; každá ověří svou property.
    google: [
      "bEvBH9pJXtUqHEocWVnB_dF0h05vqtZka8cpYTx3q3I",
      "4Bc0Oukhxzi3u_WnTzmJF1f5PO5IUkapUukNP1jNWd0",
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className="scroll-smooth">
      <head>
        {/* Structured Data pro SEO */}
        <OrganizationSchema />
        <WebsiteSchema />
        {/* Preconnect pro rychlejší načítání externích zdrojů */}
        <link rel="preconnect" href="https://alis.zazitky.cz" />
        <link rel="dns-prefetch" href="https://alis.zazitky.cz" />
      </head>
      <body
        className={`${geistSans.variable} bg-slate-50 text-slate-900 antialiased`}
      >
        {/* Skip link pro keyboard accessibility */}
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Přeskočit na hlavní obsah
        </a>

        <div className="min-h-screen flex flex-col">
          {/* Sticky header */}
          <header
            className="sticky top-0 z-50 border-b border-slate-100 bg-white/95"
            role="banner"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
              <Link href="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <svg className="h-7 w-7 text-slate-900" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                </svg>
                Flylady.cz
              </Link>
              <nav
                className="hidden items-center gap-6 text-sm font-medium text-slate-600 sm:flex"
                role="navigation"
                aria-label="Hlavní navigace"
              >
                <Link href="/" className="transition hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">
                  Domů
                </Link>
                <Link href="/zazitky" className="transition hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">
                  Zážitky
                </Link>
                <Link href="/blog" className="transition hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">
                  Blog
                </Link>
                <Link href="/blog/jak-vybrat-letecky-zazitek" className="transition text-orange-700 hover:text-orange-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded font-semibold">
                  Jak vybrat dárek
                </Link>
                <Link
                  href="/zazitky"
                  className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 press-effect"
                >
                  Vybrat zážitek
                </Link>
              </nav>
              {/* Mobile menu */}
              <MobileNav />
            </div>
          </header>

          {/* Main content */}
          <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-6xl px-6 py-10" >
            {children}
          </main>

          {/* Enhanced footer */}
          <footer className="border-t border-slate-200 bg-white" role="contentinfo">
            <div className="mx-auto max-w-6xl px-6 py-12">
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {/* Brand */}
                <div className="space-y-4">
                  <Link href="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <svg className="h-7 w-7 text-slate-900" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                    </svg>
                    Flylady.cz
                  </Link>
                  <p className="text-sm text-slate-600">
                    Pečlivě vybrané letecké zážitky a dárky pro ty, kteří milují létání.
                  </p>
                </div>

                {/* Kategorie */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900">Kategorie</h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li><Link href="/tandemove-seskoky" className="hover:text-slate-900">Tandemové seskoky</Link></li>
                    <li><Link href="/let-balonem" className="hover:text-slate-900">Let balónem</Link></li>
                    <li><Link href="/vetrny-tunel" className="hover:text-slate-900">Větrný tunel</Link></li>
                    <li><Link href="/letecke-simulatory" className="hover:text-slate-900">Letecké simulátory</Link></li>
                    <li><Link href="/pilotem-na-zkousku" className="hover:text-slate-900">Pilotem na zkoušku</Link></li>
                    <li><Link href="/let-vrtulnikem" className="hover:text-slate-900">Let vrtulníkem</Link></li>
                    <li><Link href="/let-stihackou" className="hover:text-slate-900">Let stíhačkou</Link></li>
                    <li><Link href="/vyhlidkove-lety" className="hover:text-slate-900">Vyhlídkové lety</Link></li>
                    <li><Link href="/let-vzducholodi" className="hover:text-slate-900">Let vzducholodí</Link></li>
                  </ul>
                </div>

                {/* Informace */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900">Informace</h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li><Link href="/zazitky" className="hover:text-slate-900">Všechny zážitky</Link></li>
                    <li><Link href="/blog" className="hover:text-slate-900">Blog</Link></li>
                    <li><Link href="/o-webu" className="hover:text-slate-900">O webu a affiliate spolupráci</Link></li>
                    <li><a href="https://linklady.cz/kontakt" className="hover:text-slate-900">Kontakt na provozovatelku</a></li>
                    <li><Link href="/blog/jak-vybrat-letecky-zazitek" className="font-semibold text-orange-700 hover:text-orange-800">Jak vybrat dárek</Link></li>
                  </ul>
                </div>

                {/* Trust signály */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900">Proč my?</h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Přehled variant a cen
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Podmínky u každé nabídky
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Nákup u prodejce
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Partner Zážitky.cz
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-8 text-sm text-slate-600 sm:flex-row">
                <span>© {new Date().getFullYear()} Flylady.cz — Affiliate partner Zážitky.cz</span>
                <div className="flex items-center gap-4">
                  <CookieConsent />
                  <span className="flex items-center gap-1.5">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Bezpečný nákup
                  </span>
                </div>
              </div>

              {/* Vytvořeno */}
              <div className="mt-6 text-center text-xs text-slate-600">
                <p>
                  Vytvořila s{" "}
                  <span className="inline-block animate-pulse text-red-500" aria-hidden="true">&#10084;</span>
                  {" "}a nepočítaně šálky kávy{" "}
                  <span className="inline-block" aria-hidden="true">&#9749;</span>
                  {" "}
                  <a
                    href="https://linklady.cz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-slate-600 underline decoration-dotted underline-offset-2 transition hover:text-slate-900"
                  >
                    LinkLady.cz
                  </a>
                </p>
              </div>
            </div>
          </footer>
        </div>

      </body>
    </html>
  );
}
