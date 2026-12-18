import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/lib/i18n/provider";
import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import { BrandingProvider } from "@/components/tenant/branding-provider";
import { ClerkScriptInjector } from "@/components/clerk-script-injector";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Zylerio – Influencer Management Plattform",
    template: "%s | Zylerio",
  },
  description: "Verwalte Creator, plane Content, koordiniere Chat-Operator und behalte den Überblick über Einnahmen. Die All-in-One SaaS für Influencer-Management-Agenturen.",
  keywords: ["Influencer Management", "Creator Management", "SaaS", "Content Kalender", "Revenue Tracking", "Chat Operator"],
  authors: [{ name: "Gianluigi Plantone", url: "https://gianluigi-plantone.de" }],
  creator: "Gianluigi Plantone",
  manifest: "/manifest.json",
  metadataBase: new URL("https://zylerio.com"),
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: "https://zylerio.com",
    siteName: "Zylerio",
    title: "Zylerio – Influencer Management Plattform",
    description: "Die All-in-One Management Plattform für Influencer-Agenturen.",
    images: [{
      url: "/og-image.png",
      width: 1200,
      height: 630,
      alt: "Zylerio Dashboard",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zylerio",
    description: "Die All-in-One Management Plattform für Influencer-Agenturen.",
    creator: "@gianluigi_",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "pending",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  const isLoggedIn = !!userId;

  return (
    <html lang="de" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 text-white dark:bg-gray-950 dark:text-white`}>
        <ClerkProvider>
          <ClerkScriptInjector />
          <ThemeProvider>
            <I18nProvider>
              <BrandingProvider>
                <div className="flex min-h-screen">
                  {isLoggedIn && <Sidebar />}
                  <main className={`flex-1 p-4 md:p-8 w-full ${isLoggedIn ? 'md:ml-64' : ''}`}>
                    {children}
                  </main>
                </div>
                <Toaster />
                <RegisterServiceWorker />
              </BrandingProvider>
            </I18nProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
