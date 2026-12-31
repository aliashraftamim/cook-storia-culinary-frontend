"use client";

import { Avatar } from "@nextui-org/avatar";
import { useEffect, useState } from "react";
import { IoChatbubbleOutline, IoPaperPlane } from "react-icons/io5";

import { toast } from "sonner";

import { useUser } from "@/src/context/user.provider";
import { normalizeId } from "@/src/lib/ids";
import {
  createSocietyComment,
  getSocietyPostComment,
} from "@/src/services/SocietyPostService";
import { getCurrentSocietyUserByUserIdAndSocietyID } from "@/src/services/SocietyServices";
import { ILogInUser } from "@/src/types/user";

/** Avatar + bubble for one comment / reply. */
const CommentBubble = ({ item, fallback }: { item: any; fallback: string }) => {
  const author = item?.userId?.userId;

  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <Avatar
        className="h-8 w-8 shrink-0"
        name={author?.username}
        src={author?.profilePicture}
      />
      <div className="min-w-0 rounded-2xl rounded-tl-md bg-default-100 px-3 py-2">
        <p className="truncate text-sm font-bold capitalize leading-tight">
          {author?.username}
        </p>
        <p className="whitespace-pre-wrap break-words text-sm leading-snug">
          {item?.comment || fallback}
        </p>
      </div>
    </div>
  );
};

/** "Reply" / "3 Replies" toggle under a bubble. */
const ReplyToggle = ({
  count,
  onClick,
}: {
  count?: number;
  onClick: () => void;
}) => (
  <button
    className="ml-[42px] mt-1 text-xs font-semibold text-default-500 transition hover:text-sky-500"
    type="button"
    onClick={onClick}
  >
    {count ? `${count} ${count === 1 ? "Reply" : "Replies"}` : "Reply"}
  </button>
);

/** Pill input with the current user's avatar and a sky send button. */
const CommentInput = ({
  avatarName,
  avatarSrc,
  onChange,
  onSubmit,
  placeholder,
  value,
}: {
  avatarName?: string;
  avatarSrc?: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  value: string;
}) => (
  <form
    className="flex items-center gap-2"
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit();
    }}
  >
    <Avatar className="h-8 w-8 shrink-0" name={avatarName} src={avatarSrc} />
    <input
      className="min-w-0 flex-1 rounded-full bg-default-100 px-4 py-2 text-sm outline-none transition placeholder:text-default-500 focus:ring-2 focus:ring-sky-500"
      placeholder={placeholder}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <button
      aria-label="Send"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-600 active:scale-90 disabled:opacity-40"
      disabled={!value.trim()}
      type="submit"
    >
      <IoPaperPlane size={16} />
    </button>
  </form>
);

