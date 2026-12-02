import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import SessionProviderWrapper from "./components/SessionProviderWrapper";
import { Toaster } from "sonner";
import { branches } from "./data/branches";

const siteUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://jovit.com.ng";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "JOVIT Group",
  url: siteUrl,
  logo: `${siteUrl}/images/jovit-logo-mascot.png`,
  slogan: "Irresistible Experience",
  areaServed: ["Abia", "Rivers"],
  sameAs: [
    "https://www.facebook.com/p/Jovit-Mall-Aba-61577295038235/",
    "https://www.instagram.com/jovitmall/",
    "https://www.tiktok.com/@jovit.mall.aba",
  ],
  department: branches.map((branch) => ({
    "@type": "LocalBusiness",
    name: branch.name,
    telephone: branch.phone,
    address: { "@type": "PostalAddress", streetAddress: branch.address, addressRegion: branch.state, addressCountry: "NG" },
    url: `${siteUrl}/branches/${branch.slug}`,
    openingHours: branch.hours,
  })),
};

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JOVIT: Supermarkets, Restaurants, Mall & Hotels in Abia and Rivers",
    template: "%s | JOVIT",
  },
  description: "JOVIT runs supermarkets, fast food outlets, restaurants, a shopping mall and hotels across Abia and Rivers States, Nigeria. Find a branch near you.",
  keywords: ["JOVIT", "supermarkets", "restaurants", "hotels", "Abia", "Rivers", "Nigeria"],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "JOVIT: Supermarkets, Restaurants, Mall & Hotels in Abia and Rivers",
    description: "JOVIT runs supermarkets, fast food outlets, restaurants, a shopping mall and hotels across Abia and Rivers States, Nigeria. Find a branch near you.",
    type: "website",
    images: [{ url: "/images/jovit-logo-mascot.png", width: 512, height: 512, alt: "JOVIT — Irresistible Experience" }],
  },
  twitter: {
    card: "summary",
    title: "JOVIT: Supermarkets, Restaurants, Mall & Hotels in Abia and Rivers",
    description: "JOVIT runs supermarkets, fast food outlets, restaurants, a shopping mall and hotels across Abia and Rivers States, Nigeria. Find a branch near you.",
    images: [{ url: "/images/jovit-logo-mascot.png", width: 512, height: 512, alt: "JOVIT — Irresistible Experience" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} font-sans`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <SessionProviderWrapper>
          <ThemeProvider>{children}</ThemeProvider>
        </SessionProviderWrapper>
        <Toaster
          richColors
          position="top-right"
          duration={3000}
          closeButton
          theme="light"
        />
      </body>
    </html>
  );
}
