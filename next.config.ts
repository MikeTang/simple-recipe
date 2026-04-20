import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        // Allow any Supabase project storage URL.
        // Replace <your-project-ref> with your actual Supabase project ref if you
        // want to be more restrictive.
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
