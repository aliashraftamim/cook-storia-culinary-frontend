"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  IoArrowDown,
  IoArrowUp,
  IoBookmark,
  IoBookmarkOutline,
  IoChatbubbleOutline,
  IoRepeat,
  IoShareOutline,
} from "react-icons/io5";

interface IProps {
  postId: string;
  isPremium: boolean;
  opinion: any;
}

/** Reddit-style action bar: vote pill, comments, share, save. */
const VotingViewRecipe = ({ postId, isPremium, opinion }: IProps) => {
  const { summary, toggleVote, toggleRepost, ensureLoaded } = opinion;
  const [saved, setSaved] = useState(false);

  // Saved recipes persist on this device (localStorage) — labelled as such.
  useEffect(() => {
    try {
      const ids: string[] = JSON.parse(
        localStorage.getItem("savoria-saved-recipes") ?? "[]"
      );

      setSaved(ids.includes(postId));
    } catch {}
  }, [postId]);

  const toggleSaved = () => {
    const next = !saved;

    setSaved(next);
    try {
      const ids: string[] = JSON.parse(
        localStorage.getItem("savoria-saved-recipes") ?? "[]"
      );
      const updated = next
        ? Array.from(new Set(ids.concat(postId)))
        : ids.filter((id) => id !== postId);

      localStorage.setItem("savoria-saved-recipes", JSON.stringify(updated));
      toast.success(next ? "Saved on this device" : "Removed from saved");
    } catch {
      setSaved(!next);
      toast.error("Could not save on this device");
    }
  };
  const score = summary.upVotes - summary.downVotes;

  const share = async () => {
    const url = `${window.location.origin}/recipe-feed/${postId}`;
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") toast.error("Could not share this recipe");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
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
        onClick={() => toggleRepost()}
        aria-pressed={summary.reposted}
        className={`flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold transition active:scale-110 ${
          summary.reposted ? "text-green-500" : ""
        }`}
        aria-label="Repost"
      >
        <IoRepeat size={19} /> {summary.repostsCount ?? 0}
      </button>

      <button
        onClick={share}
        className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold"
        aria-label="Share"
      >
        <IoShareOutline size={18} /> <span className="hidden min-[420px]:inline">Share</span>
      </button>

      <button
        onClick={toggleSaved}
        className="rounded-full bg-default-100 p-2"
        aria-label={saved ? "Remove from saved on this device" : "Save on this device"}
        aria-pressed={saved}
        title="Save on this device"
      >
        {saved ? <IoBookmark size={18} className="text-sky-500" /> : <IoBookmarkOutline size={18} />}
      </button>

    </div>
  );
};

export default VotingViewRecipe;
