"use client";

import { Avatar } from "@nextui-org/avatar";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  IoArrowBack, IoCheckmarkCircle, IoFlameOutline, IoPeopleOutline,
  IoRestaurantOutline, IoStar, IoStarOutline, IoTimeOutline,
} from "react-icons/io5";
import { toast } from "sonner";

import nexiosInstance from "@/src/config/nexios.instance";
import { normalizeId } from "@/src/lib/ids";
import { authHeaders } from "@/src/services/authHeaders";
import { useUser } from "@/src/context/user.provider";
import { useOpinion } from "@/src/hooks/useOpinion";
import { rateRequest } from "@/src/services/opinion.client";

import PostCommentsSection from "../../_components/PostCard/PostCommentsSection";

const DetailSkeleton = () => (
  <div className="animate-pulse">
    <div className="w-full aspect-video bg-default-200" />
    <div className="p-4 space-y-3">
      <div className="h-6 w-3/4 rounded bg-default-200" />
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-full bg-default-200" />
        <div className="space-y-1.5">
          <div className="h-3 w-32 rounded bg-default-200" />
          <div className="h-2.5 w-20 rounded bg-default-200" />
        </div>
      </div>
      <div className="h-3 w-full rounded bg-default-200" />
      <div className="h-3 w-2/3 rounded bg-default-200" />
      <div className="flex gap-2">
        <div className="h-7 w-24 rounded-full bg-default-200" />
        <div className="h-7 w-24 rounded-full bg-default-200" />
        <div className="h-7 w-20 rounded-full bg-default-200" />
      </div>
    </div>
  </div>
);

