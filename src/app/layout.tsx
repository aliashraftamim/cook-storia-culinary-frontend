import "@/src/styles/globals.css";
import clsx from "clsx";
import { Metadata, Viewport } from "next";
import { ReactNode } from "react";

import SplashScreen from "@/src/components/Shared/SplashScreen";
import { fontSans } from "@/src/config/fonts";
import { SITE_URL, siteConfig } from "@/src/config/site";

import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: ["recipes", "cooking", "food", "recipe sharing", "Savoria"],
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: SITE_URL,
    siteName: siteConfig.name,
    type: "website",
    images: [{ url: "/icon.svg", width: 512, height: 512, alt: "Savoria" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0B5D3B" },
    { media: "(prefers-color-scheme: dark)", color: "#0B5D3B" },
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
        {/* Hide the splash before first paint on repeat visits this session */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('savoria-splash-seen')==='1'){document.documentElement.dataset.splashSeen='1'}}catch(e){}",
          }}
        />
        <SplashScreen />
        <Providers themeProps={{ attribute: "class", defaultTheme: "dark" }}>
          <div>
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
