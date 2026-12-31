import nexiosInstance from "@/src/config/nexios.instance";

import { authHeaders } from "./authHeaders";

export type FeedItem =
  | { type: "recipe"; createdAt: string; recipe: any }
  | { type: "society_post"; createdAt: string; post: any };

export interface FeedPage {
  items: FeedItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

/** Mixed newsfeed: recipe posts + society posts, newest first. */
export async function getFeed(cursor?: string | null, limit = 10): Promise<FeedPage> {
  const headers = await authHeaders();
  const params = new URLSearchParams({ limit: String(limit) });

  if (cursor) params.set("cursor", cursor);

  const { data }: any = await nexiosInstance.get(`/feed?${params}`, { headers });

  if (!data?.success) {
    throw new Error(data?.message || "Failed to load feed");
  }

  return data.data as FeedPage;
}
