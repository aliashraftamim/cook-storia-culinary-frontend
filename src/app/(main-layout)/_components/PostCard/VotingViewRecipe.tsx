"use client";

import { Button } from "@nextui-org/button";
import Link from "next/link";
import { AiFillDislike, AiFillLike, AiOutlineDislike, AiOutlineLike } from "react-icons/ai";

import PostShare from "./PostShare";

interface IProps {
  postId: string;
  isPremium: boolean;
  opinion: any;
}

/** Presentational: state + optimistic updates live in useOpinion. */
const VotingViewRecipe = ({ postId, isPremium, opinion }: IProps) => {
  const { summary, toggleVote, currentUser } = opinion;

  if (!currentUser) {
    return (
      <div className="mt-5">
        <Link href="/login">Login</Link> to see for info
      </div>
    );
  }

  const liked = summary.myVote === 1;
  const disliked = summary.myVote === -1;

  return (
    <div>
      <div className="flex items-center gap-3 w-full">
        <div className="flex justify-between bg-default-40 gap-2 py-2 rounded-xl w-[110px]">
          <Button
            aria-label="Like"
            aria-pressed={liked}
            className={`text-sm flex w-[50%] gap-1 transition-transform duration-150 active:scale-125 hover:scale-110 ${liked ? "bg-[#7ba724] text-white" : ""}`}
            isIconOnly={true}
            size="sm"
            onPress={() => toggleVote(1)}
          >
            {liked ? <AiFillLike size={18} /> : <AiOutlineLike size={18} />}
            <span className="text-[12px]">{summary.upVotes}</span>
          </Button>
          <Button
            aria-label="Dislike"
            aria-pressed={disliked}
            className="text-sm flex w-[50%] gap-1 transition-transform duration-150 active:scale-125 hover:scale-110"
            color={disliked ? "danger" : "default"}
            isIconOnly={true}
            size="sm"
            onPress={() => toggleVote(-1)}
          >
            {disliked ? <AiFillDislike size={18} /> : <AiOutlineDislike size={18} />}
            <span className="text-[12px]">{summary.downVotes}</span>
          </Button>
        </div>

        {currentUser?.isPremium || !isPremium ? (
          <Link className="text-default-900/70 w-full" href={`/recipe-feed/${postId}`}>
            <Button fullWidth className="flex" size="sm" variant="faded">
              View Full Recipe
            </Button>
          </Link>
        ) : (
          <Link className="text-white/90 font-medium tracking-wide uppercase w-full" href="/user/membership">
            <Button
              fullWidth
              className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 text-white font-bold border border-yellow-500 hover:from-yellow-500 hover:to-yellow-700 rounded-lg shadow-md hover:shadow-xl shadow-yellow-400/50 hover:scale-105 transform transition-all duration-300 ease-in-out"
              color="warning"
              size="sm"
              variant="faded"
            >
              Get Membership
            </Button>
          </Link>
        )}
        <PostShare id={postId} />
      </div>
    </div>
  );
};

export default VotingViewRecipe;
