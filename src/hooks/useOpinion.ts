"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import {
  OpinionComment,
  OpinionSummary,
  addCommentRequest,
  deleteCommentRequest,
  editCommentRequest,
  emptySummary,
  fetchComments,
  fetchOpinionSummary,
  toggleRepostRequest,
  toggleVoteRequest,
} from "@/src/services/opinion.client";

/**
 * Single source of truth for a post's votes + comments.
 * - Counts arrive with the feed (no fetch on render).
 * - Clicks update the UI in the same frame (optimistic), then reconcile
 *   with the server; failures roll back.
 * - Comments load lazily when the comment section is opened.
 * - Requests are serialized so rapid clicks can't race each other.
 */
export function useOpinion(
  postId: string,
  opts?: { initial?: Partial<OpinionSummary>; lazy?: boolean }
) {
  const { user: currentUser } = useUser();
  const [summary, setSummary] = useState<OpinionSummary>({
    ...emptySummary,
    ...(opts?.initial ?? {}),
  });
  const [loaded, setLoaded] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const loadedRef = useRef(false);

  const enqueue = useCallback((task: () => Promise<void>) => {
    queue.current = queue.current.then(task, task);
    return queue.current;
  }, []);

  const initialVote = opts?.initial?.myVote;
  const initialReposted = opts?.initial?.reposted;
  useEffect(() => {
    if (initialReposted !== undefined && !loadedRef.current) {
      setSummary((s) => (s.reposted === initialReposted ? s : { ...s, reposted: initialReposted }));
    }
  }, [initialReposted]);
  useEffect(() => {
    if (initialVote !== undefined && !loadedRef.current) {
      setSummary((s) =>
        s.myVote === initialVote ? s : { ...s, myVote: initialVote as 1 | -1 | 0 }
      );
    }
  }, [initialVote]);

  const ensureLoaded = useCallback(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    Promise.all([
      fetchOpinionSummary(postId, currentUser?.id),
      fetchComments(postId),
    ])
      .then(([s, c]) =>
        setSummary((prev) => {
          const server = c?.comments ?? [];
          const pending = prev.comments.filter(
            (x) => String(x._id).startsWith("temp-") && !server.some((y: any) => y.text === x.text)
          );
          return {
            ...prev,
            ...s,
            comments: [...pending, ...server],
            commentsCount: Math.max(c?.total ?? 0, prev.commentsCount, server.length + pending.length),
            myVote: prev.myVote !== 0 ? prev.myVote : s.myVote,
            reposted: prev.reposted,
            repostsCount: Math.max(prev.repostsCount ?? 0, s.repostsCount ?? 0),
          };
        })
      )
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [postId, currentUser?.id]);

  useEffect(() => {
    if (!opts?.lazy) ensureLoaded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleVote = useCallback(
    (vote: 1 | -1) => {
      if (!currentUser) {
        toast.error("Login to vote");
        return;
      }
      const prev = summary;
      const nextVote = prev.myVote === vote ? 0 : vote;
      setSummary({
        ...prev,
        myVote: nextVote as 1 | -1 | 0,
        upVotes: Math.max(0, prev.upVotes + (nextVote === 1 ? 1 : 0) - (prev.myVote === 1 ? 1 : 0)),
        downVotes: Math.max(
          0,
          prev.downVotes + (nextVote === -1 ? 1 : 0) - (prev.myVote === -1 ? 1 : 0)
        ),
      });
      enqueue(async () => {
        try {
          const res = await toggleVoteRequest(postId, vote);
          setSummary((s) => ({ ...s, ...res }));
        } catch {
          setSummary(prev);
          toast.error("Vote failed, try again");
        }
      });
    },
    [currentUser, summary, postId, enqueue]
  );

  const saveComment = useCallback(
    async (text: string): Promise<boolean> => {
      if (!currentUser || !text.trim()) return false;
      const tempId = `temp-${Date.now()}`;
      const optimistic: OpinionComment = {
        _id: tempId,
        text: text.trim(),
        createdAt: new Date().toISOString(),
        userId: {
          _id: currentUser.id,
          username: (currentUser as any).name ?? (currentUser as any).username ?? "You",
          profilePicture: (currentUser as any).photo,
          email: currentUser.email,
        },
      };
      setSummary((s) => ({
        ...s,
        comments: [optimistic, ...s.comments],
        commentsCount: s.commentsCount + 1,
      }));
      try {
        const saved = await addCommentRequest(postId, text.trim());
        setSummary((s) => ({
          ...s,
          comments: s.comments.map((c) => (c._id === tempId && saved?._id ? saved : c)),
        }));
        return true;
      } catch {
        setSummary((s) => ({
          ...s,
          comments: s.comments.filter((c) => c._id !== tempId),
          commentsCount: Math.max(0, s.commentsCount - 1),
        }));
        toast.error("Comment failed, try again");
        return false;
      }
    },
    [currentUser, postId]
  );

  const editComment = useCallback(async (id: string, text: string) => {
    const prev = summary.comments;
    setSummary((s) => ({
      ...s,
      comments: s.comments.map((c) =>
        c._id === id ? { ...c, text, edited: true } : c
      ),
    }));
    try {
      await editCommentRequest(id, text);
    } catch {
      setSummary((s) => ({ ...s, comments: prev }));
      toast.error("Edit failed");
    }
  }, [summary.comments]);

  const deleteComment = useCallback(async (id: string) => {
    const prev = summary;
    setSummary((s) => ({
      ...s,
      comments: s.comments.filter((c) => c._id !== id),
      commentsCount: Math.max(0, s.commentsCount - 1),
    }));
    try {
      await deleteCommentRequest(id);
    } catch {
      setSummary(prev);
      toast.error("Delete failed");
    }
  }, [summary]);

  const toggleRepost = useCallback(() => {
    if (!currentUser) {
      toast.error("Login to repost");
      return;
    }
    const prev = summary;
    setSummary({
      ...prev,
      reposted: !prev.reposted,
      repostsCount: Math.max(0, prev.repostsCount + (prev.reposted ? -1 : 1)),
    });
    enqueue(async () => {
      try {
        const res = await toggleRepostRequest(postId);
        setSummary((s) => ({ ...s, ...res }));
      } catch (e: any) {
        setSummary(prev);
        toast.error(e?.response?.data?.message ?? "Repost failed");
      }
    });
  }, [currentUser, summary, postId, enqueue]);

  return {
    summary,
    toggleRepost,
    loaded,
    toggleVote,
    saveComment,
    editComment,
    deleteComment,
    currentUser,
    ensureLoaded,
  };
}
