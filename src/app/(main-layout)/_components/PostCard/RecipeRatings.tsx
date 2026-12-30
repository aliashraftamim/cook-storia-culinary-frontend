"use client";

const RecipeRatings = ({ averageRating = 0 }: { averageRating?: number }) => (
  <div>
    <p className="text-[12px] mt-1 text-[#fcd53f]"> {averageRating} ⭐</p>
  </div>
);

export default RecipeRatings;
