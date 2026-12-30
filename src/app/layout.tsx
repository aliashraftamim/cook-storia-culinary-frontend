import "@/src/styles/globals.css";
import clsx from "clsx";
import { Metadata, Viewport } from "next";
import { ReactNode } from "react";

import { fontSans } from "@/src/config/fonts";
import { siteConfig } from "@/src/config/site";

import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://cook-storia-culinary-frontend.vercel.app"),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: ["recipes", "cooking", "food", "recipe sharing", "Cookstoria"],
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: "https://cook-storia-culinary-frontend.vercel.app",
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={clsx(
          "min-h-screen bg-background font-sans antialiased ",
          fontSans.variable
        )}
      >
        <Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
          <div>
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
