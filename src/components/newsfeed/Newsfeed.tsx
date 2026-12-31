"use client";

import { Button } from "@nextui-org/button";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoNewspaperOutline } from "react-icons/io5";

import Composer from "@/src/app/(main-layout)/_components/Composer";
import PostCard from "@/src/app/(main-layout)/_components/PostCard/PostCard";
import CardSkeleton from "@/src/components/Shared/Loader/CardSkeleton";
import { useUser } from "@/src/context/user.provider";
import { getFeed, type FeedItem } from "@/src/services/feed";
import { fetchMyVotes } from "@/src/services/opinion.client";
import {
  getFollowSuggestions,
  type FollowUser,
} from "@/src/services/socialFollow";

import SocietyPostCard from "./SocietyPostCard";
import SuggestedUsers from "./SuggestedUsers";

const PAGE_LIMIT = 10;
/** First suggestion block after this many posts, then every N posts. */
const FIRST_SUGGESTION_AFTER = 3;
const SUGGESTION_EVERY = 8;
const SUGGESTIONS_PER_BLOCK = 6;

/**
 * Social-media style newsfeed: recipe (feed) posts and society posts
 * mixed by time, with "Suggested for you" user blocks inserted into
 * the stream (follow/unfollow inline). Stories render above this via
 * the home layout's children slot.
 */
export default function Newsfeed() {
  const { user } = useUser();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [suggestions, setSuggestions] = useState<FollowUser[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [myVotes, setMyVotes] = useState<any>({ votes: {}, reposts: {} });
  const loadingRef = useRef(false);

  const loadVotes = useCallback(
    (feedItems: FeedItem[]) => {
      if (!user?.id) return;
      const recipeIds = feedItems
        .filter((i) => i.type === "recipe")
        .map((i: any) => i.recipe._id);

      if (recipeIds.length) {
        // Merge into existing votes — replacing wiped votes for posts
        // already on screen when a new page loaded.
        fetchMyVotes(recipeIds)
          .then((result: any) =>
            setMyVotes((prev: any) => ({
              votes: { ...prev.votes, ...(result?.votes ?? {}) },
              reposts: { ...prev.reposts, ...(result?.reposts ?? {}) },
            }))
          )
          .catch(() => {});
      }
    },
    [user?.id]
  );

  const loadPage = useCallback(
    async (nextCursor: string | null, append: boolean) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      if (append) setIsLoadingMore(true);

      try {
        const page = await getFeed(nextCursor, PAGE_LIMIT);

        setItems((prev) => {
          const merged = append ? [...prev, ...page.items] : page.items;
          // Dedupe (cursor is createdAt; same-ms posts could repeat).
          const seen = new Set<string>();

          return merged.filter((item) => {
            const id =
              item.type === "recipe" ? item.recipe._id : item.post._id;
            const key = `${item.type}:${id}`;

            if (seen.has(key)) return false;
            seen.add(key);

            return true;
          });
        });
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
        setError(null);
        setLoadMoreError(null);
        loadVotes(page.items);
      } catch (err: any) {
        console.error("Error fetching newsfeed", err);
        if (append) {
          // Keep hasMore/cursor so the user can retry the same page.
          setLoadMoreError("Couldn't load more posts.");
        } else {
          setError("Couldn't load your feed. Please try again.");
          setHasMore(false);
        }
      } finally {
        loadingRef.current = false;
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [loadVotes]
  );

  useEffect(() => {
    loadPage(null, false);
    getFollowSuggestions()
      .then((data) => setSuggestions(data.suggestions ?? []))
      .catch(() => setSuggestions([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Session may restore after first load; fetch my votes then.
  useEffect(() => {
    if (user?.id && items.length) loadVotes(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Build the stream with suggestion blocks inserted in the middle:
  // after post #3, then every 8 posts; each block shows a fresh slice
  // of suggestions so users never repeat across blocks.
  const stream: React.ReactNode[] = [];
  let suggestionBlock = 0;

  items.forEach((item, index) => {
    if (item.type === "recipe") {
      stream.push(
        <PostCard
          key={`recipe:${item.recipe._id}`}
          myVote={myVotes.votes?.[item.recipe._id] ?? 0}
          recipe={item.recipe}
          reposted={!!myVotes.reposts?.[item.recipe._id]}
        />
      );
    } else {
      stream.push(
        <SocietyPostCard
          key={`society:${item.post._id}`}
          post={item.post}
          showSociety
        />
      );
    }

    const postsSoFar = index + 1;
    const isSuggestionSlot =
      postsSoFar === FIRST_SUGGESTION_AFTER ||
      (postsSoFar > FIRST_SUGGESTION_AFTER &&
        (postsSoFar - FIRST_SUGGESTION_AFTER) % SUGGESTION_EVERY === 0);

    if (isSuggestionSlot) {
      const slice = suggestions.slice(
        suggestionBlock * SUGGESTIONS_PER_BLOCK,
        (suggestionBlock + 1) * SUGGESTIONS_PER_BLOCK
      );

      if (slice.length) {
        stream.push(
          <SuggestedUsers key={`suggestions:${suggestionBlock}`} users={slice} />
        );
      }
      suggestionBlock += 1;
    }
  });

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col">
      <div className="px-4 lg:px-0"><Composer /></div>

      {isLoading ? (
        <div className="px-4 lg:px-0">
          <CardSkeleton count={3} />
        </div>
      ) : error ? (
        <div className="mx-4 rounded-2xl border border-default-200 bg-content1 p-6 text-center shadow-sm lg:mx-0">
          <p className="font-bold">Something went wrong</p>
          <p className="mt-1 text-sm text-default-500">{error}</p>
          <Button
            className="mt-4 rounded-full bg-sky-500 font-bold text-white"
            onClick={() => {
              setIsLoading(true);
              loadPage(null, false);
            }}
          >
            Try again
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="mx-4 rounded-2xl border border-default-200 bg-content1 px-6 py-12 text-center shadow-sm lg:mx-0">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-default-100 text-default-500">
            <IoNewspaperOutline size={26} />
          </span>
          <p className="mt-4 font-extrabold">Your feed is empty</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-default-500">
            Share a recipe or join a society — posts will show up here.
          </p>
          {suggestions.length > 0 && (
            <div className="mt-6 text-left">
              <SuggestedUsers users={suggestions.slice(0, SUGGESTIONS_PER_BLOCK)} />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-4 lg:px-0">{stream}</div>
      )}

      {loadMoreError && !isLoading && items.length > 0 && (
        <div className="mx-4 mt-5 rounded-2xl border border-default-200 bg-content1 p-4 text-center lg:mx-0">
          <p className="text-sm text-default-500">{loadMoreError}</p>
          <Button
            className="mt-3 rounded-full bg-sky-500 font-bold text-white"
            isLoading={isLoadingMore}
            onClick={() => loadPage(cursor, true)}
          >
            Try again
          </Button>
        </div>
      )}
      {hasMore && !loadMoreError && !isLoading && items.length > 0 && (
        <Button
          className="mx-auto mt-5 rounded-full px-6 font-bold"
          isLoading={isLoadingMore}
          onClick={() => loadPage(cursor, true)}
        >
          Load more
        </Button>
      )}
      {isLoadingMore && (
        <div className="mt-3 px-4 lg:px-0">
          <CardSkeleton count={1} />
        </div>
      )}
      {!hasMore && !isLoading && items.length > 0 && (
        <p className="mt-6 text-center text-sm text-default-400">
          You&apos;re all caught up 🎉
        </p>
      )}
    </div>
  );
}
