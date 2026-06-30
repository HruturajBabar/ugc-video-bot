import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UGC Bot',
  description: 'Drop a product URL, get a meme-ready UGC video back.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ink text-bone font-body antialiased">{children}</body>
    </html>
  );
}
