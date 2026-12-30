"use client";

import { Accordion, AccordionItem } from "@nextui-org/accordion";
import { Avatar } from "@nextui-org/avatar";
import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import moment from "moment";
import { useState } from "react";
import { LuPencil } from "react-icons/lu";

/** Presentational comment list; data + saving live in useOpinion. */
export default function UserComments({ opinion }: any) {
  const { summary, saveComment, currentUser, ensureLoaded } = opinion;
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const comments = summary.comments ?? [];

  return (
    <Accordion style={{ padding: 0 }} onSelectionChange={() => ensureLoaded?.()}>
      <AccordionItem
        key="comments"
        aria-label="see-comments"
        title={
          <div className="text-[#9acd32] space-x-1 text-sm">
            <span>See Comments</span>
            <span>{comments.length}</span>
          </div>
        }
      >
        <div className="flex flex-col gap-3 pb-2">
          {comments.length === 0 && (
            <p className="text-sm text-default-500">No comments yet. Be the first!</p>
          )}
          {comments.map((comment: any) => {
            const mine = comment?.userId?._id === currentUser?.id;
            const isEditing = editing === comment._id;
            return (
              <div key={comment._id} className="flex gap-2">
                <Avatar
                  isBordered
                  color="primary"
                  radius="lg"
                  size="sm"
                  src={comment?.userId?.profilePicture}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {comment?.userId?.username}{" "}
                    <span className="text-[11px] text-default-400">
                      {moment(comment.createdAt).format("MMM YYYY  h:mm a")}
                    </span>
                  </p>
                  {isEditing ? (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (await saveComment(draft)) setEditing(null);
                      }}
                    >
                      <Input
                        autoFocus
                        size="sm"
                        value={draft}
                        variant="faded"
                        onValueChange={setDraft}
                      />
                      <Button size="sm" type="submit">
                        Save
                      </Button>
                    </form>
                  ) : (
                    <p className="text-sm">
                      {comment.comments}
                      {mine && (
                        <button
                          className="ml-2 text-primary-400 hover:border-primary-400 underline inline-flex items-center gap-1 text-xs"
                          type="button"
                          onClick={() => {
                            setDraft(comment.comments);
                            setEditing(comment._id);
                          }}
                        >
                          edit <LuPencil size={10} />
                        </button>
                      )}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </AccordionItem>
    </Accordion>
  );
}
