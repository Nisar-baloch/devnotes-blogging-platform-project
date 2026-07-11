"use client";

import { useState, useEffect, useCallback } from "react";
import BlogCard from "@/components/BlogCard";
import Pagination from "@/components/Pagination";

interface BlogRow {
  id: number;
  title: string;
  content: string;
  status: string;
  readingTime: number;
  createdAt: string;
  authorId: number;
  authorName: string | null;
}

interface PaginationInfo {
  page: number;
  totalPages: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function BlogsPage() {
  const [posts, setPosts] = useState<BlogRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "9",
        status: "published",
        ...(search ? { search } : {}),
      });
      const res = await fetch(`/api/blogs?${params}`);
      const data = await res.json();
      setPosts(data.blogs ?? []);
      setPagination(data.pagination ?? null);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  function handleClear() {
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">📚 All Posts</h1>
        <p className="text-slate-400">
          {pagination ? `${pagination.total} published post${pagination.total !== 1 ? "s" : ""}` : ""}
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search posts by title…"
            className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg pl-9 pr-4 py-3 text-white placeholder-slate-500 text-sm outline-none transition"
          />
        </div>
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-3 rounded-lg transition-colors"
        >
          Search
        </button>
        {search && (
          <button
            type="button"
            onClick={handleClear}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm font-medium px-4 py-3 rounded-lg transition-colors"
          >
            Clear
          </button>
        )}
      </form>

      {/* Active search label */}
      {search && (
        <div className="flex items-center gap-2 mb-6">
          <span className="text-slate-400 text-sm">
            Results for:{" "}
            <span className="text-indigo-400 font-medium">&ldquo;{search}&rdquo;</span>
          </span>
        </div>
      )}

      {/* Posts grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-slate-800 border border-slate-700 rounded-xl p-6 animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-3 w-3/4"></div>
              <div className="h-3 bg-slate-700 rounded mb-2 w-full"></div>
              <div className="h-3 bg-slate-700 rounded mb-2 w-5/6"></div>
              <div className="h-3 bg-slate-700 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <span className="text-5xl block mb-4">🔍</span>
          <p className="text-slate-300 text-lg font-medium mb-2">
            {search ? "No posts found" : "No posts yet"}
          </p>
          <p className="text-slate-500 text-sm">
            {search
              ? `No posts matching "${search}". Try a different search term.`
              : "Check back later for new posts."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <BlogCard key={post.id} {...post} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </div>
  );
}
