import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPLIT — AI Bill Splitter",
  description: "Snap. Split. Settled. Photo any receipt, assign items to people, and know exactly who owes what.",
  openGraph: { title: "SPLIT — Snap. Split. Settled.", description: "AI-powered bill splitting. No more awkward money math.", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0F0F0F] text-[#F8FAFC] font-sans">{children}</body>
    </html>
  );
}
