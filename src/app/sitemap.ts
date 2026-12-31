import { MetadataRoute } from "next";

import { SITE_URL } from "@/src/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  return ["", "/recipe-feed", "/society", "/about-us", "/contact-us", "/login", "/register"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })
  );
}
