import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display" });
// Nasalization Heavy (Ray Larabie / Typodermic Fonts), used for the name in the hero
const nameFont = localFont({ src: "./fonts/nasalization-heavy.woff2", variable: "--font-name", display: "swap" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Usama Shaheen — Codrammer",
  description: "Usama Shaheen (Codrammer) — Full Stack PHP Developer building modern, responsive websites.",
};

export const viewport: Viewport = {
  themeColor: "#e6dfd8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${nameFont.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        {/* chat widget (Cynn Studios chatbot) */}
        <Script
          src="https://chat.cynnstudios.com/chatbot.js?id=4d8e9dc8-9883-4f0a-9ddd-c07575d8f890"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
