import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { Toaster } from "sonner";
import { AppDataProvider } from "@/components/providers/app-data-provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IronPulse — Kişisel Fitness & Antrenman Yönetim Platformu",
    template: "%s | IronPulse",
  },
  description:
    "Antrenman takibi, kilo ve vücut ölçümü analizi, kişisel rekorlar (PR), program planlama ve gelişim grafikleri tek profesyonel platformda.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "IronPulse", statusBarStyle: "black-translucent" },
  keywords: [
    "fitness takip",
    "antrenman programı",
    "kilo takibi",
    "PR takip",
    "1RM hesaplama",
    "workout tracker",
  ],
};

export const viewport: Viewport = {
  themeColor: "#090b0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`dark ${jakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        <AppDataProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--surface-2)",
                color: "var(--text)",
                border: "1px solid var(--border)",
              },
            }}
          />
        </AppDataProvider>
      </body>
    </html>
  );
}
