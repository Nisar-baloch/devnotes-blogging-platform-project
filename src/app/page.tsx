import Link from "next/link";
import { db } from "@/db";
import { blogs, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import BlogCard from "@/components/BlogCard";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function getLatestPosts() {
  return db
    .select({
      id: blogs.id,
      title: blogs.title,
      content: blogs.content,
      status: blogs.status,
      readingTime: blogs.readingTime,
      createdAt: blogs.createdAt,
      updatedAt: blogs.updatedAt,
      authorId: blogs.authorId,
      authorName: users.name,
    })
    .from(blogs)
    .leftJoin(users, eq(blogs.authorId, users.id))
    .where(eq(blogs.status, "published"))
    .orderBy(desc(blogs.createdAt))
    .limit(6);
}

export default async function HomePage() {
  const user = await getCurrentUser();
  const latestPosts = await getLatestPosts();

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="py-16 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-950 border border-indigo-800 text-indigo-300 text-xs font-semibold px-4 py-2 rounded-full mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          Developer Blogging Platform
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
          Share Your{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            Dev Journey
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Write, publish, and discover developer articles. Draft posts, track
          reading time, and build your technical brand — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {user ? (
            <>
              <Link
                href="/write"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors text-base shadow-lg shadow-indigo-900/40"
              >
                ✍️ Write a Post
              </Link>
              <Link
                href="/blogs"
                className="border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-semibold px-8 py-3 rounded-xl transition-colors text-base"
              >
                Browse Posts →
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors text-base shadow-lg shadow-indigo-900/40"
              >
                🚀 Get Started Free
              </Link>
              <Link
                href="/blogs"
                className="border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-semibold px-8 py-3 rounded-xl transition-colors text-base"
              >
                Browse Posts →
              </Link>
            </>
          )}
        </div>
      </section>

      {/* ── Feature highlights ────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-16">
        {[
          { icon: "✍️", title: "Draft & Publish", desc: "Save drafts and publish when ready." },
          { icon: "⏱", title: "Reading Time", desc: "Auto-calculated reading time for every post." },
          { icon: "🔍", title: "Search Posts", desc: "Find posts by title instantly." },
        ].map((f) => (
          <div
            key={f.title}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex gap-4 items-start"
          >
            <span className="text-2xl">{f.icon}</span>
            <div>
              <h3 className="text-white font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── Latest Posts ──────────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            🔥 Latest Posts
          </h2>
          <Link
            href="/blogs"
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
          >
            View all →
          </Link>
        </div>

        {latestPosts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
            <span className="text-5xl block mb-4">📭</span>
            <p className="text-slate-400 text-lg font-medium mb-2">No posts yet</p>
            <p className="text-slate-500 text-sm mb-6">Be the first to share your dev journey!</p>
            {user ? (
              <Link href="/write" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2 rounded-lg transition-colors">
                Write the first post
              </Link>
            ) : (
              <Link href="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2 rounded-lg transition-colors">
                Register to start writing
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <BlogCard key={post.id} {...post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
