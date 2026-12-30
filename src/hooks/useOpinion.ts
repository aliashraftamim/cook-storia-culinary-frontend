"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import {
  emptySummary,
  fetchOpinionSummary,
  OpinionSummary,
  saveCommentRequest,
  toggleVoteRequest,
} from "@/src/services/opinion.client";

/**
 * Single source of truth for a recipe's votes/comments/rating.
 * One fetch per card; clicks update the UI optimistically in the same
 * frame, then reconcile with the server response (rollback on error).
 * Requests are serialized so rapid clicking can't race itself.
 */
export function useOpinion(
  postId: string,
  opts?: { initial?: Partial<OpinionSummary>; lazy?: boolean }
) {
  const { user: currentUser } = useUser();
  const [summary, setSummary] = useState<OpinionSummary>({ ...emptySummary, ...(opts?.initial ?? {}) });
  const [loaded, setLoaded] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const summaryRef = useRef(summary);
  summaryRef.current = summary;

  // Sync the batch-fetched myVote when it arrives after first render.
  const initialVote = opts?.initial?.myVote;
  useEffect(() => {
    if (initialVote !== undefined && !loadedRef.current) {
      setSummary((s) => (s.myVote === initialVote ? s : { ...s, myVote: initialVote as 1 | -1 | 0 }));
    }
  }, [initialVote]);

  const loadedRef = useRef(false);
  const ensureLoaded = useCallback(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    fetchOpinionSummary(postId, currentUser?.id)
      .then((s) => setSummary(s))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [postId, currentUser?.id]);

  useEffect(() => {
    if (opts?.lazy) return; // counts come with the feed; comments load on open
    let alive = true;
    fetchOpinionSummary(postId, currentUser?.id)
      .then((s) => alive && setSummary(s))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [postId, currentUser?.id]);

  const enqueue = (job: () => Promise<void>) => {
    queue.current = queue.current.then(job, job);
  };

  const toggleVote = useCallback(
    (vote: 1 | -1) => {
      if (!currentUser?.id) return;
      const prev = summaryRef.current;
      const nextVote = prev.myVote === vote ? 0 : vote;
      // Optimistic: instant visual response.
      setSummary({
        ...prev,
        myVote: nextVote as 1 | -1 | 0,
        upVotes: prev.upVotes + (nextVote === 1 ? 1 : 0) - (prev.myVote === 1 ? 1 : 0),
        downVotes:
          prev.downVotes + (nextVote === -1 ? 1 : 0) - (prev.myVote === -1 ? 1 : 0),
      });
      enqueue(async () => {
        try {
          const res = await toggleVoteRequest(postId, currentUser.id, vote);
          // Reconcile with server truth (counts may include other users).
          setSummary((s) =>
            s.myVote === nextVote
              ? { ...s, upVotes: res.upVotes, downVotes: res.downVotes, myVote: res.myVote }
              : s
          );
        } catch {
          setSummary(prev);
          toast.error("Vote failed, try again");
        }
      });
    },
    [postId, currentUser?.id]
  );

  const saveComment = useCallback(
    async (text: string) => {
      if (!currentUser?.id || !text.trim()) return false;
      const prev = summaryRef.current;
      const mine = {
        _id: `temp-${Date.now()}`,
        comments: text.trim(),
        createdAt: new Date().toISOString(),
        userId: {
          _id: currentUser.id,
          username: (currentUser as any).name ?? "You",
          profilePicture: (currentUser as any).photo,
          email: currentUser.email,
        },
      };
      setSummary({
        ...prev,
        comments: [mine, ...prev.comments.filter((c) => c.userId?._id !== currentUser.id)],
      });
      try {
        await saveCommentRequest(postId, currentUser.id, text.trim());
        const fresh = await fetchOpinionSummary(postId, currentUser.id);
        setSummary(fresh);
        return true;
      } catch {
        setSummary(prev);
        toast.error("Comment failed, try again");
        return false;
      }
    },
    [postId, currentUser]
  );

  return { summary, loaded, toggleVote, saveComment, currentUser, ensureLoaded, setSummary };
}
