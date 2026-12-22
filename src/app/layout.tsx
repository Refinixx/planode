import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { DemoProvider } from "@/lib/store";
import SmoothScroll from "@/components/providers/SmoothScroll";
import MotionGate from "@/components/providers/MotionGate";
import PwaProvider from "@/components/providers/PwaProvider";

export const metadata: Metadata = {
  title: "Planode — Learn without limits",
  description:
    "Planode is a premium learning marketplace connecting curious people with courses, live classes and verified certificates from the world's most practical institutions.",
  applicationName: "Planode",
  appleWebApp: {
    capable: true,
    title: "Planode",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white font-sans text-ink antialiased">
        <DemoProvider>
          <PwaProvider>
            <SmoothScroll />
            <MotionGate />
            {children}
          </PwaProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
