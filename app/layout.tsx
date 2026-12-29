import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://porfolio-coral-eta.vercel.app"
  ),
  title: "Le Bao — Midnight Atelier 3D Interactive Portfolio",
  description:
    "Interactive 3D Midnight Atelier studio & tactile page-turning portfolio monograph of Le Bao — Full-Stack Web, Mobile (Flutter), and Three.js Software Developer.",
  keywords: [
    "Le Bao",
    "Software Developer",
    "Interactive 3D Portfolio",
    "Three.js",
    "Next.js",
    "Full-Stack Developer",
    "Flutter",
    "Midnight Atelier",
  ],
  authors: [{ name: "Le Bao", url: "https://github.com/lebao2612" }],
  openGraph: {
    title: "Le Bao — Midnight Atelier 3D Interactive Portfolio",
    description:
      "Explore an interactive 3D studio desk, achievements vault, developer journal & tactile 3D flipbook monograph by Le Bao.",
    type: "website",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
    images: [
      {
        url: "/assets/og-midnight-atelier.jpg",
        width: 1200,
        height: 630,
        alt: "Le Bao — Midnight Atelier Interactive 3D Portfolio Desk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Le Bao — Midnight Atelier 3D Interactive Portfolio",
    description:
      "Interactive 3D Midnight Atelier studio & tactile page-turning portfolio monograph by Le Bao.",
    images: ["/assets/og-midnight-atelier.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="font-sans antialiased selection:bg-indigo-500/25 selection:text-indigo-950"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
