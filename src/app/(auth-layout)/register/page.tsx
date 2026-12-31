"use client";
import React, { Suspense, useEffect, useState } from "react";

import SignUp from "@/src/components/Shared/Login/SignUp";
import { getAllUser } from "@/src/services/AuthService";
import { getRecipes } from "@/src/services/RecipeService";

// Lazy load the FaCheckToSlot icon
const FaCheckToSlot = React.lazy(() =>
  import("react-icons/fa6").then((mod) => ({ default: mod.FaCheckToSlot }))
);

interface Stats {
  premiumRecipe: number | null;
  premiumUserLength: number | null;
  dataLength: number | null;
}

/**
 * Registration must never be blocked by the marketing stats: the form
 * renders immediately and the numbers fill in when (and if) they load.
 */
const RegisterPage = () => {
  const [stats, setStats] = useState<Stats>({
    premiumRecipe: null,
    premiumUserLength: null,
    dataLength: null,
  });

  useEffect(() => {
    let cancelled = false;

    // Each stat is independent: one failing request hides only its line.
    getRecipes(5, 1)
      .then((recipes: any) => {
        if (!cancelled && typeof recipes?.premiumRecipe === "number") {
          setStats((prev) => ({ ...prev, premiumRecipe: recipes.premiumRecipe }));
        }
      })
      .catch(() => {});

    getAllUser()
      .then((user: any) => {
        if (cancelled) return;
        setStats((prev) => ({
          ...prev,
          premiumUserLength:
            typeof user?.premiumUserLength === "number"
              ? user.premiumUserLength
              : prev.premiumUserLength,
          dataLength:
            typeof user?.dataLength === "number" ? user.dataLength : prev.dataLength,
        }));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const statLine = (value: number | null, label: string) =>
    value === null ? null : (
      <li className="flex items-center gap-2">
        <Suspense fallback={<span aria-hidden="true">✓</span>}>
          <FaCheckToSlot color="#90bf2f" />
        </Suspense>
        Total <span className="text-[#90bf2f] font-semibold">{value}</span> {label}.
      </li>
    );

  return (
    <div className="flex items-center justify-center min-h-screen lg:py-10 py-10 px-4 sm:px-5">
      <div
        aria-label="Background image of a beautifully presented recipe"
        className="shadow-2xl shadow-[#95c731]/40 bg-cover bg-center rounded-2xl w-full max-w-[1320px] mx-auto"
        style={{
          backgroundImage:
            "url('https://images.pexels.com/photos/5785545/pexels-photo-5785545.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')",
        }}
      >
        <div className="flex items-center lg:flex-row flex-col lg:justify-around justify-center lg:gap-0 gap-10 dark:bg-black/80 rounded-xl backdrop-blur-md lg:p-12 p-5">
          {/* Left Section */}
          <div className="lg:w-1/2 w-full text-left text-white">
            <h2 className="lg:text-6xl text-4xl font-semibold mb-4">
              A Recipe Sharing Platform
            </h2>
            <p className="mb-4">
              Share Your Creations, Explore New Recipes, and Inspire Culinary
              Adventures!
            </p>
            <ul className="text-left text-sm space-y-1.5">
              <li className="flex items-center gap-2">
                <Suspense fallback={<span aria-hidden="true">✓</span>}>
                  <FaCheckToSlot color="#90bf2f" />
                </Suspense>
                Recipes from home cooks and chefs around the world.
              </li>
              <li className="flex items-center gap-2">
                <Suspense fallback={<span aria-hidden="true">✓</span>}>
                  <FaCheckToSlot color="#90bf2f" />
                </Suspense>
                Follow chefs, join societies, and order food in the marketplace.
              </li>
              {statLine(stats.premiumRecipe, "premium recipes")}
              {statLine(stats.premiumUserLength, "premium users")}
              {statLine(stats.dataLength, "active users")}
            </ul>
          </div>
          {/* Right Section */}
          <div className="lg:w-1/2 w-full max-w-[520px]">
            <SignUp />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
