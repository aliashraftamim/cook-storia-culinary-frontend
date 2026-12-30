import nexiosInstance from "@/src/config/nexios.instance";

export interface OpinionComment {
  _id: string;
  comments: string;
  createdAt: string;
  userId: {
    _id: string;
    username: string;
    profilePicture?: string;
    email?: string;
  };
}

export interface OpinionSummary {
  comments: OpinionComment[];
  upVotes: number;
  downVotes: number;
  averageRating: number;
  ratingsCount: number;
  myVote: 1 | -1 | 0;
  myRate: number;
}

export const emptySummary: OpinionSummary = {
  comments: [],
  upVotes: 0,
  downVotes: 0,
  averageRating: 0,
  ratingsCount: 0,
  myVote: 0,
  myRate: 0,
};

/** Browser-direct calls (no server-action round trip) for instant feedback. */
export async function fetchOpinionSummary(
  postId: string,
  userId?: string
): Promise<OpinionSummary> {
  const { data }: any = await nexiosInstance.get(
    `/user-opinion/${postId}${userId ? `?userId=${userId}` : ""}`
  );
  return { ...emptySummary, ...(data?.data ?? {}) };
}

export async function toggleVoteRequest(
  postId: string,
  userId: string,
  vote: 1 | -1
) {
  const { data }: any = await nexiosInstance.post("/user-opinion/vote", {
    postId,
    userId,
    vote,
  });
  return data?.data as { myVote: 1 | -1 | 0; upVotes: number; downVotes: number };
}

export async function saveCommentRequest(
  postId: string,
  userId: string,
  comments: string
) {
  const { data }: any = await nexiosInstance.post("/user-opinion/comment", {
    postId,
    userId,
    comments,
  });
  return data?.data;
}

export async function fetchMyVotes(
  userId: string,
  postIds: string[]
): Promise<Record<string, number>> {
  const { data }: any = await nexiosInstance.post("/user-opinion/my-votes", {
    userId,
    postIds,
  });
  return data?.data ?? {};
}
