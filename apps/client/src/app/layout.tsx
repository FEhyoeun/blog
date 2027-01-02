import { shareMetadata } from './metadata';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QueryProvider from '@/components/QueryProvider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = shareMetadata();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiasing`}
      >
        <QueryProvider>
          <a href="#main-content" className="skip-link">
            본문으로 건너뛰기
          </a>
          <Header />
          <main id="main-content" tabIndex={-1} className="flex-1 min-w-0">
            {children}
          </main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
