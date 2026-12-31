"use client";

import Link from "next/link";
import { useState } from "react";
import {
  IoArrowDown,
  IoArrowUp,
  IoBookmark,
  IoBookmarkOutline,
  IoChatbubbleOutline,
  IoShareOutline,
} from "react-icons/io5";

interface IProps {
  postId: string;
  isPremium: boolean;
  opinion: any;
}

/** Reddit-style action bar: vote pill, comments, share, save. */
const VotingViewRecipe = ({ postId, isPremium, opinion }: IProps) => {
  const { summary, toggleVote, currentUser, ensureLoaded } = opinion;
  const [saved, setSaved] = useState(false);
  const score = summary.upVotes - summary.downVotes;

  const share = async () => {
    const url = `${window.location.origin}/recipe-feed/${postId}`;
    if (navigator.share) {
      try { await navigator.share({ url }); } catch {}
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
    }
  };

  return (
    <div className="flex items-center gap-2 pt-1">
      <div className="flex items-center rounded-full bg-default-100 overflow-hidden">
        <button
          aria-label="Upvote"
          aria-pressed={summary.myVote === 1}
          onClick={() => toggleVote(1)}
          className={`px-2.5 py-1.5 transition active:scale-125 ${
            summary.myVote === 1 ? "text-orange-500" : "hover:text-orange-500"
          }`}
        >
          <IoArrowUp size={19} />
        </button>
        <span className={`text-sm font-bold min-w-[1.5ch] text-center ${
          summary.myVote === 1 ? "text-orange-500" : summary.myVote === -1 ? "text-sky-500" : ""
        }`}>
          {score}
        </span>
        <button
          aria-label="Downvote"
          aria-pressed={summary.myVote === -1}
          onClick={() => toggleVote(-1)}
          className={`px-2.5 py-1.5 transition active:scale-125 ${
            summary.myVote === -1 ? "text-sky-500" : "hover:text-sky-500"
          }`}
        >
          <IoArrowDown size={19} />
        </button>
      </div>

      <button
        onClick={() => ensureLoaded?.()}
        className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold"
        aria-label="Comments"
      >
        <IoChatbubbleOutline size={18} /> {summary.commentsCount ?? 0}
      </button>

      <button
        onClick={share}
        className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold"
        aria-label="Share"
      >
        <IoShareOutline size={18} /> Share
      </button>

      <button
        onClick={() => setSaved(!saved)}
        className="rounded-full bg-default-100 p-2"
        aria-label="Save"
      >
        {saved ? <IoBookmark size={18} className="text-sky-500" /> : <IoBookmarkOutline size={18} />}
      </button>

      {currentUser?.isPremium || !isPremium ? (
        <Link
          href={`/recipe-feed/${postId}`}
          className="ml-auto rounded-full bg-foreground text-background px-3.5 py-1.5 text-sm font-bold"
        >
          View Recipe
        </Link>
      ) : (
        <Link
          href="/user/membership"
          className="ml-auto rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-3.5 py-1.5 text-sm font-bold"
        >
          Premium
        </Link>
      )}
    </div>
  );
};

export default VotingViewRecipe;
