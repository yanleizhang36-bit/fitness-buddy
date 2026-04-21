import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/context';

export const metadata: Metadata = {
  title: '健身搭子 - 约练就现在',
  description: '找附近健身搭子，一起约练互相监督',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body className="bg-gray-50 min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
