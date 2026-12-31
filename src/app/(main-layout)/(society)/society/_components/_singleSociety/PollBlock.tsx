"use client";

import { useState } from "react";
import { IoShareOutline } from "react-icons/io5";
import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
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
    <div className="mt-3 space-y-2">
      {post.pollOptions.map((option: string, i: number) => {
        const count = votes.filter((v) => v.optionIndex === i).length;
        const pct = total ? Math.round((count / total) * 100) : 0;
        const mine = myVote === i;
        return (
          <button
            key={i}
            onClick={() => vote(i)}
            className={`relative w-full text-left rounded-full border px-4 py-2.5 overflow-hidden transition active:scale-[0.99] ${
              mine ? "border-sky-500 font-bold" : "border-default-300 hover:border-sky-500"
            }`}
          >
            {myVote !== undefined && (
              <span
                className={`absolute inset-y-0 left-0 ${mine ? "bg-sky-500/25" : "bg-default-200/60"}`}
                style={{ width: `${pct}%` }}
              />
            )}
            <span className="relative flex justify-between">
              <span>{option} {mine ? "✓" : ""}</span>
              {myVote !== undefined && <span>{pct}%</span>}
            </span>
          </button>
        );
      })}
      <p className="text-sm text-default-500">{total} votes</p>
    </div>
  );
}

export function SharePostButton({ post }: { post: any }) {
  const share = async () => {
    const url = `${window.location.origin}/society/${post.societyId}`;
    try {
      if (navigator.share) await navigator.share({ title: "Forkful Society", url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {}
  };
  return (
    <button onClick={share} className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold transition active:scale-110" aria-label="Share">
      <IoShareOutline size={17} /> Share
    </button>
  );
}
