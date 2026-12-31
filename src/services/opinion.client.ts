import nexiosInstance from "@/src/config/nexios.instance";

export interface OpinionComment {
  _id: string;
  text: string;
  edited?: boolean;
  createdAt: string;
  userId: {
    _id: string;
    username: string;
    profilePicture?: string;
    email?: string;
    isPremium?: boolean;
  };
}

export interface OpinionSummary {
  comments: OpinionComment[];
  commentsCount: number;
  upVotes: number;
  downVotes: number;
  averageRating: number;
  ratingsCount: number;
  myVote: 1 | -1 | 0;
  myRate: number;
  repostsCount: number;
  reposted: boolean;
}

export const emptySummary: OpinionSummary = {
  comments: [],
  commentsCount: 0,
  upVotes: 0,
  downVotes: 0,
  averageRating: 0,
  ratingsCount: 0,
  myVote: 0,
  myRate: 0,
  repostsCount: 0,
  reposted: false,
};

let tokenCache: string | null = null;
async function authHeaders(): Promise<Record<string, string>> {
  if (!tokenCache) {
    try {
      const res = await fetch("/api/access-token", { cache: "no-store" });
      tokenCache = (await res.json())?.token || null;
    } catch {
      tokenCache = null;
    }
  }
  return tokenCache ? { Authorization: tokenCache } : {};
}

export async function fetchOpinionSummary(postId: string, userId?: string): Promise<OpinionSummary> {
  const { data }: any = await nexiosInstance.get(
    `/user-opinion/${postId}${userId ? `?userId=${userId}` : ""}`
  );
  return { ...emptySummary, ...(data?.data ?? {}) };
}

export async function toggleVoteRequest(postId: string, vote: 1 | -1) {
  const { data }: any = await nexiosInstance.post(
    "/user-opinion/vote",
    { postId, vote },
    { headers: await authHeaders() }
  );
  return data?.data as { myVote: 1 | -1 | 0; upVotes: number; downVotes: number };
}

export async function fetchComments(postId: string) {
  const { data }: any = await nexiosInstance.get(`/user-opinion/comments/${postId}?limit=30`);
  return data?.data as { comments: OpinionComment[]; total: number };
}

export async function addCommentRequest(postId: string, text: string) {
  const { data }: any = await nexiosInstance.post(
    "/user-opinion/comments",
    { postId, text },
    { headers: await authHeaders() }
  );
  return data?.data as OpinionComment;
}

async function apiFetch(path: string, method: string, body?: unknown) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok || !data?.success) throw new Error(data?.message ?? "Request failed");
  return data?.data;
}

export async function editCommentRequest(id: string, text: string) {
  return (await apiFetch(`/user-opinion/comments/${id}`, "PATCH", { text })) as OpinionComment;
}

export async function deleteCommentRequest(id: string) {
  return apiFetch(`/user-opinion/comments/${id}`, "DELETE");
}

export async function fetchMyVotes(postIds: string[]) {
  const headers = await authHeaders();
  if (!("Authorization" in headers)) return { votes: {}, reposts: {} };
  const { data }: any = await nexiosInstance.post(
    "/user-opinion/my-votes",
    { postIds },
    { headers }
  );
  return data?.data ?? { votes: {}, reposts: {} };
}

export async function toggleRepostRequest(postId: string) {
  const { data }: any = await nexiosInstance.post(
    "/user-opinion/repost",
    { postId },
    { headers: await authHeaders() }
  );
  return data?.data as { reposted: boolean; repostsCount: number };
}

export async function rateRequest(postId: string, rate: number) {
  const { data }: any = await nexiosInstance.post(
    "/user-opinion/create",
    { postId, rate },
    { headers: await authHeaders() }
  );
  return data;
}
