import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/user/"],
    },
    sitemap: "https://cook-storia-culinary-frontend.vercel.app/sitemap.xml",
  };
}
