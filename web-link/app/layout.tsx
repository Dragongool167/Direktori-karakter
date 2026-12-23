import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Lora, Space_Mono } from 'next/font/google';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });
const serif = Lora({ subsets: ['latin'], variable: '--font-serif' });
const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Direktori Tim & Karakter',
  description: 'Profil anggota dan tautan resmi',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-300 antialiased">
        {children}
      </body>
    </html>
  );
}
