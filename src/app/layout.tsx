import type { Metadata, Viewport } from "next";
import { asset } from "@/lib/asset";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diet & training recommendations",
  description:
    "Answer a few questions and get a clear plan for food, training, and recovery. Runs locally in your browser.",
  applicationName: "Week Plan",
  manifest: asset("/manifest.webmanifest"),
  appleWebApp: {
    capable: true,
    title: "Week Plan",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" data-type="normal" data-motion="ok">
      <body className="antialiased">{children}</body>
    </html>
  );
}