const RecipeDetailsPage = ({ params }: { params: { id: string } }) => {
  const { user } = useUser();
  const [recipe, setRecipe] = useState<any>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "not-found" | "error">("loading");
  const [retryCount, setRetryCount] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [rating, setRating] = useState(0);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const opinion = useOpinion(params.id);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const headers = await authHeaders();
        const [{ data }, { data: summary }]: any = await Promise.all([
          nexiosInstance.get(`/recipe?_id=${params.id}`, { headers }),
          nexiosInstance.get(`/user-opinion/${params.id}${user?.id ? `?userId=${user.id}` : ""}`),
        ]);
        if (cancelled) return;
        const found = data?.success ? data.data?.[0] : null;
        // Unpublished/deleted recipes are only visible to owner/admin.
        const ownerId = normalizeId(found?.user);
        const canSeeUnpublished =
          !!user?.id && (ownerId === user.id || user?.role === "admin");
        if (
          !found ||
          ((found.isDeleted || (found.status && found.status !== "publish")) &&
            !canSeeUnpublished)
        ) {
          setRecipe(null);
          setLoadState("not-found");
        } else {
          setRecipe(found);
          setLoadState("ready");
        }
        if (summary?.success) setRating(summary.data?.myRate ?? 0);
      } catch {
        if (!cancelled) setLoadState("error");
      }
    })();
    return () => { cancelled = true; };
  }, [params.id, user?.id, user?.role, retryCount]);

  const handleRating = async (rate: number) => {
    if (!user) return toast.error("Login to rate");
    const prev = rating;
    setRating(rate);
    try {
      await rateRequest(params.id, rate);
      toast.success("Thanks for rating");
    } catch {
      setRating(prev);
      toast.error("Rating failed");
    }
  };

  if (loadState === "loading") return <DetailSkeleton />;
  if (loadState !== "ready" || !recipe) {
    return (
      <div className="px-8 pt-20 text-center">
        <p className="text-4xl">🍽️</p>
        <h1 className="mt-3 text-xl font-extrabold">
          {loadState === "not-found" ? "Recipe not found" : "Couldn't load this recipe"}
        </h1>
        <p className="mt-1 text-default-500">
          {loadState === "not-found"
            ? "It may have been removed or unpublished."
            : "Something went wrong. Please try again."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {loadState === "error" && (
            <button
              className="rounded-full bg-sky-500 px-5 py-2 font-bold text-white"
              type="button"
              onClick={() => {
                setLoadState("loading");
                setRetryCount((c) => c + 1);
              }}
            >
              Try again
            </button>
          )}
          <Link
            className="rounded-full border border-default-300 px-5 py-2 font-bold"
            href="/recipe-feed"
          >
            Back to recipes
          </Link>
        </div>
      </div>
    );
  }

  const author = recipe.user ?? {};
  const isOwner = !!user?.id && normalizeId(author) === user.id;
  const premiumLocked =
    !!recipe.isPremium && !user?.isPremium && !isOwner && user?.role !== "admin";
  const rawSteps = String(recipe.instructions ?? "");
  const steps = (rawSteps.includes("\n") ? rawSteps.split(/\n+/) : rawSteps.split(/(?<=\.)\s+/))
    .map((s: string) => s.replace(/^\d+[.)]\s*/, "").trim())
    .filter(Boolean);
  const meta = [
    { icon: <IoTimeOutline />, label: `Prep ${recipe.preparationTime ?? "—"} min` },
    { icon: <IoFlameOutline />, label: `Cook ${recipe.cookingTime ?? "—"} min` },
    { icon: <IoPeopleOutline />, label: `Serves ${recipe.servings ?? "—"}` },
    ...(recipe.nutritionFacts?.calories
      ? [{ icon: <IoRestaurantOutline />, label: `${recipe.nutritionFacts.calories} kcal` }]
      : []),
  ];

  return (
    <article className="border-x border-default-200 min-h-screen">
      <header className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-default-200">
        <Link href="/" aria-label="Back" className="p-1.5 -ml-1.5 rounded-full hover:bg-default-100">
          <IoArrowBack size={20} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-extrabold text-lg leading-tight truncate">{recipe.title}</h1>
          <p className="text-sm text-default-500 leading-tight">
            r/{recipe.cuisine ?? "Recipes"} · {opinion.summary.commentsCount} replies
          </p>
        </div>
      </header>

      {recipe.imageUrl && !imgError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.imageUrl}
          alt={recipe.title}
          className="w-full aspect-video object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="flex w-full aspect-video items-center justify-center bg-gradient-to-br from-orange-400 via-rose-400 to-fuchsia-500 text-6xl" aria-hidden>
          🍲
        </div>
      )}

      <div className="px-4 py-4">
        <div className="flex items-center gap-2.5">
          <Link href={author._id ? `/user/${author._id}` : "#"}>
            <Avatar src={author.profilePicture} name={author.username} />
          </Link>
          <div>
            <p className="font-bold leading-tight flex items-center gap-1">
              <Link className="hover:underline" href={author._id ? `/user/${author._id}` : "#"}>
                {author.username ?? "Savoria Chef"}
              </Link>
              {author.isPremium && <IoCheckmarkCircle className="text-sky-500" />}
            </p>
            <p className="text-sm text-default-500 leading-tight">
              @{String(author.username ?? "chef").replace(/\s+/g, "").toLowerCase()}
              {author.isPremium ? " · Pro chef" : ""}
            </p>
          </div>
          <span className="ml-auto flex items-center gap-1 font-bold">
            <IoStar className="text-amber-500" />
            {recipe.averageRating ? Number(recipe.averageRating).toFixed(1) : "New"}
            <span className="text-default-500 font-normal text-sm">
              ({recipe.ratingsCount ?? 0})
            </span>
          </span>
        </div>

        {recipe.description && (
          <p className="mt-3 text-[15px] leading-relaxed">{recipe.description}</p>
        )}

        <div className="flex flex-wrap gap-2 mt-4">
          {meta.map((m) => (
            <span key={m.label} className="flex items-center gap-1.5 rounded-full bg-default-100 px-3 py-1.5 text-sm font-semibold">
              {m.icon} {m.label}
            </span>
          ))}
          {recipe.isPremium && (
            <span className="rounded-full bg-amber-500/15 text-amber-600 px-3 py-1.5 text-sm font-bold">
              Premium recipe
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 mt-5 pb-4 border-b border-default-100">
          <span className="text-sm font-semibold mr-2">Rate this recipe</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => handleRating(n)} aria-label={`${n} stars`} className="active:scale-125 transition">
              {n <= rating
                ? <IoStar size={26} className="text-amber-500" />
                : <IoStarOutline size={26} className="text-default-400" />}
            </button>
          ))}
        </div>

        {premiumLocked && (
          <section className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-6 py-10 text-center">
            <p className="text-3xl" aria-hidden>🔒</p>
            <h2 className="mt-2 text-lg font-extrabold">Premium recipe</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-default-600">
              Ingredients and step-by-step instructions are for Premium
              members.
            </p>
            <Link
              className="mt-4 inline-block rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition active:scale-95"
              href="/user/membership"
            >
              See Premium plans
            </Link>
          </section>
        )}

        {!premiumLocked && recipe.ingredients?.length > 0 && (
          <section className="mt-5">
            <h2 className="text-lg font-extrabold">Ingredients</h2>
            <ul className="mt-2 divide-y divide-default-100">
              {recipe.ingredients.map((ing: string, i: number) => (
                <li key={i}>
                  <button
                    onClick={() => setChecked((c) => ({ ...c, [i]: !c[i] }))}
                    className="flex items-center gap-3 w-full text-left py-2.5"
                  >
                    <span className={`w-5 h-5 rounded-md border flex items-center justify-center text-white text-xs shrink-0 ${checked[i] ? "bg-green-500 border-green-500" : "border-default-300"}`}>
                      {checked[i] ? "✓" : ""}
                    </span>
                    <span className={checked[i] ? "line-through text-default-400" : ""}>{ing}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!premiumLocked && steps.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-extrabold">Instructions</h2>
            <ol className="mt-3 space-y-4">
              {steps.map((step: string, i: number) => (
                <li key={i} className="flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-sky-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-[15px] leading-relaxed pt-0.5">{step}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {!premiumLocked && recipe.nutritionFacts && (
          <section className="mt-6">
            <h2 className="text-lg font-extrabold">Nutrition</h2>
            <div className="grid grid-cols-4 gap-2 mt-3 text-center">
              {[
                ["Calories", recipe.nutritionFacts.calories, "kcal"],
                ["Protein", recipe.nutritionFacts.protein, "g"],
                ["Fat", recipe.nutritionFacts.fat, "g"],
                ["Carbs", recipe.nutritionFacts.carbohydrates, "g"],
              ].map(([label, value, unit]) => (
                <div key={label as string} className="rounded-2xl bg-default-100 py-3">
                  <p className="font-extrabold">{value ?? "—"}<span className="text-xs font-normal text-default-500"> {unit}</span></p>
                  <p className="text-xs text-default-500">{label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {recipe.dietaryRestrictions?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {recipe.dietaryRestrictions.map((d: string) => (
              <span key={d} className="rounded-full bg-green-500/10 text-green-600 px-3 py-1 text-sm font-semibold">{d}</span>
            ))}
          </div>
        )}

        <section className="mt-6 pb-24 lg:pb-8">
          <h2 className="text-lg font-extrabold">Replies</h2>
          <PostCommentsSection
            postId={params.id}
            userId={author._id ?? ""}
            isPremium={!!recipe.isPremium}
            isProUser={!!user?.isPremium}
            recipe={recipe}
            opinion={opinion}
          />
        </section>
      </div>
    </article>
  );
};

export default RecipeDetailsPage;
