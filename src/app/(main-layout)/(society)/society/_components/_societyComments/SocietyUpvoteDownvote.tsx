"use client";

import { useEffect, useState } from "react";
import { AiOutlineDislike, AiTwotoneDislike } from "react-icons/ai";
import { IoHeart, IoHeartOutline } from "react-icons/io5";

import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { normalizeId } from "@/src/lib/ids";
import {
  createOrUpdateUpvoteDownvote,
  getSocietyPostVotes,
} from "@/src/services/SocietyPostService";
import { getCurrentSocietyUserByUserIdAndSocietyID } from "@/src/services/SocietyServices";
import { IUpvoteDownvote } from "@/src/types/society";
import { ILogInUser } from "@/src/types/user";

type VoteType = "upvote" | "downvote";

/** Vote entries may be bare member ids or objects carrying the id. */
const entryMatchesMember = (entry: any, memberId?: string) => {
  if (!memberId || entry == null) return false;
  const id =
    typeof entry === "object" ? entry.userId?._id ?? entry.userId ?? entry._id : entry;

  return String(id) === String(memberId);
};

const SocietyUpvoteDownvote = ({ post }: any) => {
  const [upvotes, setUpvotes] = useState<number>(post?.upvotes || 0);
  const [downvotes, setDownvotes] = useState<number>(post?.downvotes || 0);
  const [myVote, setMyVote] = useState<VoteType | null>(null);
  const { user }: ILogInUser | any = useUser();

  const [currentUser, setCurrentUser] = useState<any>({});

  useEffect(() => {
    getCurrentSocietyUser();
  }, [user, post]);

  const getCurrentSocietyUser = async () => {
    const societyId = normalizeId(post?.societyId);
    if (!user?.id || !societyId) return;
    try {
      const result = await getCurrentSocietyUserByUserIdAndSocietyID(
        societyId,
        user.id
      );

      if (result?.success) {
        setCurrentUser(result?.data);
      }
    } catch (error) {
    }
  };
  const fetchVotes = async () => {
    try {
      const result = await getSocietyPostVotes(post._id);

      setUpvotes(result?.data?.upvote?.length);
      setDownvotes(result?.data?.downvote?.length);
      if (currentUser?._id) {
        setMyVote(
          result?.data?.upvote?.some((entry: any) =>
            entryMatchesMember(entry, currentUser._id)
          )
            ? "upvote"
            : result?.data?.downvote?.some((entry: any) =>
                  entryMatchesMember(entry, currentUser._id)
                )
              ? "downvote"
              : null
        );
      }
    } catch (error) {
      console.error("Error fetching votes:", error);
    }
  };

  const handleVote = async (voteType: VoteType) => {
    if (!post?._id) return;
    if (!user?.id) return toast.error("Log in to vote");
    if (!currentUser?._id)
      return toast.error("Join this society to vote");

    const payload: IUpvoteDownvote = {
      postId: post._id,
      userId: currentUser?._id,
      voteType,
    };

    const prevVote = myVote;
    setMyVote(voteType);
    try {
      const result: any = await createOrUpdateUpvoteDownvote(payload);
      if (!result?.success) throw new Error(result?.message);
      fetchVotes();
    } catch (error) {
      console.error("Error while voting:", error);
      setMyVote(prevVote);
      toast.error("Vote failed — please try again");
      fetchVotes();
    }
  };

  // Re-run once the current member resolves so the active state can light up.
  useEffect(() => {
    fetchVotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post._id, currentUser?._id]);

  const appreciated = myVote === "upvote";
  const disliked = myVote === "downvote";

  return (
    <div className="flex items-center gap-2">
      <button
        aria-label="Appreciate this post"
        aria-pressed={appreciated}
        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${
          appreciated
            ? "bg-rose-500/15 text-rose-500"
            : "bg-default-100 text-default-700 hover:bg-default-200"
        }`}
        type="button"
        onClick={() => handleVote("upvote")}
      >
        {appreciated ? <IoHeart size={17} /> : <IoHeartOutline size={17} />}
        Appreciate
        <span className="tabular-nums">{upvotes ?? 0}</span>
      </button>

      <button
        aria-label="Dislike this post"
        aria-pressed={disliked}
        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${
          disliked
            ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
            : "bg-default-100 text-default-700 hover:bg-default-200"
        }`}
        type="button"
        onClick={() => handleVote("downvote")}
      >
        {disliked ? (
          <AiTwotoneDislike size={17} />
        ) : (
          <AiOutlineDislike size={17} />
        )}
        Dislike
        <span className="tabular-nums">{downvotes ?? 0}</span>
      </button>
    </div>
  );
};

export default SocietyUpvoteDownvote;
