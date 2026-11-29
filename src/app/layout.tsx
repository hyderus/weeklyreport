import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MFI Weekly Report Generator | সাপ্তাহিক সমন্বিত প্রতিবেদন",
  description: "Standalone Weekly Microfinance Report Generator with Multi-Officer Consolidation and Calculation Engine",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body className="min-h-screen bg-slate-50 antialiased">{children}</body>
    </html>
  );
}
