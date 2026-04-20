"use client";

import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

interface FormErrors {
  title?: string;
  ingredients?: string;
  instructions?: string;
}

function validate(title: string, ingredients: string, instructions: string): FormErrors {
  const errors: FormErrors = {};

  if (!title.trim()) {
    errors.title = "Title is required.";
  }

  if (!ingredients.trim()) {
    errors.ingredients = "Ingredients are required.";
  }

  if (!instructions.trim()) {
    errors.instructions = "Instructions are required.";
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function NewRecipePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Track which fields have been touched so we only show errors after the user
  // has interacted with a field (or tried to submit).
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleBlur(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(title, ingredients, instructions));
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPhoto(file);

    // Revoke previous object URL to avoid memory leaks
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }

  function removePhoto() {
    setPhoto(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    // Mark all fields touched and run full validation
    setTouched({ title: true, ingredients: true, instructions: true });
    const validationErrors = validate(title, ingredients, instructions);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      // Focus the first invalid field
      const firstField = Object.keys(validationErrors)[0] as keyof FormErrors;
      document.getElementById(firstField)?.focus();
      return;
    }

    setSaving(true);
    setSubmitError(null);

    try {
      let photo_url: string | null = null;

      // 1. Upload photo if provided
      if (photo) {
        const ext = photo.name.split(".").pop();
        const filename = `${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("recipe-photos")
          .upload(filename, photo, { upsert: false });

        if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`);

        const { data: urlData } = supabase.storage
          .from("recipe-photos")
          .getPublicUrl(filename);

        photo_url = urlData.publicUrl;
      }

      // 2. Insert recipe row
      const { data, error: insertError } = await supabase
        .from("recipes")
        .insert({
          title: title.trim(),
          ingredients: ingredients.trim(),
          instructions: instructions.trim(),
          photo_url,
        })
        .select("id")
        .single();

      if (insertError) throw new Error(`Save failed: ${insertError.message}`);

      router.push(`/recipes/${data.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Unknown error");
      setSaving(false);
    }
  }

  // Helpers for conditional error rendering
  const showError = (field: keyof FormErrors) =>
    touched[field] && errors[field] ? errors[field] : undefined;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-amber-800 mb-8">New Recipe</h1>

      {/* Top-level submission error */}
      {submitError && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* ------------------------------------------------------------------ */}
        {/* Title                                                               */}
        {/* ------------------------------------------------------------------ */}
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="title"
          >
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => handleBlur("title")}
            aria-required="true"
            aria-describedby={showError("title") ? "title-error" : undefined}
            aria-invalid={!!showError("title")}
            className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              showError("title") ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {showError("title") && (
            <p id="title-error" className="mt-1 text-sm text-red-600" role="alert">
              {showError("title")}
            </p>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Ingredients                                                         */}
        {/* ------------------------------------------------------------------ */}
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="ingredients"
          >
            Ingredients <span className="text-red-500">*</span>{" "}
            <span className="font-normal text-gray-400">(one per line)</span>
          </label>
          <textarea
            id="ingredients"
            rows={6}
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            onBlur={() => handleBlur("ingredients")}
            aria-required="true"
            aria-describedby={showError("ingredients") ? "ingredients-error" : undefined}
            aria-invalid={!!showError("ingredients")}
            className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              showError("ingredients") ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {showError("ingredients") && (
            <p id="ingredients-error" className="mt-1 text-sm text-red-600" role="alert">
              {showError("ingredients")}
            </p>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Instructions                                                        */}
        {/* ------------------------------------------------------------------ */}
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="instructions"
          >
            Instructions <span className="text-red-500">*</span>
          </label>
          <textarea
            id="instructions"
            rows={10}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            onBlur={() => handleBlur("instructions")}
            aria-required="true"
            aria-describedby={showError("instructions") ? "instructions-error" : undefined}
            aria-invalid={!!showError("instructions")}
            className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              showError("instructions") ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {showError("instructions") && (
            <p id="instructions-error" className="mt-1 text-sm text-red-600" role="alert">
              {showError("instructions")}
            </p>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Photo (optional)                                                    */}
        {/* ------------------------------------------------------------------ */}
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            htmlFor="photo"
          >
            Photo{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>

          {/* Preview */}
          {photoPreview && (
            <div className="mb-3 relative w-full h-52 rounded-lg overflow-hidden bg-amber-100 border border-amber-200">
              <Image
                src={photoPreview}
                alt="Selected photo preview"
                fill
                sizes="(max-width: 672px) 100vw, 672px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={removePhoto}
                aria-label="Remove photo"
                className="absolute top-2 right-2 rounded-full bg-white/80 hover:bg-white px-2 py-1 text-xs text-gray-700 font-medium shadow"
              >
                ✕ Remove
              </button>
            </div>
          )}

          <input
            id="photo"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-100 file:px-4 file:py-2 file:text-amber-700 file:font-medium hover:file:bg-amber-200"
          />
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Actions                                                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="flex gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-amber-600 px-6 py-2 text-white font-medium hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Recipe"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-gray-300 px-6 py-2 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
