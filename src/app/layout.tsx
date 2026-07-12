import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navigation } from "@/components/navigation";
import { Toaster } from "@/components/ui/sonner";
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
  title: "Uscados – Logga sysslor och tjäna Uscados",
  description:
    "Logga hushållssysslor och tjäna Uscados. Håll koll på vem som städat, diskat och mer.",
  applicationName: "Uscados",
};

export const viewport: Viewport = {
  themeColor: "#d97706",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sv"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <Navigation />
        <main className="relative z-10 mx-auto flex-1 w-full max-w-4xl px-4 py-6 pb-24">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
