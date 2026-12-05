import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas of European Regions",
  description: "Explore the regions of Europe on an interactive map with flags, population and GDP.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
