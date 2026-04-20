import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase, type Recipe } from "@/lib/supabase";

export const revalidate = 60;

// ---------------------------------------------------------------------------
// Data fetching
// ---------------------------------------------------------------------------

async function getRecipe(id: string): Promise<Recipe | null> {
  // Guard against obviously invalid IDs before hitting Supabase.
  // Supabase UUIDs are 36 chars; non-UUID IDs will just return null anyway,
  // but this avoids a network round-trip for e.g. favicon requests.
  if (!id || id === "new") return null;

  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    // PostgREST returns PGRST116 when no row matches — treat as 404.
    if (error.code === "PGRST116") return null;
    console.error("Failed to fetch recipe:", error.message);
    return null;
  }

  return data as Recipe;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface Props {
  params: { id: string };
}

export default async function RecipeDetailPage({ params }: Props) {
  const recipe = await getRecipe(params.id);

  if (!recipe) {
    notFound();
  }

  // Split ingredients on newlines so each one gets its own bullet.
  const ingredients = recipe.ingredients
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article className="max-w-2xl mx-auto">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 mb-6 text-sm font-medium"
      >
        ← Back to all recipes
      </Link>

      {/* Hero photo */}
      {recipe.photo_url && (
        <div className="relative w-full h-72 rounded-2xl overflow-hidden mb-8 bg-amber-100">
          <Image
            src={recipe.photo_url}
            alt={`Photo of ${recipe.title}`}
            fill
            sizes="(max-width: 672px) 100vw, 672px"
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Title */}
      <h1 className="text-4xl font-bold text-amber-900 mb-8">{recipe.title}</h1>

      {/* Ingredients */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold text-amber-800 mb-3 border-b border-amber-200 pb-1">
          Ingredients
        </h2>
        <ul className="space-y-1">
          {ingredients.map((item, index) => (
            <li key={index} className="flex gap-2 text-gray-700">
              <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-amber-400 mt-[0.45rem]" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Instructions */}
      <section>
        <h2 className="text-xl font-semibold text-amber-800 mb-3 border-b border-amber-200 pb-1">
          Instructions
        </h2>
        {/* Preserve line breaks / paragraph breaks from the stored text */}
        <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
          {recipe.instructions}
        </div>
      </section>
    </article>
  );
}
