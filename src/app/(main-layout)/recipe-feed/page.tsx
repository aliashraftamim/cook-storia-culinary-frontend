"use client";

import { useEffect, useState } from "react";
import { IoOptionsOutline, IoSearchOutline } from "react-icons/io5";

import CardSkeleton from "@/src/components/Shared/Loader/CardSkeleton";
import nexiosInstance from "@/src/config/nexios.instance";
import { recipeCuisines } from "@/src/constent/recipe.constant";

import PostCard from "../_components/PostCard/PostCard";

const CUISINES = ["All", ...recipeCuisines];

const RecipeFeed = () => {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [maxTime, setMaxTime] = useState("");
  const [sort, setSort] = useState("new");
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const params = new URLSearchParams({ isDeleted: "false", status: "publish" });
        if (search.trim()) params.set("searchTerm", search.trim());
        if (cuisine !== "All") params.set("cuisine", cuisine);
        const { data }: any = await nexiosInstance.get(`/recipe?${params}`);
        if (!data?.success) throw new Error(data?.message);
        let list = data?.data ?? [];
        if (maxTime) list = list.filter((r: any) => (r.cookingTime ?? 999) <= Number(maxTime));
        if (sort === "liked") list = [...list].sort((a, b) => (b.upVote ?? 0) - (a.upVote ?? 0));
        if (sort === "rated") list = [...list].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));
        setRecipes(list);
      } catch {
        setRecipes([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [search, cuisine, maxTime, sort, retryCount]);

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-default-200 px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <label className="flex-1 flex items-center gap-2 rounded-full bg-default-100 px-4 py-2.5 focus-within:ring-2 ring-sky-500">
            <IoSearchOutline className="text-default-500 shrink-0" size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes, chefs, ingredients..."
              className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-default-500"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search" className="text-default-500">✕</button>
            )}
          </label>
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-label="Filters"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${showFilters ? "bg-sky-500 text-white" : "bg-default-100"}`}
          >
            <IoOptionsOutline size={20} />
          </button>
        </div>

        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => setCuisine(c)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition ${
                cuisine === c ? "bg-foreground text-background" : "bg-default-100 hover:bg-default-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 mt-2 pb-2">
            <label className="flex items-center gap-2 rounded-full bg-default-100 px-3 py-1.5 text-sm">
              Max cook time
              <input
                type="number"
                value={maxTime}
                onChange={(e) => setMaxTime(e.target.value)}
                placeholder="min"
                className="w-16 bg-transparent outline-none font-semibold"
              />
            </label>
            {[
              ["new", "Newest"],
              ["liked", "Most liked"],
              ["rated", "Top rated"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setSort(value)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${sort === value ? "bg-sky-500 text-white" : "bg-default-100"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <CardSkeleton count={2} />
      ) : loadError ? (
        <div className="text-center px-8 pt-16">
          <p className="text-4xl">🍽️</p>
          <h2 className="text-xl font-extrabold mt-3">Couldn&apos;t load recipes</h2>
          <p className="text-default-500 mt-1">Something went wrong. Please try again.</p>
          <button
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-4 rounded-full bg-sky-500 text-white font-bold px-5 py-2"
          >
            Try again
          </button>
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center px-8 pt-16">
          <p className="text-4xl">🍽️</p>
          <h2 className="text-xl font-extrabold mt-3">No recipes found</h2>
          <p className="text-default-500 mt-1">Try a different search or cuisine.</p>
          <button
            onClick={() => { setSearch(""); setCuisine("All"); setMaxTime(""); }}
            className="mt-4 rounded-full bg-sky-500 text-white font-bold px-5 py-2"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col lg:gap-4 lg:pt-4">
          {recipes.map((recipe: any) => (
            <PostCard key={recipe._id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecipeFeed;
