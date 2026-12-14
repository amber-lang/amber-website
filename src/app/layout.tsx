import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from 'geist/font/sans';
import "cal-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "amber",
  description: "amber programming language",
  openGraph: {
      title: "amber programming language",
      siteName: "Welcome to amber",
      type: "website",
      images: [
          {
              url: 'https://amber-lang.com/og.jpg'
          }
      ]
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={[GeistSans.className, GeistSans.variable, GeistMono.variable].join(' ')}>{children}</body>
    </html>
  );
}
