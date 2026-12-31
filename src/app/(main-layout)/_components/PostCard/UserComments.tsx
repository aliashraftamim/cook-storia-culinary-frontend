"use client";

import { Avatar } from "@nextui-org/avatar";
import { useEffect, useState } from "react";
import { IoHeartOutline, IoChatbubbleOutline } from "react-icons/io5";

const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const CommentSkeleton = () => (
  <div className="flex gap-2.5 py-3 animate-pulse">
    <div className="w-8 h-8 rounded-full bg-default-200 shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-32 rounded bg-default-200" />
      <div className="h-3 w-3/4 rounded bg-default-200" />
    </div>
  </div>
);

/** Twitter-style comment thread. */
const UserComments = ({ opinion }: { opinion: any }) => {
  const { summary, editComment, deleteComment, currentUser, loaded, ensureLoaded } = opinion;
  useEffect(() => {
    if (!loaded && summary.commentsCount > 0) ensureLoaded?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const comments = summary.comments ?? [];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [showAll, setShowAll] = useState(false);

  if (!loaded && comments.length === 0) {
    return summary.commentsCount > 0 ? (
      <div className="border-t border-default-100 mt-1">
        <CommentSkeleton />
        <CommentSkeleton />
      </div>
    ) : null;
  }
  if (comments.length === 0) return null;

  const visible = showAll ? comments : comments.slice(0, 3);

  return (
    <div className="border-t border-default-100 mt-1">
      {visible.map((comment: any) => {
        const mine =
          currentUser &&
          (comment.userId?._id === currentUser.id ||
            comment.userId?.email === currentUser.email);
        const name = comment.userId?.username ?? "Chef";
        const handle = "@" + name.replace(/\s+/g, "").toLowerCase();
        return (
          <div key={comment._id} className="flex gap-2.5 py-3">
            <Avatar size="sm" src={comment.userId?.profilePicture} name={name} className="shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[15px] leading-tight">
                <span className="font-bold">{name}</span>{" "}
                <span className="text-default-500">
                  {handle} · {timeAgo(comment.createdAt)}
                  {comment.edited ? " · edited" : ""}
                </span>
              </p>
              {editingId === comment._id ? (
                <div className="flex gap-2 mt-1.5">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="flex-1 bg-transparent border border-default-300 rounded-full px-3 py-1.5 text-sm outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={() => { editComment(comment._id, draft); setEditingId(null); }}
                    className="rounded-full bg-sky-500 text-white text-sm font-bold px-3"
                  >
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-sm text-default-500">
                    Cancel
                  </button>
                </div>
              ) : (
                <p className="text-[15px] break-words mt-0.5">{comment.text}</p>
              )}
              <div className="flex items-center gap-5 mt-1.5 text-default-500 text-xs">
                <span className="flex items-center gap-1 hover:text-sky-500 cursor-pointer">
                  <IoChatbubbleOutline size={15} /> Reply
                </span>
                <span className="flex items-center gap-1 hover:text-rose-500 cursor-pointer">
                  <IoHeartOutline size={15} />
                </span>
                {mine && editingId !== comment._id && (
                  <>
                    <button className="hover:underline" onClick={() => { setEditingId(comment._id); setDraft(comment.text); }}>
                      Edit
                    </button>
                    <button className="text-danger hover:underline" onClick={() => { if (window.confirm("Delete this comment? This cannot be undone.")) deleteComment(comment._id); }}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {comments.length > 3 && (
        <button onClick={() => setShowAll(!showAll)} className="text-sky-500 text-sm font-medium py-2">
          {showAll ? "Show less" : `Show all ${comments.length} replies`}
        </button>
      )}
    </div>
  );
};

export default UserComments;
