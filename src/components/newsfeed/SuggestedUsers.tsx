"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoPersonAddOutline } from "react-icons/io5";
import { toast } from "sonner";

import {
  emitFollowChanged,
  followUser,
  unfollowUser,
  type FollowUser,
} from "@/src/services/socialFollow";

/**
 * "Suggested for you" block inserted into the newsfeed stream:
 * horizontally scrollable user cards with follow/unfollow.
 */
export default function SuggestedUsers({ users }: { users: FollowUser[] }) {
  const [following, setFollowing] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(users.map((u) => [u._id, !!u.isFollowing]))
  );
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      users
        .filter((u) => typeof u.followersCount === "number")
        .map((u) => [u._id, u.followersCount as number])
    )
  );

  // Stay in sync when the parent refetches/replaces the suggestions
  // (new users, changed follow state/counts) instead of freezing the
  // first render's props. In-flight optimistic toggles win.
  useEffect(() => {
    setFollowing((prev) => {
      const next = { ...prev };
      for (const u of users) {
        if (!pending[u._id]) next[u._id] = !!u.isFollowing;
      }
      return next;
    });
    setCounts((prev) => {
      const next = { ...prev };
      for (const u of users) {
        if (!pending[u._id] && typeof u.followersCount === "number") {
          next[u._id] = u.followersCount;
        }
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users]);

  if (users.length === 0) return null;

  const toggle = async (user: FollowUser) => {
    if (pending[user._id]) return;
    const next = !following[user._id];

    // Optimistic update (state + follower count), rolled back on error.
    const bump = next ? 1 : -1;
    setFollowing((prev) => ({ ...prev, [user._id]: next }));
    setCounts((prev) =>
      user._id in prev
        ? { ...prev, [user._id]: Math.max(0, prev[user._id] + bump) }
        : prev
    );
    setPending((prev) => ({ ...prev, [user._id]: true }));
    emitFollowChanged({ targetId: user._id, isFollowing: next });

    try {
      const result = next
        ? await followUser(user._id)
        : await unfollowUser(user._id);
      if (typeof result?.followersCount === "number") {
        setCounts((prev) => ({ ...prev, [user._id]: result.followersCount }));
      }
      toast.success(
        next ? `Following ${user.username}` : `Unfollowed ${user.username}`
      );
    } catch (err: any) {
      setFollowing((prev) => ({ ...prev, [user._id]: !next }));
      setCounts((prev) =>
        user._id in prev
          ? { ...prev, [user._id]: Math.max(0, prev[user._id] - bump) }
          : prev
      );
      emitFollowChanged({ targetId: user._id, isFollowing: !next });
      toast.error(err?.message || "Something went wrong. Please try again.");
    } finally {
      setPending((prev) => ({ ...prev, [user._id]: false }));
    }
  };

  return (
    <section className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm">
      <header className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white">
          <IoPersonAddOutline size={16} />
        </span>
        <div>
          <h3 className="text-[15px] font-extrabold leading-tight">
            Suggested for you
          </h3>
          <p className="text-xs text-default-500">
            Chefs you may want to follow
          </p>
        </div>
      </header>

      <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {users.map((user) => {
          const isFollowing = !!following[user._id];

          return (
            <div
              key={user._id}
              className="flex w-[150px] shrink-0 flex-col sm:w-auto items-center rounded-2xl border border-default-100 bg-default-50/60 px-3 py-4 text-center dark:bg-default-100/40"
            >
              <Link href={`/user/${user._id}`}>
                <Avatar
                  className="h-14 w-14"
                  name={user.username}
                  src={user.profilePicture}
                />
              </Link>
              <Link
                className="mt-2 w-full truncate text-sm font-bold capitalize hover:underline"
                href={`/user/${user._id}`}
              >
                {user.username}
              </Link>
              <p className="mt-0.5 line-clamp-2 min-h-[28px] text-[11px] leading-snug text-default-500">
                {user.bio || "Home chef on Savoria"}
              </p>
              {typeof (counts[user._id] ?? user.followersCount) ===
                "number" && (
                <p className="mt-1 text-[11px] font-semibold text-default-500">
                  {counts[user._id] ?? user.followersCount}{" "}
                  {(counts[user._id] ?? user.followersCount) === 1
                    ? "follower"
                    : "followers"}
                </p>
              )}
              <button
                className={`mt-2.5 w-full rounded-full px-3 py-1.5 text-[13px] font-bold transition active:scale-95 disabled:opacity-60 ${
                  isFollowing
                    ? "bg-default-200 text-default-700"
                    : "bg-sky-500 text-white hover:bg-sky-600"
                }`}
                disabled={pending[user._id]}
                onClick={() => toggle(user)}
              >
                {pending[user._id]
                  ? "..."
                  : isFollowing
                    ? "Following"
                    : "Follow"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
