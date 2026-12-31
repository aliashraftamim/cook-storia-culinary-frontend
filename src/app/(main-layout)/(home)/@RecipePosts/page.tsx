"use client";

import Newsfeed from "@/src/components/newsfeed/Newsfeed";

/**
 * Home feed slot (parallel route): the mixed social newsfeed —
 * recipe posts + society posts with user suggestions in between.
 * Stories render above via the layout's children slot.
 */
export default function RecipePosts() {
  return <Newsfeed />;
}
