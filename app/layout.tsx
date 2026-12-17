import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Le Bao — Interactive 3D Book Portfolio",
  description:
    "Interactive 3D hardcover book portfolio of Le Bao, IT Graduate (Very Good) & Full-Stack / Mobile Software Developer.",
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
