import Script from 'next/script';
import { Golos_Text } from 'next/font/google';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const golosText = Golos_Text({
  variable: '--font-golos-text',
  subsets: ['latin'],
  fallback: ['system-ui', 'sans-serif'],
  display: 'swap',
  preload: true,
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Many-to-Many System',
    template: '%s | Many-to-Many System',
  },
  description:
    'A living library of practical tools, frameworks, and case studies designed to support practitioners in complex collaborations.',
  // './' resolves to each page's own path, so pages don't claim to be the home page
  alternates: {
    canonical: './',
  },
  openGraph: {
    type: 'website',
    siteName: 'Many-to-Many System',
    title: 'Many-to-Many: Governance & Tools for Systems Change',
    description:
      'A living library of practical tools, frameworks, and case studies designed to support practitioners in complex collaborations.',
    url: './',
    images: [
      {
        url: '/m2m_cover.png',
        width: 1200,
        height: 630,
        alt: 'Many-to-Many System overview',
      },
    ],
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Many-to-Many: Governance & Tools for Systems Change',
    description:
      'A living library of practical tools, frameworks, and case studies designed to support practitioners in complex collaborations.',
    images: ['/m2m_cover.png'],
  },
  icons: {
    icon: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${golosText.variable} antialiased`}>
      <body>{children}</body>
      <Script
        src="https://scripts.simpleanalyticscdn.com/latest.js"
        strategy="afterInteractive"
      />
    </html>
  );
}
