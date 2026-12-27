import type { Metadata, Viewport } from "next";
import { Anybody, Dela_Gothic_One } from "next/font/google";
import "./globals.css";

const dela = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-dela" });
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });

export const metadata: Metadata = {
  title: "Nona Kast, Five Hours Awake",
  description: "Five songs on one cassette. Turn it, open it, press play.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${dela.variable} ${anybody.variable}`}>{children}</body>
    </html>
  );
}
