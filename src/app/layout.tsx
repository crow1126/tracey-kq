import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';

export const metadata: Metadata = {
  title: 'T.I.M.E fits | Tailored Perfection, Timeless Style',
  description:
    'T.I.M.E fits by Tracey Kuukua Yeboah-Quansah. We don’t design for seasons; we design for lifetimes. Capturing meaningful moments and telling life’s stories through garments. Accra, Ghana.',
  keywords: ['T.I.M.E fits', 'TIME fits', 'Tracey Kuukua Yeboah-Quansah', 'Tailored Perfection', 'Timeless Style', 'Ghanaian fashion', 'African luxury couture', 'Accra'],
  openGraph: {
    title: 'T.I.M.E fits | Tailored Perfection, Timeless Style',
    description: 'We don’t design for seasons; we design for lifetimes.',
    type: 'website',
    images: ['/brand/logo.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F5F5F7] text-[#111113] selection:bg-[#1E3A2E] selection:text-white">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
