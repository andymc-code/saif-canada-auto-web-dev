import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { DEALERSHIP_CONFIG, getAbsoluteUrl } from '@/config/dealership';
import { buildAutoDealerJsonLd } from '@/lib/seo/schema';
import { JsonLd } from '@/components/JsonLd';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#070708',
};

export const metadata: Metadata = {
  metadataBase: new URL(DEALERSHIP_CONFIG.domain),
  title: {
    default: `${DEALERSHIP_CONFIG.brandName} | Pre-Owned Vehicles in Surrey, BC`,
    template: `%s | ${DEALERSHIP_CONFIG.brandName}`,
  },
  description: DEALERSHIP_CONFIG.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    url: DEALERSHIP_CONFIG.domain,
    siteName: DEALERSHIP_CONFIG.brandName,
    title: `${DEALERSHIP_CONFIG.brandName} | Quality Pre-Owned Vehicles in Surrey, BC`,
    description: DEALERSHIP_CONFIG.description,
    images: [
      {
        url: getAbsoluteUrl(DEALERSHIP_CONFIG.heroImagePath),
        width: 2688,
        height: 1512,
        alt: '2022 Chevrolet Corvette Stingray in the Saif Canada Auto showroom in Surrey, BC',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${DEALERSHIP_CONFIG.brandName} | Surrey, BC`,
    description: DEALERSHIP_CONFIG.description,
    images: [getAbsoluteUrl(DEALERSHIP_CONFIG.heroImagePath)],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const autoDealerSchema = buildAutoDealerJsonLd();

  return (
    <html
      lang="en-CA"
      className={`${inter.variable} ${plusJakarta.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#070708] text-white">
        <JsonLd id="autodealer-jsonld" data={autoDealerSchema} />
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
