import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "SpriteGen — AI Pixel Art & Sprite Generator",
  description: "Generate pixel art sprites for your games using AI. Characters, items, tiles and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0a0a0a] text-white font-sans">
        <Toaster theme="dark" position="bottom-right" />
        {children}
      </body>
    </html>
  );
}
