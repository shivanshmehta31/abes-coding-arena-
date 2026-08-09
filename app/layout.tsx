import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const SITE_URL = "https://abescodingarena.example";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ABES Coding Arena | Daily LeetCode & CodeChef Challenges",
  description:
    "Stay updated with daily LeetCode problems, CodeChef contests, competitive programming solutions, and coding challenges.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "ABES Coding Arena | Daily LeetCode & CodeChef Challenges",
    description:
      "Stay updated with daily LeetCode problems, CodeChef contests, competitive programming solutions, and coding challenges.",
    url: SITE_URL,
    siteName: "ABES Coding Arena",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ABES Coding Arena | Daily LeetCode & CodeChef Challenges",
    description:
      "Stay updated with daily LeetCode problems, CodeChef contests, competitive programming solutions, and coding challenges.",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
