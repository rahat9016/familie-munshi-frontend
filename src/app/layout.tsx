import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

import LoginModal from "../components/auth/LoginModal/LoginModal";
import FileDropZones from "../components/shared/FileDropZones";
import ToastProvider from "../components/shared/Toast/ToastProvider";
import { siteConfig } from "../config/siteConfig";
import GoogleAuthClientProvider from "../lib/google-auth/GoogleAuthClientProvider";
import QueryProvider from "../lib/react-query/QueryProvider";
import StoreProvider from "../lib/redux/provider/StoreProvider";
import { LocalStorageCleaner } from "./LocalStorageCleaner";
import { LogoutHandler } from "./LogoutHandler";
import { UserFetcher } from "./UserFetcher";

// Fonts live in the project: fetching them from Google at build time broke the
// build (Turbopack can't parse the font URLs Google sometimes returns).
const poppins = localFont({
  src: [
    { path: "./fonts/poppins-100.woff2", weight: "100" },
    { path: "./fonts/poppins-200.woff2", weight: "200" },
    { path: "./fonts/poppins-300.woff2", weight: "300" },
    { path: "./fonts/poppins-400.woff2", weight: "400" },
    { path: "./fonts/poppins-500.woff2", weight: "500" },
    { path: "./fonts/poppins-600.woff2", weight: "600" },
    { path: "./fonts/poppins-700.woff2", weight: "700" },
    { path: "./fonts/poppins-800.woff2", weight: "800" },
    { path: "./fonts/poppins-900.woff2", weight: "900" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const playfair = localFont({
  src: "./fonts/playfair-display.woff2",
  weight: "500 900",
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased" suppressHydrationWarning>
        {/* Drag & drop files onto any image upload control. */}
        <FileDropZones />
        <LocalStorageCleaner />
        <StoreProvider>
          <QueryProvider>
            <GoogleAuthClientProvider>
              <ToastProvider>
                <UserFetcher />
                <LogoutHandler />
                <main>{children}</main>
                <LoginModal />
              </ToastProvider>
            </GoogleAuthClientProvider>
          </QueryProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
