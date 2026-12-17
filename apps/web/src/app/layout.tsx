import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/auth-provider';
import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = {
  title: 'DevMatch — Kết nối thực tập & Việc làm IT theo kỹ năng',
  description:
    'Nền tảng kết nối thực tập và gợi ý việc làm ngành Công nghệ thông tin dựa trên kỹ thuật khớp kỹ năng.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body
        className={`${inter.className} flex min-h-screen flex-col bg-[#F7F7F7] text-[#121212] antialiased`}
      >
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
