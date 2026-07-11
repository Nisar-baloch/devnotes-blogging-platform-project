"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";

interface NavbarProps {
  user?: { name: string; email: string } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (path: string) =>
    pathname === path ? "text-indigo-400" : "text-slate-300 hover:text-white";

  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl">📝</span>
            <span className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
              DevNotes
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className={`text-sm font-medium transition-colors ${isActive("/")}`}>
              Home
            </Link>
            <Link href="/blogs" className={`text-sm font-medium transition-colors ${isActive("/blogs")}`}>
              All Posts
            </Link>
            {user ? (
              <>
                <Link href="/write" className={`text-sm font-medium transition-colors ${isActive("/write")}`}>
                  Write
                </Link>
                <Link href="/profile" className={`text-sm font-medium transition-colors ${isActive("/profile")}`}>
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-slate-300 hover:text-red-400 transition-colors"
                >
                  Logout
                </button>
                <div className="flex items-center gap-2 ml-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-slate-300 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-800 py-4 space-y-3">
            <Link href="/" className="block text-sm text-slate-300 hover:text-white px-2 py-1">Home</Link>
            <Link href="/blogs" className="block text-sm text-slate-300 hover:text-white px-2 py-1">All Posts</Link>
            {user ? (
              <>
                <Link href="/write" className="block text-sm text-slate-300 hover:text-white px-2 py-1">Write</Link>
                <Link href="/profile" className="block text-sm text-slate-300 hover:text-white px-2 py-1">Profile</Link>
                <button onClick={handleLogout} className="block text-sm text-red-400 px-2 py-1 w-full text-left">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-sm text-slate-300 hover:text-white px-2 py-1">Login</Link>
                <Link href="/register" className="block text-sm text-indigo-400 px-2 py-1">Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
