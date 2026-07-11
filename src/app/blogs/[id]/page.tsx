import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { blogs, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { formatDate, makeExcerpt } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import DeletePostButton from "./DeletePostButton";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) return { title: "Post Not Found" };

  const [row] = await db
    .select({ title: blogs.title, content: blogs.content })
    .from(blogs)
    .where(eq(blogs.id, blogId))
    .limit(1);

  if (!row) return { title: "Post Not Found" };
  return { title: `${row.title} — DevNotes`, description: makeExcerpt(row.content) };
}

export default async function BlogPostPage({ params }: Params) {
  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) notFound();

  const [row] = await db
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
      authorEmail: users.email,
      authorBio: users.bio,
      authorAvatarUrl: users.avatarUrl,
    })
    .from(blogs)
    .leftJoin(users, eq(blogs.authorId, users.id))
    .where(eq(blogs.id, blogId))
    .limit(1);

  if (!row) notFound();

  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.userId === row.authorId;

  // Parse paragraphs
  const paragraphs = row.content.split(/\n{2,}/).filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back link */}
      <Link
        href="/blogs"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors"
      >
        ← Back to all posts
      </Link>

      {/* Status badge */}
      {row.status === "draft" && (
        <div className="bg-yellow-950 border border-yellow-800 text-yellow-400 rounded-lg px-4 py-2 text-sm mb-6 flex items-center gap-2">
          <span>⚠️</span> This post is a <strong>draft</strong> and not publicly visible.
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-6 leading-tight">
        {row.title}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-700 flex items-center justify-center text-white text-sm font-bold">
            {(row.authorName ?? "?").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-white text-sm font-semibold">{row.authorName}</p>
            <p className="text-slate-500 text-xs">{row.authorEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-slate-400 text-sm ml-auto">
          <span>⏱ {row.readingTime} min read</span>
          <span>{formatDate(row.createdAt)}</span>
          {row.updatedAt > row.createdAt && (
            <span className="text-slate-500 text-xs">
              (updated {formatDate(row.updatedAt)})
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-invert max-w-none">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-slate-300 leading-relaxed mb-5 text-base">
            {para}
          </p>
        ))}
      </div>

      {/* Author card */}
      {row.authorBio && (
        <div className="mt-12 bg-slate-900 border border-slate-800 rounded-xl p-6 flex gap-4">
          <div className="w-12 h-12 rounded-full bg-indigo-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {(row.authorName ?? "?").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-white font-semibold mb-1">{row.authorName}</p>
            <p className="text-slate-400 text-sm leading-relaxed">{row.authorBio}</p>
          </div>
        </div>
      )}

      {/* Owner actions */}
      {isOwner && (
        <div className="mt-8 flex items-center gap-3 pt-8 border-t border-slate-800">
          <Link
            href={`/blogs/${row.id}/edit`}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            ✎ Edit Post
          </Link>
          <DeletePostButton id={row.id} />
        </div>
      )}
    </div>
  );
}
