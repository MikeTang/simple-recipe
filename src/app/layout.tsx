import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Recipe Book",
  description: "My personal recipe collection",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-amber-50 text-gray-800">
        <header className="bg-white border-b border-amber-200 px-6 py-4 mb-8">
          <a href="/" className="text-2xl font-bold text-amber-700 hover:text-amber-800">
            📖 Recipe Book
          </a>
        </header>
        <main className="max-w-5xl mx-auto px-4 pb-16">{children}</main>
      </body>
    </html>
  );
}
