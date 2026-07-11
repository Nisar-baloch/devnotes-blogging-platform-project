import Link from "next/link";
import { makeExcerpt, formatDate } from "@/lib/utils";

interface BlogCardProps {
  id: number;
  title: string;
  content: string;
  status: string;
  readingTime: number;
  createdAt: Date | string;
  authorName: string | null;
  authorId: number;
  showStatus?: boolean;
  currentUserId?: number;
}

export default function BlogCard({
  id,
  title,
  content,
  status,
  readingTime,
  createdAt,
  authorName,
  showStatus = false,
}: BlogCardProps) {
  const excerpt = makeExcerpt(content);
  const date = formatDate(new Date(createdAt));

  return (
    <article className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-indigo-500 transition-all duration-200 group flex flex-col gap-4">
      {/* Status badge */}
      {showStatus && (
        <span
          className={`self-start text-xs font-semibold px-2 py-1 rounded-full ${
            status === "published"
              ? "bg-green-900 text-green-400 border border-green-700"
              : "bg-yellow-900 text-yellow-400 border border-yellow-700"
          }`}
        >
          {status === "published" ? "✓ Published" : "✎ Draft"}
        </span>
      )}

      {/* Title */}
      <Link href={`/blogs/${id}`}>
        <h2 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
          {title}
        </h2>
      </Link>

      {/* Excerpt */}
      <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
        {excerpt}
      </p>

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-slate-500 mt-auto pt-2 border-t border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-indigo-700 flex items-center justify-center text-white text-xs font-bold">
            {(authorName ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <span className="text-slate-400">{authorName ?? "Unknown"}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>⏱ {readingTime} min read</span>
          <span>{date}</span>
        </div>
      </div>
    </article>
  );
}
