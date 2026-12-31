"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/modal";
import { ScrollShadow } from "@nextui-org/scroll-shadow";
import { Spinner } from "@nextui-org/spinner";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoSearchOutline } from "react-icons/io5";

import { useUser } from "@/src/context/user.provider";
import {
  FOLLOW_CHANGED_EVENT,
  FollowChangedDetail,
  FollowUser,
  getFollowers,
  getFollowing,
  getFollowSuggestions,
} from "@/src/services/socialFollow";

import UserCard from "../../../_components/UserCard/UserCard";

export type FollowListKind = "followers" | "following";

interface FollowListModalProps {
  kind: FollowListKind;
  isOpen: boolean;
  onClose: () => void;
  profileUserId?: string;
}

/** Below this many followed chefs, pad the Following list with suggestions. */
const SUGGESTIONS_THRESHOLD = 5;

export default function FollowListModal({
  kind,
  isOpen,
  onClose,
  profileUserId,
}: FollowListModalProps) {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [suggestions, setSuggestions] = useState<FollowUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const title = kind === "followers" ? "Followers" : "Following";
  // Monotonic request id: only the latest load may write state, so a
  // slow earlier fetch (kind/profile switch, reopen) can't overwrite
  // fresher data.
  const requestSeq = useRef(0);

  const load = useCallback(async () => {
    if (!profileUserId) return;
    const seq = ++requestSeq.current;
    const isStale = () => seq !== requestSeq.current;

    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    try {
      const data =
        kind === "followers"
          ? await getFollowers(profileUserId)
          : await getFollowing(profileUserId);
      const list =
        kind === "followers"
          ? (data as Awaited<ReturnType<typeof getFollowers>>).followers
          : (data as Awaited<ReturnType<typeof getFollowing>>).following;

      if (isStale()) return;
      setUsers(list ?? []);

      // Default data for new/small accounts: suggest chefs to follow so
      // the list is never a dead end.
      const wantsSuggestions =
        kind === "following"
          ? (list?.length ?? 0) < SUGGESTIONS_THRESHOLD
          : (list?.length ?? 0) === 0 || data.followingCount === 0;

      if (wantsSuggestions) {
        try {
          const { suggestions: suggested } = await getFollowSuggestions();
          const listedIds = new Set((list ?? []).map((u) => u._id));

          if (!isStale()) {
            setSuggestions(
              (suggested ?? []).filter((u) => !listedIds.has(u._id))
            );
          }
        } catch {
          // Suggestions are a bonus; never block the list on them.
          if (!isStale()) setSuggestions([]);
        }
      }
    } catch (err: any) {
      if (isStale()) return;
      setUsers([]);
      setError(err?.message || `Failed to load ${title.toLowerCase()}.`);
    } finally {
      if (!isStale()) setIsLoading(false);
    }
  }, [kind, profileUserId, title]);

  // Fresh data every time the modal opens (follow states may have changed).
  useEffect(() => {
    if (isOpen) {
      setSearch("");
      load();
    } else {
      // Invalidate any in-flight load so it can't repopulate a
      // closed/reopened modal with stale data.
      requestSeq.current += 1;
    }
  }, [isOpen, load]);

  // Reflect follow/unfollow done inside the modal immediately:
  // update the row's state, and when viewing your own Following list,
  // an unfollowed user leaves the list (header count follows).
  useEffect(() => {
    if (!isOpen) return;
    const onFollowChanged = (event: Event) => {
      const detail = (event as CustomEvent<FollowChangedDetail>).detail;
      if (!detail?.targetId) return;
      const isOwnFollowingList =
        kind === "following" &&
        !!currentUser &&
        String((currentUser as any).id ?? (currentUser as any)._id) ===
          String(profileUserId);
      setUsers((prev) =>
        isOwnFollowingList && !detail.isFollowing
          ? prev.filter((u) => u._id !== detail.targetId)
          : prev.map((u) =>
              u._id === detail.targetId
                ? { ...u, isFollowing: detail.isFollowing }
                : u
            )
      );
      setSuggestions((prev) =>
        prev.map((u) =>
          u._id === detail.targetId
            ? { ...u, isFollowing: detail.isFollowing }
            : u
        )
      );
    };
    window.addEventListener(FOLLOW_CHANGED_EVENT, onFollowChanged);
    return () =>
      window.removeEventListener(FOLLOW_CHANGED_EVENT, onFollowChanged);
  }, [isOpen, kind, currentUser, profileUserId]);

  const matchesSearch = useCallback(
    (user: FollowUser) => {
      const query = search.trim().toLowerCase();

      if (!query) return true;

      return (
        user.username?.toLowerCase().includes(query) ||
        user.bio?.toLowerCase().includes(query)
      );
    },
    [search]
  );

  const visibleUsers = useMemo(
    () => users.filter(matchesSearch),
    [users, matchesSearch]
  );
  const visibleSuggestions = useMemo(
    () => suggestions.filter(matchesSearch),
    [suggestions, matchesSearch]
  );

  const emptyMessage =
    kind === "followers"
      ? "No followers yet."
      : "Not following anyone yet — here are some chefs to start with.";

  return (
    <Modal
      classNames={{ base: "mx-4 w-[calc(100vw-2rem)] max-w-sm" }}
      isOpen={isOpen}
      scrollBehavior="inside"
      size="sm"
      onClose={onClose}
    >
      <ModalContent>
        {() => (
          <>
            <ModalHeader className="flex flex-col gap-1 pb-2">
              {title}
              <span className="text-small font-normal text-default-500">
                {users.length} {users.length === 1 ? "chef" : "chefs"}
              </span>
            </ModalHeader>
            <ModalBody className="gap-3 pb-5">
              <Input
                isClearable
                aria-label={`Search ${title.toLowerCase()}`}
                placeholder={`Search ${title.toLowerCase()}…`}
                size="sm"
                startContent={
                  <IoSearchOutline className="shrink-0 text-default-400" />
                }
                value={search}
                variant="bordered"
                onClear={() => setSearch("")}
                onValueChange={setSearch}
              />
              <ScrollShadow
                hideScrollBar
                className="max-h-[60dvh] overflow-y-auto"
              >
                {isLoading ? (
                  <div className="flex flex-col items-center gap-2 py-10">
                    <Spinner size="md" />
                    <p className="text-small text-default-500">
                      Loading {title.toLowerCase()}…
                    </p>
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center gap-3 py-8 text-center">
                    <p className="text-small text-danger">{error}</p>
                    <Button size="sm" variant="flat" onClick={load}>
                      Try again
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {visibleUsers.map((user) => (
                      <UserCard
                        key={user._id}
                        initialIsFollowing={user.isFollowing}
                        logedInUser={currentUser}
                        user={user}
                      />
                    ))}

                    {visibleUsers.length === 0 && (
                      <p className="py-4 text-center text-small text-default-500">
                        {search.trim()
                          ? `No matches for “${search.trim()}”.`
                          : emptyMessage}
                      </p>
                    )}

                    {visibleSuggestions.length > 0 && (
                      <>
                        <div className="pt-2">
                          <h3 className="text-medium font-bold">
                            Suggested for you
                          </h3>
                          <p className="text-small text-default-500">
                            Popular chefs on Savoria — tap Follow to see
                            their recipes in your feed.
                          </p>
                        </div>
                        {visibleSuggestions.map((user) => (
                          <UserCard
                            key={user._id}
                            initialIsFollowing={user.isFollowing ?? false}
                            logedInUser={currentUser}
                            user={user}
                          />
                        ))}
                      </>
                    )}
                  </div>
                )}
              </ScrollShadow>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
