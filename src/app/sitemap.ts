import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://cook-storia-culinary-frontend.vercel.app";
  return ["", "/recipe-feed", "/society", "/about-us", "/contact-us", "/login", "/register"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })
  );
}
