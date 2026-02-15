import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google"; // Changed from Geist
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tracker Merdenesia",
  description: "Sistem Transparansi & Pantau Proyek Desa Merden",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${inter.variable} font-sans antialiased text-sm text-slate-600 bg-slate-50`}
      >
        <Toaster position="top-right" richColors />
        {children}
      </body>
    </html>
  );
}
