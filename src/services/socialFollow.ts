import nexiosInstance from "@/src/config/nexios.instance";

import { authHeaders } from "./authHeaders";

export interface FollowUser {
  _id: string;
  username: string;
  profilePicture?: string;
  bio?: string;
  /** Whether the logged-in viewer follows this user (from the API). */
  isFollowing?: boolean;
  followersCount?: number;
}

export interface FollowCounts {
  userId: string;
  followersCount: number;
  followingCount: number;
}

export interface FollowToggleResult extends FollowCounts {
  isFollowing: boolean;
}

/**
 * Fired (optimistically, and again inverted on rollback) whenever the
 * logged-in user follows/unfollows someone, so headers showing live
 * counts can update immediately without prop drilling.
 */
export const FOLLOW_CHANGED_EVENT = "forkful:follow-changed";

export interface FollowChangedDetail {
  targetId: string;
  isFollowing: boolean;
}

export function emitFollowChanged(detail: FollowChangedDetail) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<FollowChangedDetail>(FOLLOW_CHANGED_EVENT, { detail })
    );
  }
}

async function unwrap<T>(request: Promise<any>): Promise<T> {
  const { data } = await request;

  if (!data?.success) {
    throw new Error(data?.message || "Something went wrong. Please try again.");
  }

  return data.data as T;
}

export function getFollowers(userId: string) {
  return authHeaders().then((headers) =>
    unwrap<FollowCounts & { followers: FollowUser[] }>(
      nexiosInstance.get(`/social/follow/${userId}`, { headers })
    )
  );
}

export function getFollowing(userId: string) {
  return authHeaders().then((headers) =>
    unwrap<FollowCounts & { following: FollowUser[] }>(
      nexiosInstance.get(`/social/following/${userId}`, { headers })
    )
  );
}

export function getFollowSuggestions() {
  return authHeaders().then((headers) =>
    unwrap<{ suggestions: FollowUser[] }>(
      nexiosInstance.get(`/social/suggestions`, { headers })
    )
  );
}

export function followUser(targetId: string) {
  return authHeaders().then((headers) =>
    unwrap<FollowToggleResult>(
      nexiosInstance.post(`/social/follow`, { userId: targetId }, { headers })
    )
  );
}

export function unfollowUser(targetId: string) {
  return authHeaders().then((headers) =>
    unwrap<FollowToggleResult>(
      nexiosInstance.post(`/social/unfollow/${targetId}`, {}, { headers })
    )
  );
}
