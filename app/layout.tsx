import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Informatix Girls', template: '%s · Informatix Girls' },
  description:
    'A free, youth-led initiative empowering girls and gender-diverse students in Grades 6–12, in Canada and around the world, to discover computer science and competitive programming.',
  openGraph: {
    title: 'Informatix Girls',
    description: 'Free workshops, competitions, mentorship and Informatix Garden, our learning platform, for girls and gender-diverse students in Grades 6–12.',
    images: ['/images/hero-group.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
