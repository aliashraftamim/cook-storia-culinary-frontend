"use client";

import { Accordion, AccordionItem, Avatar, Button, Input } from "@nextui-org/react";
import { useState } from "react";

const UserComments = ({ opinion }: { opinion: any }) => {
  const { summary, editComment, deleteComment, currentUser, ensureLoaded, loaded } = opinion;
  const comments = summary.comments ?? [];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  return (
    <Accordion style={{ padding: 0 }} onSelectionChange={() => ensureLoaded?.()}>
      <AccordionItem
        key="1"
        aria-label="Comments"
        subtitle=""
        title={`Comments (${summary.commentsCount ?? comments.length})`}
      >
        {comments.length === 0 ? (
          <p className="text-sm text-default-500 pb-2">
            {loaded
              ? "No comments yet — be the first to share your thoughts."
              : "Loading comments..."}
          </p>
        ) : (
          <div className="flex flex-col gap-3 pb-2 max-h-80 overflow-y-auto">
            {comments.map((comment: any) => {
              const mine =
                currentUser &&
                (comment.userId?._id === currentUser.id ||
                  comment.userId?.email === currentUser.email);
              return (
                <div key={comment._id} className="flex gap-2 items-start">
                  <Avatar
                    size="sm"
                    src={comment.userId?.profilePicture}
                    name={comment.userId?.username}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold">{comment.userId?.username}</span>{" "}
                      <span className="text-default-400 text-xs">
                        {new Date(comment.createdAt).toLocaleDateString()}
                        {comment.edited ? " · edited" : ""}
                      </span>
                    </p>
                    {editingId === comment._id ? (
                      <div className="flex gap-2 mt-1">
                        <Input size="sm" value={draft} onValueChange={setDraft} />
                        <Button
                          size="sm"
                          color="success"
                          onClick={() => {
                            editComment(comment._id, draft);
                            setEditingId(null);
                          }}
                        >
                          Save
                        </Button>
                        <Button size="sm" variant="flat" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm break-words">{comment.text}</p>
                    )}
                    {mine && editingId !== comment._id && (
                      <div className="flex gap-3 text-xs mt-1">
                        <button
                          className="text-default-500 hover:underline"
                          onClick={() => {
                            setEditingId(comment._id);
                            setDraft(comment.text);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="text-danger hover:underline"
                          onClick={() => deleteComment(comment._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AccordionItem>
    </Accordion>
  );
};

export default UserComments;
