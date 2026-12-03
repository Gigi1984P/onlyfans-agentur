import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/lib/i18n/provider";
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
  title: "OnlyFans Agentur SaaS",
  description: "Multitenant OnlyFans Management Software",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  const isLoggedIn = !!userId;

  return (
    <ClerkProvider>
      <html lang="de" className="dark" suppressHydrationWarning>
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 text-white dark:bg-gray-950 dark:text-white`}>
          <ThemeProvider>
            <I18nProvider>
              <div className="flex min-h-screen">
                {isLoggedIn && <Sidebar />}
                <main className={`flex-1 p-4 md:p-8 w-full ${isLoggedIn ? 'md:ml-64' : ''}`}>
                  {children}
                </main>
              </div>
              <Toaster />
            </I18nProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
