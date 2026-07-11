import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { users, blogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import EditProfileForm from "./EditProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, current.userId))
    .limit(1);

  if (!user) redirect("/login");

  const myBlogs = await db
    .select()
    .from(blogs)
    .where(eq(blogs.authorId, current.userId))
    .orderBy(desc(blogs.createdAt));

  const publishedCount = myBlogs.filter((b) => b.status === "published").length;
  const draftCount = myBlogs.filter((b) => b.status === "draft").length;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left: Profile Card ──────────────────────────────────────────── */}
        <div className="lg:col-span-1 space-y-6">
          {/* Avatar & info */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <h1 className="text-xl font-bold text-white mb-1">{user.name}</h1>
            <p className="text-slate-400 text-sm mb-3">{user.email}</p>
            {user.bio ? (
              <p className="text-slate-300 text-sm leading-relaxed mb-4 border-t border-slate-800 pt-4">
                {user.bio}
              </p>
            ) : null}
            <p className="text-slate-500 text-xs">
              Member since {formatDate(user.createdAt)}
            </p>
          </div>

          {/* Stats */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Stats</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total Posts</span>
                <span className="text-white font-semibold">{myBlogs.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Published</span>
                <span className="text-green-400 font-semibold">{publishedCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Drafts</span>
                <span className="text-yellow-400 font-semibold">{draftCount}</span>
              </div>
            </div>
          </div>

          {/* Write new post CTA */}
          <Link
            href="/write"
            className="block w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold py-3 rounded-xl text-center transition-colors"
          >
            ✍️ Write New Post
          </Link>

          {/* Edit Profile */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-white font-semibold mb-4 text-sm">✎ Edit Profile</h2>
            <EditProfileForm
              initialName={user.name}
              initialBio={user.bio ?? ""}
            />
          </div>
        </div>

        {/* ── Right: My Posts ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">My Posts</h2>
            <span className="text-slate-500 text-sm">{myBlogs.length} post{myBlogs.length !== 1 ? "s" : ""}</span>
          </div>

          {myBlogs.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
              <span className="text-5xl block mb-4">📝</span>
              <p className="text-slate-300 font-medium mb-2">No posts yet</p>
              <p className="text-slate-500 text-sm mb-6">Start sharing your developer journey.</p>
              <Link
                href="/write"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition-colors"
              >
                Write your first post
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myBlogs.map((post) => (
                <BlogCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  content={post.content}
                  status={post.status}
                  readingTime={post.readingTime}
                  createdAt={post.createdAt}
                  authorId={post.authorId}
                  authorName={user.name}
                  showStatus={true}
                  currentUserId={current.userId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
