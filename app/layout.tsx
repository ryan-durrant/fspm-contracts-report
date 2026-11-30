import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted so the static export does not download Google Fonts.
// Google sometimes returns extensionless /l/font?kit= URLs, and Next 16.3
// Turbopack then fails with "next/font/google queries have exactly one entry".
const sourceSans = localFont({
  src: [
    { path: "./fonts/source-sans-3-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/source-sans-3-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/source-sans-3-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-source",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FSPM Contracts Report",
  description: "Weekly First Serve Property Management contracts report.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/fspm-logo.svg` },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSans.variable} h-full`} style={{ colorScheme: "light" }}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
