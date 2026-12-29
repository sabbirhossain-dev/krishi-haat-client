import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KrishiHaat | Farm-to-Home Harvest Pre-Order Platform",
  description:
    "Pre-order seasonal harvests directly from verified Bangladeshi farmer groups with transparent pricing and direct farm-to-home delivery.",
  keywords: [
    "KrishiHaat",
    "Bangladesh agriculture",
    "harvest pre-order",
    "farm to home",
    "Rajshahi mango",
  ],
  openGraph: {
    title: "KrishiHaat | Farm-to-Home Harvest Pre-Order Platform",
    description:
      "Pre-order seasonal harvests directly from verified Bangladeshi farmer groups.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
