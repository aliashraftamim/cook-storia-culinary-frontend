export type SiteConfig = typeof siteConfig;

/**
 * Canonical public URL of the Savoria frontend.
 * Single source of truth: when the Vercel project/domain is renamed
 * (e.g. to savoria.vercel.app), flip this one constant and metadata,
 * sitemap, robots and share links all follow.
 */
export const SITE_URL = "https://getsavoria.vercel.app";

export const siteConfig = {
  name: "Savoria",
  url: SITE_URL,
  description: "Savoria — the food social network. Share recipes, post your plate, and connect with food lovers everywhere. Cook, share, savor together.",

  links: {
    github: "https://github.com/nextui-org/nextui",
    twitter: "https://twitter.com/getnextui",
    docs: "https://nextui.org",
    discord: "https://discord.gg/9b6yyZKmH4",
    sponsor: "https://patreon.com/jrgarciadev",
  },
};
