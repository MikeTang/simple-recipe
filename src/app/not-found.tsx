import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
      <span className="text-6xl">🍽️</span>
      <h1 className="text-3xl font-bold text-amber-800">Recipe not found</h1>
      <p className="text-gray-500">
        That recipe doesn&apos;t exist — it may have been deleted.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-amber-600 px-5 py-2 text-white font-medium hover:bg-amber-700 transition-colors"
      >
        Back to recipes
      </Link>
    </div>
  );
}
