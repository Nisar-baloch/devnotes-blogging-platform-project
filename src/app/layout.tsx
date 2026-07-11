import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "DevNotes — Blogging Platform",
  description: "A developer-focused blogging platform built with Next.js and PostgreSQL.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        <Navbar user={user ? { name: user.name, email: user.email } : null} />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-800 mt-16 py-8 text-center text-slate-500 text-sm">
          <p>📝 DevNotes — Built with Next.js, PostgreSQL & ❤️</p>
        </footer>
      </body>
    </html>
  );
}
