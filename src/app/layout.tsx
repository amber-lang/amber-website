import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from 'geist/font/sans';
import "cal-sans";
import "./globals.css";

// Phone browsers tint the status bar with this; match the navigation bar
// so the hero's amber glow does not spill above it.
export const viewport: Viewport = {
  themeColor: "#100f0e",
};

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
