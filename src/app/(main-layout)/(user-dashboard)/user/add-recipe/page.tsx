"use client";

import { Button } from "@nextui-org/button";
import { Input } from "@nextui-org/input";
import { Select, SelectItem } from "@nextui-org/select";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  dietaryRestrictions,
  ingredientsArr,
  recipeCategories,
  recipeCuisines,
  recipeTags,
  timeMinutes,
} from "@/src/constent/recipe.constant";
import { toolbarOptions } from "@/src/constent/toolbarOptions.quil";
import { useUser } from "@/src/context/user.provider";
import { IRecipeFormData } from "@/src/types";
import "react-quill/dist/quill.snow.css";
import "./style/AddRecipe.css";

const CreateRecipe = () => {
  const router = useRouter();
  const [text, setText] = useState<string>("");
  const [quilData, setQuillData] = useState<any>({});
  const [quillError, setQuillError] = useState<string | null>(null);
  const { user: currentUser } = useUser();
  const [updateLoading, setupUpdateLoading] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ details: true });
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const SectionHead = ({ k, title, hint }: any) => (
    <button
      type="button"
      onClick={() => toggle(k)}
      className="w-full flex items-center justify-between py-3 text-left"
      aria-expanded={!!open[k]}
    >
      <span>
        <span className="block font-extrabold text-[17px]">{title}</span>
        {hint && <span className="block text-sm text-default-500">{hint}</span>}
      </span>
      <span className={`text-default-500 transition-transform ${open[k] ? "rotate-180" : ""}`}>⌄</span>
    </button>
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<IRecipeFormData>({
    defaultValues: {},
  });

  const handleChange = (
    content: string,
    delta: any,
    source: any,
    editor: any
  ) => {
    setText(content);
    setValue("instructions", content);

    const plainTextContent = editor.getText().replace(/\n/g, "");

    const quilEditorInfo = {
      htmlInstructions: editor.getHTML(),
      instructions: plainTextContent,
    };

    setQuillData(quilEditorInfo);
  };

  const onSubmit = async (data: IRecipeFormData) => {
    const formData = new FormData();
    const editorContents = quilData.instructions;

    if (!editorContents?.trim()) {
      setQuillError("Instructions are required.");
      toast.error("Instructions are required.");

      return;
    } else {
      setQuillError(null);
    }

    const image: any = (data.image as any)?.[0];

    if (!image) {
      toast.error("Please add a recipe photo");

      return;
    }
    if (!image.type?.startsWith("image/")) {
      toast.error("Recipe photo must be an image file");

      return;
    }
    if (image.size / (1024 * 1024) > 8) {
      toast.error("Image size exceeds 8MB. Please upload a smaller file.");

      return;
    }
    const toList = (value: any) =>
      Array.isArray(value)
        ? value
        : String(value ?? "")
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean);

    const formDataForSubmit = {
      ...data,
      user: currentUser?.id,
      cookingTime: Number(data.cookingTime),
      preparationTime: Number(data.preparationTime),
      servings: Number(data.servings),
      ingredients: toList(data?.ingredients),
      tags: toList(data.tags),
      categories: toList(data.categories),
      dietaryRestrictions: toList(data.dietaryRestrictions),
      ...quilData,
    };

    formData.append("data", JSON.stringify(formDataForSubmit));
    formData.append("image", image);
    setupUpdateLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API}/recipe/create-recipe`,
        {
          method: "POST",
          body: formData,
        }
      );
      const responseData = await response.json().catch(() => null);

      if (!response.ok || !responseData?.success) {
        throw new Error(responseData?.message || "Recipe post failed");
      }
      toast.success("Recipe created successfully!!");
      reset();
      setText("");
      setQuillData({});
      router.push(
        responseData?.data?._id
          ? `/recipe-feed/${responseData.data._id}`
          : "/recipe-feed"
      );
      router.refresh();
    } catch (error: any) {
      toast.error(error?.message || "Recipe post failed — please try again");
    } finally {
      setupUpdateLoading(false);
    }
  };

  const modules = {
    toolbar: toolbarOptions,
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
    "image",
  ];

  return (
    <div className="w-full">
      <form
        className="space-y-6 pb-24 lg:pb-8"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-default-200">
          <Link href="/" aria-label="Close" className="p-1.5 -ml-1.5 rounded-full hover:bg-default-100 text-xl leading-none">✕</Link>
          <h2 className="text-lg font-extrabold">Create recipe</h2>
          <button
            type="submit"
            disabled={updateLoading}
            className="ml-auto rounded-full bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold px-5 py-1.5 text-[15px] transition active:scale-95"
          >
            {updateLoading ? "Posting..." : "Post"}
          </button>
        </div>
        <div className="px-4 space-y-6">

        {/* Part 1: Recipe Details */}
        <fieldset className="border-b border-default-200">
          <SectionHead k="details" title="Recipe Details" hint="Title, servings, time & photo" />
          {open.details && (<div className="flex flex-wrap gap-5 pb-4">
          <div className="lg:w-[48%] w-full">
            <Input
              {...register("title", { required: "Title is required" })}
              className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
              label="Recipe Title"
              placeholder="Give your recipe title"
              type="text"
            />
            {errors.title && (
              <span className="text-red-500 block w-full">
                {errors.title.message}
              </span>
            )}
          </div>

          <div className="lg:w-[48%] w-full">
            <Input
              {...register("servings", { required: "Servings are required" })}
              className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
              label="Servings"
              placeholder="Number of servings"
              type="number"
            />
            {errors.servings && (
              <span className="text-red-500 block w-full">
                {errors.servings.message}
              </span>
            )}
          </div>

          <div className="lg:w-[48%] w-full">
            <Controller
              control={control}
              name="preparationTime"
              render={({ field }) => (
                <Select
                  {...field}
                  className="w-full"
                  //defaultSelectedKeys={"10"}
                  label="Preparation Time(as minutes)"
                  placeholder="Select Preparation Time"
                  selectionMode="single"
                  onChange={field.onChange}
                >
                  {timeMinutes.map((time, i) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </Select>
              )}
              rules={{ required: "Preparation time is required" }}
            />
            {errors.preparationTime && (
              <span className="text-red-500 block w-full">
                {errors.preparationTime.message}
              </span>
            )}
          </div>

          <div className="lg:w-[48%] w-full">
            <Controller
              control={control}
              name="cookingTime"
              render={({ field }) => (
                <Select
                  {...field}
                  className="w-full"
                  // //defaultSelectedKeys={10}
                  label="Cooking Time(as minutes)"
                  placeholder="Select Cooking Time"
                  // selectionMode="single"
                  onChange={field.onChange}
                >
                  {timeMinutes.map((time, i) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </Select>
              )}
              rules={{ required: "Cooking time is required" }}
            />

            {errors.cookingTime && (
              <span className="text-red-500 block w-full">
                {errors.cookingTime.message}
              </span>
            )}
          </div>

          <div className="w-[100%]">
            <Input
              {...register("image", { required: "Image is required" })}
              accept="image/*"
              className="border-gray-300 rounded-lg focus:border-black focus:ring-2 focus:ring-black"
              type="file"
            />
            {errors.image && (
              <span className="text-red-500 block w-full">
                {errors.image.message}
              </span>
            )}
          </div>
        </div>)}
        </fieldset>

        {/* Part 2: Ingredients and Nutrition Facts */}
        <fieldset className="border-b border-default-200">
          <SectionHead k="ingredients" title="Ingredients & Nutrition" hint="What goes in, calories and macros" />
          {open.ingredients && (<div className="flex flex-wrap gap-5 pb-4">
          <div className="flex flex-wrap gap-5">
            <Controller
              control={control}
              name="ingredients"
              render={({ field }) => (
                <Select
                  {...field}
                  className="w-full"
                  //defaultSelectedKeys={ingredientsArr}
                  label="Ingredients"
                  placeholder="Select ingredients"
                  selectionMode="multiple"
                  onChange={field.onChange}
                >
                  {ingredientsArr.map((item, i) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </Select>
              )}
              rules={{ required: "Ingredients are required" }}
            />
            {errors.ingredients && (
              <span className="text-red-500 block w-full">
                {errors.ingredients.message}
              </span>
            )}

            {/* Nutrition Facts */}
            <div className="w-full">
              <h3 className="text-xl font-semibold mb-4">Nutrition Facts</h3>
              <div className="flex flex-wrap gap-5">
                <div className="lg:w-[48%] w-full">
                  <Input
                    {...register("nutritionFacts.calories", {
                      required: "Calories are required",
                      valueAsNumber: true,
                    })}
                    className="border-gray-300 rounded-lg"
                    label="Calories (kcal)"
                    placeholder="500"
                    type="number"
                  />
                  {errors.nutritionFacts?.calories && (
                    <span className="text-red-500 block w-full">
                      {(errors as any).nutritionFacts.calories.message}
                    </span>
                  )}
                </div>

                <div className="lg:w-[48%] w-full">
                  <Input
                    {...register("nutritionFacts.protein", {
                      required: "Protein is required",
                      valueAsNumber: true,
                    })}
                    className="border-gray-300 rounded-lg"
                    label="Protein (g)"
                    placeholder="25"
                    type="number"
                  />
                  {errors.nutritionFacts?.protein && (
                    <span className="text-red-500 block w-full">
                      {errors.nutritionFacts.protein.message}
                    </span>
                  )}
                </div>

                <div className="lg:w-[48%] w-full">
                  <Input
                    {...register("nutritionFacts.fat", {
                      required: "Fat is required",
                      valueAsNumber: true,
                    })}
                    className="border-gray-300 rounded-lg"
                    label="Fat (g)"
                    placeholder="20"
                    type="number"
                  />
                  {errors.nutritionFacts?.fat && (
                    <span className="text-red-500 block w-full">
                      {errors.nutritionFacts.fat.message}
                    </span>
                  )}
                </div>

                <div className="lg:w-[48%] w-full">
                  <Input
                    {...register("nutritionFacts.carbohydrates", {
                      required: "Carbohydrates are required",
                      valueAsNumber: true,
                    })}
                    className="border-gray-300 rounded-lg"
                    label="Carbohydrates (g)"
                    placeholder="60"
                    type="number"
                  />
                  {errors.nutritionFacts?.carbohydrates && (
                    <span className="text-red-500 block w-full">
                      {errors.nutritionFacts.carbohydrates.message}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>)}
        </fieldset>

        {/* Part 3: Categories, Tags, Dietary Restrictions, Cuisine */}
        <fieldset className="border-b border-default-200">
          <SectionHead k="categories" title="Categories & Tags" hint="Cuisine, tags, dietary options" />
          {open.categories && (<div className="flex flex-wrap gap-5 pb-4">
          <Controller
            control={control}
            name="categories"
            render={({ field }) => (
              <Select
                {...field}
                className="w-full"
                //defaultSelectedKeys={recipeCategories}
                label="Categories"
                placeholder="Select categories"
                selectionMode="single"
                onChange={field.onChange}
              >
                {recipeCategories.map((category, i) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </Select>
            )}
            rules={{ required: "Categories are required" }}
          />
          {errors.categories && (
            <span className="text-red-500 block w-full">
              {errors.categories.message}
            </span>
          )}

          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <Select
                {...field}
                className="w-full"
                //defaultSelectedKeys={recipeTags}
                label="Tags"
                placeholder="Select tags"
                selectionMode="multiple"
                onChange={field.onChange}
              >
                {recipeTags.map((tag, i) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </Select>
            )}
            rules={{ required: "Tags are required" }}
          />
          {errors.tags && (
            <span className="text-red-500 block w-full">
              {errors.tags.message}
            </span>
          )}

          <Controller
            control={control}
            name="dietaryRestrictions"
            render={({ field }) => (
              <Select
                {...field}
                className="w-full"
                //defaultSelectedKeys={dietaryRestrictions}
                label="Dietary Restrictions"
                placeholder="Select dietary restrictions"
                selectionMode="multiple"
                onChange={field.onChange}
              >
                {dietaryRestrictions.map((restriction, i) => (
                  <SelectItem key={restriction} value={restriction}>
                    {restriction}
                  </SelectItem>
                ))}
              </Select>
            )}
            rules={{ required: "Dietary Restrictions are required" }}
          />
          {errors.dietaryRestrictions && (
            <span className="text-red-500 block w-full">
              {errors.dietaryRestrictions.message}
            </span>
          )}
          <Controller
            control={control}
            name="cuisine"
            render={({ field }) => (
              <Select
                {...field}
                className="w-full"
                //defaultSelectedKeys={recipeCuisines}
                label="Cuisine"
                placeholder="Select recipe cuisine"
                selectionMode="single"
                onChange={field.onChange}
              >
                {recipeCuisines.map((restriction, i) => (
                  <SelectItem key={restriction} value={restriction}>
                    {restriction}
                  </SelectItem>
                ))}
              </Select>
            )}
            rules={{ required: "Cuisine are required" }}
          />
          {errors.cuisine && (
            <span className="text-red-500 block w-full">
              {errors.cuisine.message}
            </span>
          )}
        </div>)}
        </fieldset>

        {/* Part 4: Instructions */}
        <fieldset className="border-b border-default-200">
          <SectionHead k="instructions" title="Instructions" hint="Step-by-step cooking process" />
          {open.instructions && (<div className="flex flex-wrap gap-5 pb-4">
          <div className="quill-container mb-2">
            <ReactQuill
              formats={formats}
              modules={modules}
              theme="snow"
              value={text}
              onChange={handleChange}
            />
          </div>
          {quillError && <p className="text-red-500">{quillError}</p>}
        </div>)}
        </fieldset>

        <div className="w-full flex justify-center">
          <Button
            className="w-full block"
            isLoading={updateLoading}
            type="submit"
            variant="faded"
          >
            Submit Recipe
          </Button>
        </div>
        </div>
      </form>
    </div>
  );
};

export default CreateRecipe;
