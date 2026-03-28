import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Background Remover - AI-Powered Free Background Removal',
  description:
    'Remove image backgrounds in seconds with AI. Free, fast, and precise. Supports JPG, PNG, WebP up to 10MB.',
  keywords: ['background remover', 'remove bg', 'AI', 'image editing', 'transparent background'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-gray-50 dark:bg-gray-950 antialiased">
        {children}
      </body>
    </html>
  );
}
