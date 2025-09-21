import type React from "react";
import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { Chatbot } from "@/components/chatbot";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Paisabuddy - Learn Finance, Build Wealth",
  description:
    "Master personal finance through interactive lessons, virtual trading, and fraud awareness challenges.",
  generator: "Paisabuddy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`font-sans ${poppins.variable} ${inter.variable} antialiased pb-24`}
      >
        <Suspense fallback={null}>{children}</Suspense>
        <BottomNav />
        <Chatbot />
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
