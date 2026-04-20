import Link from "next/link";
import Image from "next/image";
import { supabase, type Recipe } from "@/lib/supabase";

export const revalidate = 60; // ISR: refresh at most every 60 s

async function getRecipes(): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from("recipes")
    .select("id, title, photo_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch recipes:", error.message);
    return [];
  }
  return data as Recipe[];
}

export default async function HomePage() {
  const recipes = await getRecipes();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-amber-800">All Recipes</h1>
        <Link
          href="/recipes/new"
          className="rounded-lg bg-amber-600 px-4 py-2 text-white font-medium hover:bg-amber-700 transition-colors"
        >
          + Add Recipe
        </Link>
      </div>

      {recipes.length === 0 ? (
        <p className="text-gray-500 text-center py-20">
          No recipes yet.{" "}
          <Link href="/recipes/new" className="text-amber-700 underline">
            Add your first one!
          </Link>
        </p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link
                href={`/recipes/${recipe.id}`}
                className="block rounded-2xl overflow-hidden bg-white shadow hover:shadow-md transition-shadow"
              >
                {/* Thumbnail */}
                <div className="relative h-48 w-full bg-amber-100">
                  {recipe.photo_url ? (
                    <Image
                      src={recipe.photo_url}
                      alt={`Photo of ${recipe.title}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-amber-300">
                      🍽️
                    </div>
                  )}
                </div>

                {/* Card body */}
                <div className="px-4 py-3">
                  <h2 className="text-lg font-semibold text-gray-800 truncate">
                    {recipe.title}
                  </h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
