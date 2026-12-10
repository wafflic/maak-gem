import type { Metadata, Viewport } from "next";
import { DM_Sans, El_Messiri, JetBrains_Mono, Tajawal } from "next/font/google";
import "./globals.css";
import { LangProvider } from "../lib/i18n";
import { BardyProvider } from "../lib/scrollStore";
import { AppShell } from "../components/AppShell";

const elMessiri = El_Messiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SESH (𓏞) & BARDY — Your Personal Royal Scribe at the Grand Egyptian Museum",
  description:
    "SESH (𓏞) connects Ancient Egypt to your culture, career, and hobbies using zero-AI math and forges your 1-of-1 BARDY papyrus keepsake at exit.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#FAF8F4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${elMessiri.variable} ${dmSans.variable} ${tajawal.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <LangProvider>
          <BardyProvider>
            <AppShell>{children}</AppShell>
          </BardyProvider>
        </LangProvider>
      </body>
    </html>
  );
}