const SocietyComment = ({ post }: { post: any }) => {
  const [comment, setComment] = useState("");
  const [reply, setReply] = useState("");
  const [nestedReply, setNestedReply] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [nestedReplyTo, setNestedReplyTo] = useState<string | null>(null);
  const [allComments, setAllComments] = useState<any[]>([]);
  const [replies, setReplies] = useState<Record<string, any[]>>({});
  const [nestedReplies, setNestedReplies] = useState<Record<string, any[]>>({});
  const { user }: ILogInUser | any = useUser();

  const [currentUser, setCurrentUser] = useState<any>({});

  useEffect(() => {
    getCurrentSocietyUser();
    if (post?._id) {
      getComments();
    }
  }, [post?._id, user, post]);

  const societyId = normalizeId(post?.societyId);

  const getCurrentSocietyUser = async () => {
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

  const getComments = async () => {
    try {
      const result: any = await getSocietyPostComment(post?._id, "");

      setAllComments(result?.data?.data?.comments || []);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const getReplies = async (parentCommentId: string) => {
    try {
      const result: any = await getSocietyPostComment(parentCommentId, "");

      setReplies((prev) => ({
        ...prev,
        [parentCommentId]: result?.data?.data?.comments || [],
      }));
    } catch (error) {
      console.error(
        `Error fetching replies for comment ${parentCommentId}:`,
        error
      );
    }
  };

  const getNestedReplies = async (parentReplyId: string) => {
    try {
      const result: any = await getSocietyPostComment(parentReplyId, "");

      setNestedReplies((prev) => ({
        ...prev,
        [parentReplyId]: result?.data?.data?.comments || [],
      }));
    } catch (error) {
      console.error(
        `Error fetching nested replies for reply ${parentReplyId}:`,
        error
      );
    }
  };

  const requireMember = () => {
    if (!user?.id) {
      toast.error("Log in to comment");
      return false;
    }
    if (!currentUser?._id) {
      toast.error("Join this society to comment");
      return false;
    }
    return true;
  };

  const handleCommentSubmit = async () => {
    if (!comment.trim() || !requireMember()) return;

    const payload = {
      comment,
      postId: post?._id,
      userId: currentUser?._id,
    };

    try {
      await createSocietyComment(payload);
      setComment("");
      getComments();
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast.error("Comment failed — please try again");
    }
  };

  const handleReplySubmit = async (parentCommentId: string) => {
    if (!reply.trim() || !requireMember()) return;

    const payload = {
      comment: reply,
      postId: parentCommentId,
      userId: currentUser?._id,
    };

    try {
      await createSocietyComment(payload);
      setReply("");
      setReplyTo(null);
      getReplies(parentCommentId);
    } catch (error) {
      console.error("Error submitting reply:", error);
      toast.error("Reply failed — please try again");
    }
  };

  const handleNestedReplySubmit = async (parentReplyId: string) => {
    if (!nestedReply.trim() || !requireMember()) return;

    const payload = {
      comment: nestedReply,
      postId: parentReplyId,
      userId: currentUser?._id,
    };

    try {
      await createSocietyComment(payload);
      setNestedReply("");
      setNestedReplyTo(null);
      getNestedReplies(parentReplyId);
    } catch (error) {
      console.error("Error submitting nested reply:", error);
      toast.error("Reply failed — please try again");
    }
  };

  const myAvatar = {
    avatarName: currentUser?.userId?.username,
    avatarSrc: currentUser?.userId?.profilePicture,
  };

  return (
    <section className="mt-4 border-t border-default-100 pt-4">
      <h3 className="flex items-center gap-1.5 text-sm font-bold">
        <IoChatbubbleOutline className="text-default-500" size={16} />
        {allComments.length}{" "}
        {allComments.length === 1 ? "Comment" : "Comments"}
      </h3>

      {allComments.length > 0 ? (
        <div className="mt-3 space-y-4">
          {allComments.map((commentItem) => (
            <div key={commentItem?._id}>
              <CommentBubble fallback="" item={commentItem} />
              <ReplyToggle
                count={replies[commentItem?._id]?.length}
                onClick={() => {
                  if (replyTo === commentItem?._id) {
                    setReplyTo(null);
                  } else {
                    setReplyTo(commentItem?._id);
                    if (!replies[commentItem?._id]) {
                      getReplies(commentItem?._id);
                    }
                  }
                }}
              />

              {/* Replies */}
              {(replyTo === commentItem?._id ||
                replies[commentItem?._id]?.length) && (
                <div className="ml-10 mt-3 space-y-4 border-l border-default-200 pl-3">
                  {replies[commentItem?._id]?.map((replyItem) => (
                    <div key={replyItem?._id}>
                      <CommentBubble fallback="No reply" item={replyItem} />
                      <ReplyToggle
                        count={nestedReplies[replyItem?._id]?.length}
                        onClick={() => {
                          if (nestedReplyTo === replyItem?._id) {
                            setNestedReplyTo(null);
                          } else {
                            setNestedReplyTo(replyItem?._id);
                            if (!nestedReplies[replyItem?._id]) {
                              getNestedReplies(replyItem?._id);
                            }
                          }
                        }}
                      />

                      {/* Nested replies */}
                      {(nestedReplyTo === replyItem?._id ||
                        nestedReplies[replyItem?._id]?.length) && (
                        <div className="ml-10 mt-3 space-y-4 border-l border-default-200 pl-3">
                          {nestedReplies[replyItem?._id]?.map(
                            (nestedReplyItem) => (
                              <CommentBubble
                                key={nestedReplyItem?._id}
                                fallback="No nested reply"
                                item={nestedReplyItem}
                              />
                            )
                          )}
                          {nestedReplyTo === replyItem?._id && (
                            <CommentInput
                              {...myAvatar}
                              placeholder="Write your nested reply..."
                              value={nestedReply}
                              onChange={setNestedReply}
                              onSubmit={() =>
                                handleNestedReplySubmit(replyItem?._id)
                              }
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {replyTo === commentItem?._id && (
                    <CommentInput
                      {...myAvatar}
                      placeholder="Write your reply..."
                      value={reply}
                      onChange={setReply}
                      onSubmit={() => handleReplySubmit(commentItem?._id)}
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-default-500">
          No comments yet. Be the first to comment!
        </p>
      )}

      <div className="mt-4">
        <CommentInput
          {...myAvatar}
          placeholder={user ? "Drop your comments" : "Log in to comment"}
          value={comment}
          onChange={setComment}
          onSubmit={handleCommentSubmit}
        />
      </div>
    </section>
  );
};

export default SocietyComment;
