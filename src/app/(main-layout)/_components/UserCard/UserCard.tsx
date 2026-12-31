"use client";

import { Avatar } from "@nextui-org/avatar";
import { Button } from "@nextui-org/button";
import { Card, CardHeader } from "@nextui-org/card";
import { Chip } from "@nextui-org/chip";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  emitFollowChanged,
  followUser,
  FollowUser,
  getFollowers,
  unfollowUser,
} from "@/src/services/socialFollow";

interface UserCardProps {
  user: FollowUser;
  logedInUser?: { id?: string } | null;
  /**
   * Known follow state (e.g. `isFollowing` from a list response). When
   * provided (or present on `user`) the card does not fetch anything;
   * it only falls back to GET /social/follow/:id when unknown.
   */
  initialIsFollowing?: boolean;
  /** Called after a successful toggle with the confirmed state. */
  onFollowChange?: (isFollowing: boolean) => void;
}

export default function UserCard({
  user,
  logedInUser,
  initialIsFollowing,
  onFollowChange,
}: UserCardProps) {
  const knownIsFollowing = initialIsFollowing ?? user?.isFollowing;
  const [isFollowing, setIsFollowing] = useState<boolean | null>(
    knownIsFollowing ?? null
  );
  const [followersCount, setFollowersCount] = useState<number | null>(
    typeof user?.followersCount === "number" ? user.followersCount : null
  );
  const [isPending, setIsPending] = useState(false);
  const pendingRef = useRef(false);

  const isSelf = Boolean(logedInUser?.id && user?._id === logedInUser.id);

  // Sync when the parent hands us fresh known state (e.g. list refetch),
  // without clobbering an in-flight optimistic toggle.
  useEffect(() => {
    if (knownIsFollowing !== undefined && !pendingRef.current) {
      setIsFollowing(knownIsFollowing);
    }
  }, [knownIsFollowing, user?._id]);

  // Fallback only when the follow state is unknown: one fetch tells us
  // both whether we follow this user and their follower count.
  useEffect(() => {
    if (!user?._id || knownIsFollowing !== undefined) return;

    let cancelled = false;

    getFollowers(user._id)
      .then((data) => {
        if (cancelled) return;
        setFollowersCount(
          typeof data.followersCount === "number"
            ? data.followersCount
            : (data.followers?.length ?? 0)
        );
        if (!pendingRef.current) {
          setIsFollowing(
            Boolean(
              logedInUser?.id &&
                data.followers?.some((f) => f._id === logedInUser.id)
            )
          );
        }
      })
      .catch(() => {
        if (!cancelled && !pendingRef.current) setIsFollowing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?._id, logedInUser?.id, knownIsFollowing]);

  const toggleFollow = async () => {
    if (!user?._id || isPending || isFollowing === null) return;

    if (!logedInUser?.id) {
      toast.error("Please log in to follow chefs");

      return;
    }

    const next = !isFollowing;
    const applyOptimistic = (value: boolean) => {
      setIsFollowing(value);
      setFollowersCount((count) =>
        count === null ? count : Math.max(0, count + (value ? 1 : -1))
      );
      emitFollowChanged({ targetId: user._id, isFollowing: value });
    };

    pendingRef.current = true;
    setIsPending(true);
    applyOptimistic(next);

    try {
      const result = next
        ? await followUser(user._id)
        : await unfollowUser(user._id);
      const confirmed = result.isFollowing ?? next;

      setIsFollowing(confirmed);
      if (typeof result.followersCount === "number") {
        setFollowersCount(result.followersCount);
      }
      onFollowChange?.(confirmed);
      toast.success(
        confirmed
          ? `Following ${user.username}`
          : `Unfollowed ${user.username}`
      );
    } catch (error: any) {
      applyOptimistic(!next);
      toast.error(
        error?.message ||
          (next ? "Failed to follow user" : "Failed to unfollow user")
      );
    } finally {
      pendingRef.current = false;
      setIsPending(false);
    }
  };

  return (
    <Card className="w-full min-w-0">
      <CardHeader className="justify-between gap-3 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <Link className="shrink-0" href={`/user/${user._id}`}>
            <Avatar
              isBordered
              className="cursor-pointer"
              name={user?.username}
              radius="full"
              size="md"
              src={user?.profilePicture}
            />
          </Link>
          <div className="min-w-0">
            <Link
              className="block truncate text-small font-semibold leading-tight text-default-700 hover:underline"
              href={`/user/${user._id}`}
            >
              {user?.username}
            </Link>
            {user?.bio ? (
              <p className="truncate text-xs text-default-400">{user.bio}</p>
            ) : null}
            {followersCount !== null && (
              <p className="text-xs text-default-400">
                <span className="font-semibold">{followersCount}</span>{" "}
                {followersCount === 1 ? "Follower" : "Followers"}
              </p>
            )}
          </div>
        </div>
        {isSelf ? (
          <Chip className="shrink-0" size="sm" variant="flat">
            You
          </Chip>
        ) : (
          <Button
            className={
              isFollowing
                ? "shrink-0 border-[#95c731] text-[#95c731]"
                : "shrink-0 bg-[#88b72b] text-white"
            }
            isDisabled={isFollowing === null}
            isLoading={isPending}
            radius="full"
            size="sm"
            variant={isFollowing ? "bordered" : "solid"}
            onClick={toggleFollow}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        )}
      </CardHeader>
    </Card>
  );
}
