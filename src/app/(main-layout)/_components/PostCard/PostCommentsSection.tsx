"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useState } from "react";

import UserComments from "./UserComments";
import VotingViewRecipe from "./VotingViewRecipe";

interface IProps {
  postId: string;
  userId: string;
  isPremium: boolean;
  isProUser: boolean;
  recipe: any;
  opinion: any;
}

const PostCommentsSection = ({ postId, isPremium, opinion }: IProps) => {
  const [comment, setComment] = useState("");
  const [focused, setFocused] = useState(false);
  const { saveComment, currentUser, ensureLoaded } = opinion;

  if (!currentUser) {
    return (
      <div className="mt-3 text-sm">
        <Link href="/login" className="text-sky-500 font-semibold">Log in</Link>{" "}
        to like, comment and repost
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const text = comment;
    setComment("");
    const ok = await saveComment(text);
    if (!ok) setComment(text);
  };

  return (
    <div className="relative mt-2">
      <VotingViewRecipe isPremium={isPremium} opinion={opinion} postId={postId} />
      <form className="flex items-start gap-2.5 pt-3" onSubmit={onSubmit}>
        <Avatar
          size="sm"
          src={currentUser.photo}
          name={currentUser.name}
          className="mt-0.5 shrink-0"
        />
        <div className="flex-1">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onFocus={() => {
              setFocused(true);
              ensureLoaded?.();
            }}
            placeholder="Post your reply"
            maxLength={1000}
            className="w-full bg-transparent outline-none text-[15px] placeholder:text-default-500 py-1.5 border-b border-transparent focus:border-default-300 transition"
          />
          {(focused || comment) && (
            <div className="flex items-center justify-between pt-1.5">
              <span className="text-xs text-default-400">
                {comment.length > 0 ? `${comment.length}/1000` : ""}
              </span>
              <button
                type="submit"
                disabled={!comment.trim()}
                className="rounded-full bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white font-bold px-4 py-1.5 text-sm transition active:scale-95"
              >
                Reply
              </button>
            </div>
          )}
        </div>
      </form>
      <UserComments opinion={opinion} />
    </div>
  );
};

export default PostCommentsSection;
