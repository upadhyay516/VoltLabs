import type { Metadata } from "next";
import "./globals.css";
import "./ember.css";
import "@fontsource-variable/geist-mono";
import "./studio.css";
import "./assembly.css";
import Current from "@/components/Current";
import Motion from "@/components/Motion";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { ThemeProvider } from "@/lib/theme-context";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import InstallPrompt from "@/components/InstallPrompt";
import { origin, homeTitle, homeDescription, shareImage } from "@/lib/seo";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: homeTitle, template: "%s | VoltLab Builds" },
  description: homeDescription,
  // Only public landing pages explicitly opt into indexing.
  robots: { index: false, follow: false },
  manifest: "/manifest.json",
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", images: [shareImage] },
  icons: {
    icon: "/icon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VoltLab",
  },
};

export const viewport = {
  themeColor: "#090909",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN" data-theme="y2k">
      <body>
        <AuthProvider>
          <ThemeProvider>
            <CartProvider>
              <ServiceWorkerRegister />
              <InstallPrompt />
              <Navbar />
              <Motion />
              <Current />
              <main className="min-h-screen">{children}</main>
              <Footer />
              <Toaster
                position="top-center"
                toastOptions={{
                  style: {
                    background: "var(--panel)",
                    color: "var(--text)",
                    border: "1px solid var(--border)",
                    fontFamily: "Space Mono, monospace",
                  },
                }}
              />
            </CartProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
