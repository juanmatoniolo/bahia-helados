import localFont from "next/font/local";
import { BRAND, SITE_CITY, SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Red Hat Display y Red Hat Text (licencia OFL), servidas desde el propio sitio.
const display = localFont({ src: "../assets/fonts/red-hat-display-latin-wght-normal.woff2", weight: "300 900", variable: "--font-redhat-display", display: "swap" });
const text = localFont({ src: "../assets/fonts/red-hat-text-latin-wght-normal.woff2", weight: "300 700", variable: "--font-redhat-text", display: "swap" });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} en ${SITE_CITY} | Sabores y pedidos`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION },
  appleWebApp: { capable: true, title: SITE_SHORT_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: BRAND.deep,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-AR" className={`${display.variable} ${text.variable}`}>
      {/* Extensiones del navegador (ColorZilla, Grammarly, etc.) agregan atributos al body antes
          de que cargue React. Esto solo ignora diferencias de atributos de este elemento. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
