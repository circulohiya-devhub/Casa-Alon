import type { Metadata } from "next";
import { Archivo, Newsreader } from "next/font/google";
import Script from "next/script";
import "./globals.css";

// Archivo in two widths (normal and the expanded ".wide"), plus Newsreader
// for the statement line and guest quotes.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Casa Alon — Puerto Princesa",
  description:
    "A small coastal hotel in Puerto Princesa, Palawan, built for slow mornings and no itinerary.",
};

const MOTION_SCRIPT = `
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("motion");
  setTimeout(function () {
    if (!window.__motionReady) document.documentElement.classList.remove("motion");
  }, 6000);
}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Turns on the scroll effects before the page paints, unless the
            visitor's device asks for reduced motion. If the effects script
            hasn't started within 6 seconds, everything is shown as-is. */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body className={`${archivo.variable} ${newsreader.variable} font-sans`}>
        {children}
        <Script
          src="/widget.js"
          data-api-url="/api/chat"
          data-hotel="Casa Alon Hotel"
          data-phone="+63 917 000 0000"
          data-greeting="Hi! I'm Ask Alon, Casa Alon's AI assistant. I can answer questions about the hotel, check live room rates and availability, and help you request a reservation. What would you like to know?"
          data-privacy-url="/privacy"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
