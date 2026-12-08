import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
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
  title: "相机教程 | 尼康 Z30 新手摄影指南",
  description: "面向新手的尼康 Z30 摄影教程：场景拍照指南、曝光参数模拟器、图文教程。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="antialiased">
        <Navbar />
        <main className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-6xl px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
