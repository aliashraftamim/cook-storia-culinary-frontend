"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import Link from "next/link";
import { useState } from "react";
import { IoPaperPlaneOutline } from "react-icons/io5";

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
  const { saveComment, currentUser } = opinion;

  if (!currentUser) {
    return (
      <div className="mt-5">
        <Link href="/login">Login</Link> to see for info
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = comment;
    setComment(""); // clear instantly; optimistic comment appears at once
    const ok = await saveComment(text);
    if (!ok) setComment(text);
  };

  return (
    <div className="relative">
      <VotingViewRecipe isPremium={isPremium} opinion={opinion} postId={postId} />
      <form className="flex w-full gap-2 pt-2" onSubmit={onSubmit}>
        <Input
          className="w-[100%]"
          placeholder="Drop your comment"
          type="text"
          value={comment}
          width={"100%"}
          onValueChange={setComment}
        />
        <Button
          className="p-1 flex transition-transform duration-150 active:scale-125 hover:scale-110 bg-[#739a25]"
          isDisabled={!comment.trim()}
          type="submit"
        >
          <IoPaperPlaneOutline size={20} />
        </Button>
      </form>
      <div className="dark:bg-black w-full z-20">
        <UserComments opinion={opinion} />
      </div>
    </div>
  );
};

export default PostCommentsSection;
