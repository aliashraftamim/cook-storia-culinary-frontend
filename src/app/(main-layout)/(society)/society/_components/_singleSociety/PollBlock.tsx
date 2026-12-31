"use client";

import { useState } from "react";
import {
  IoBarChartOutline,
  IoCheckmarkCircle,
  IoShareOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { normalizeId } from "@/src/lib/ids";
import { authHeaders } from "@/src/services/authHeaders";

/** Poll with live percentages + share, for society posts. */
export default function PollBlock({ post }: { post: any }) {
  const { user } = useUser();
  const [votes, setVotes] = useState<any[]>(post.pollVotes ?? []);
  if (!post.pollOptions?.length) return null;

  const total = votes.length;
  const myVote = votes.find((v) => String(v.userId) === String(user?.id))?.optionIndex;

  const vote = async (optionIndex: number) => {
    if (!user) return toast.error("Login to vote");
    const prev = votes;
    setVotes([...votes.filter((v) => String(v.userId) !== String(user.id)), { userId: user.id, optionIndex }]);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/society-post/poll-vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ postId: post._id, optionIndex }),
      });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.message);
      setVotes(data.data.pollVotes ?? []);
    } catch {
      setVotes(prev);
      toast.error("Vote failed");
    }
  };

  return (
    <div className="mt-3">
      <p className="flex items-center gap-1.5 text-sm font-bold text-default-600">
        <IoBarChartOutline className="text-sky-500" size={16} />
        Poll
      </p>
      <div className="mt-2 space-y-2">
        {post.pollOptions.map((option: string, i: number) => {
          const count = votes.filter((v) => v.optionIndex === i).length;
          const pct = total ? Math.round((count / total) * 100) : 0;
          const mine = myVote === i;
          return (
            <button
              key={i}
              aria-pressed={mine}
              className={`relative w-full overflow-hidden rounded-xl border px-4 py-3 text-left text-[15px] transition active:scale-[0.99] ${
                mine
                  ? "border-sky-500 font-bold"
                  : "border-default-200 hover:border-sky-500"
              }`}
              type="button"
              onClick={() => vote(i)}
            >
              {myVote !== undefined && (
                <span
                  className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                    mine ? "bg-sky-500/25" : "bg-default-200/60"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              )}
              <span className="relative flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="break-words">{option}</span>
                  {mine && (
                    <IoCheckmarkCircle
                      className="shrink-0 text-sky-500"
                      size={17}
                    />
                  )}
                </span>
                {myVote !== undefined && (
                  <span className="shrink-0 font-bold tabular-nums">
                    {pct}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-default-500">
        {total} vote{total === 1 ? "" : "s"}
        {myVote !== undefined
          ? " · Tap another option to change your vote"
          : " · Tap an option to vote"}
      </p>
    </div>
  );
}

export function SharePostButton({ post }: { post: any }) {
  const share = async () => {
    const societyId = normalizeId(post.societyId);
    const url = societyId
      ? `${window.location.origin}/society/${societyId}`
      : window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: "Savoria Society", url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") toast.error("Could not share this post");
    }
  };
  return (
    <button
      aria-label="Share post"
      className="ml-auto flex items-center gap-1.5 rounded-full bg-default-100 px-3.5 py-1.5 text-sm font-semibold text-default-700 transition hover:bg-default-200 active:scale-95"
      type="button"
      onClick={share}
    >
      <IoShareOutline size={17} /> Share
    </button>
  );
}
