import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Marcus Skendarian - Laguna Beach Real Estate",
  description:
    "Explore luxury real estate in Laguna Beach, California with Marcus Skendarian. Browse homes for sale, get market insights, and find your dream home.",
  keywords: [
    "laguna beach real estate",
    "california luxury homes",
    "marcus skendarian",
    "beachfront property",
    "oceanfront homes",
    "lagoon real estate",
    "orange county homes",
  ],
  authors: [{ name: "Marcus Skendarian", url: "https://www.compass.com" }],
  creator: "Marcus Skendarian",
  openGraph: {
    title: "Marcus Skendarian - Laguna Beach Real Estate",
    description:
      "Discover luxury real estate in Laguna Beach, California with Marcus Skendarian",
    siteName: "Marcus Skendarian Real Estate",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Marcus Skendarian - Laguna Beach Real Estate",
    description:
      "Explore luxury California real estate in Laguna Beach",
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
    google: "YOUR_GOOGLE_VERIFICATION_CODE",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}