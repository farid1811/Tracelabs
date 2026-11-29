import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { SERVICE_CATEGORIES, SITE_CONFIG } from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#101828",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.positioning,
  keywords: [
    "TRACE Labs",
    "Digital Solutions Company",
    "Software & Web Development",
    "Data Analytics & Business Intelligence",
    "AI Solutions & AI Agent Development",
    "Business Process Automation",
    "Digital Consulting & Business Systems",
    "SaaS & Digital Product Development",
    "n8n Workflow Automation",
  ],
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.domain }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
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
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: SITE_CONFIG.domain,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.positioning,
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.identity}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.positioning,
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: SITE_CONFIG.domain,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.domain}/#organization`,
      name: SITE_CONFIG.name,
      legalName: SITE_CONFIG.legalName,
      url: SITE_CONFIG.domain,
      logo: `${SITE_CONFIG.domain}/brand/trace-labs-mark.png`,
      email: SITE_CONFIG.contactEmail,
      slogan: SITE_CONFIG.tagline,
      description: SITE_CONFIG.positioning,
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_CONFIG.domain}/#service`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.domain,
      description: SITE_CONFIG.positioning,
      provider: {
        "@id": `${SITE_CONFIG.domain}/#organization`,
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "TRACE Labs Digital Solutions",
        itemListElement: SERVICE_CATEGORIES.map((category) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: category.title,
            description: category.shortDescription,
          },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.domain}/#website`,
      url: SITE_CONFIG.domain,
      name: SITE_CONFIG.name,
      description: SITE_CONFIG.positioning,
      publisher: {
        "@id": `${SITE_CONFIG.domain}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F4F7FB] text-[#101828]">
        {/* Skip to Content for Accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#16B8D4] text-[#101828] font-semibold rounded-lg shadow-lg border border-[#101828]/20"
        >
          Skip to main content
        </a>

        <SmoothScrollProvider>
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
