import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { SITE_CONFIG } from "@/lib/constants";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#080F1F",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "TRACE Labs is a digital solutions agency transforming business challenges into digital solutions through custom software engineering, data intelligence, AI, and automation.",
  keywords: [
    "Digital Solutions Agency",
    "Software Engineering",
    "Web Application Development",
    "Data Intelligence",
    "Business Intelligence",
    "AI Solutions",
    "Workflow Automation",
    "Next.js Development",
    "Full-Stack Development",
    "TRACE Labs",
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
        alt: `${SITE_CONFIG.name} — Digital Solutions Agency`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.positioning,
    images: ["/og-image.png"],
    creator: "@tracelabs",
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
      logo: `${SITE_CONFIG.domain}/logo.png`,
      email: SITE_CONFIG.contactEmail,
      slogan: SITE_CONFIG.tagline,
      description: SITE_CONFIG.positioning,
      sameAs: [
        SITE_CONFIG.githubUrl,
        SITE_CONFIG.linkedinUrl,
        SITE_CONFIG.upworkUrl,
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_CONFIG.domain}/#service`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.domain,
      priceRange: "$$$",
      description: SITE_CONFIG.positioning,
      provider: {
        "@id": `${SITE_CONFIG.domain}/#organization`,
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "TRACE Labs Digital Capabilities",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Web & Application Development",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Data Analytics & Business Intelligence",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "AI Solutions & Integration",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Business Process Automation",
            },
          },
        ],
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
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased dark`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#080F1F] text-[#F8FAFC]">
        {/* Skip to Content for Accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#2563EB] text-white font-semibold rounded-lg shadow-lg border border-[#60A5FA]"
        >
          Skip to main content
        </a>

        <SmoothScrollProvider>
          <Navbar />

          <div className="flex-1 flex flex-col">
            {children}
          </div>

          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
