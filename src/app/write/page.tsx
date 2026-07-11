"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function WritePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const estReadTime = Math.max(1, Math.ceil(wordCount / 200));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        setError(data.error ?? "Failed to create post.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/blogs/${data.blog.id}`);
          router.refresh();
        }, 800);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">✍️ New Post</h1>
        <Link
          href="/profile"
          className="text-slate-400 hover:text-white text-sm transition-colors"
        >
          ← My Posts
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-950 border border-red-800 text-red-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-950 border border-green-800 text-green-400 rounded-lg px-4 py-3 text-sm">
            ✓ Post created! Redirecting…
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Post Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's your post about?"
            required
            className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-4 py-3 text-white placeholder-slate-500 text-sm outline-none transition text-lg"
          />
        </div>

        {/* Content */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-medium text-slate-300">Content</label>
            <span className="text-xs text-slate-500">
              {wordCount > 0 ? `~${estReadTime} min read · ${wordCount} words` : "Start writing…"}
            </span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Write your post here…\n\nSeparate paragraphs with a blank line.\n\nTip: Share what you learned, a tutorial, or your dev journey!`}
            required
            rows={22}
            className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-4 py-4 text-white placeholder-slate-600 text-sm outline-none transition resize-y font-mono leading-relaxed"
          />
          <p className="text-xs text-slate-500 mt-1.5">
            Separate paragraphs with a blank line for better formatting.
          </p>
        </div>

        {/* Status picker */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-3">
            Publish Status
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStatus("draft")}
              className={`py-4 rounded-xl border text-sm font-medium transition-all ${
                status === "draft"
                  ? "bg-yellow-950 border-yellow-700 text-yellow-300"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600"
              }`}
            >
              <span className="block text-lg mb-1">✎</span>
              Save as Draft
              <span className="block text-xs opacity-60 mt-1">Only you can see this</span>
            </button>
            <button
              type="button"
              onClick={() => setStatus("published")}
              className={`py-4 rounded-xl border text-sm font-medium transition-all ${
                status === "published"
                  ? "bg-green-950 border-green-700 text-green-300"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600"
              }`}
            >
              <span className="block text-lg mb-1">🚀</span>
              Publish Now
              <span className="block text-xs opacity-60 mt-1">Visible to everyone</span>
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || success}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold px-10 py-3 rounded-lg transition-colors text-sm"
          >
            {loading
              ? "Publishing…"
              : status === "published"
              ? "🚀 Publish Post"
              : "💾 Save Draft"}
          </button>
        </div>
      </form>
    </div>
  );
}
