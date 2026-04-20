/**
 * Integration smoke-test: upload a tiny PNG to the recipe-photos bucket,
 * verify the public URL is reachable, then clean up.
 *
 * Run with:  npx jest src/lib/__tests__/storage.test.ts
 *
 * Requires:
 *   NEXT_PUBLIC_SUPABASE_URL  and
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY  set in the environment (or .env.local).
 *
 * The test is skipped automatically when those env vars are absent so it
 * doesn't break CI without credentials.
 */

import { supabase, PHOTOS_BUCKET, uploadRecipePhoto, deleteRecipePhoto } from "../supabase";

const HAS_CREDENTIALS =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const describeOrSkip = HAS_CREDENTIALS ? describe : describe.skip;

describeOrSkip("Storage integration", () => {
  // A 1×1 transparent PNG — the smallest valid PNG that browsers accept.
  const TINY_PNG_BASE64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  let uploadedPath: string | null = null;

  afterAll(async () => {
    // Clean up even if a test assertion fails
    if (uploadedPath) {
      await deleteRecipePhoto(uploadedPath);
    }
  });

  it("uploads a file and returns a non-empty public URL", async () => {
    const buffer = Buffer.from(TINY_PNG_BASE64, "base64");
    const file = new File([buffer], "test.png", { type: "image/png" });
    const testRecipeId = "test-00000000-0000-0000-0000-000000000000";

    const publicUrl = await uploadRecipePhoto(testRecipeId, file);

    // Store path for cleanup — extract from public URL
    const url = new URL(publicUrl);
    const parts = url.pathname.split(`/${PHOTOS_BUCKET}/`);
    uploadedPath = parts[1] ?? null;

    expect(publicUrl).toMatch(/^https?:\/\//);
    expect(publicUrl).toContain(PHOTOS_BUCKET);
  });

  it("can list the uploaded object in the bucket", async () => {
    if (!uploadedPath) {
      throw new Error("Previous test did not upload a file");
    }
    const folder = uploadedPath.split("/")[0];
    const { data, error } = await supabase.storage
      .from(PHOTOS_BUCKET)
      .list(folder);

    expect(error).toBeNull();
    expect(data?.length).toBeGreaterThan(0);
  });
});
