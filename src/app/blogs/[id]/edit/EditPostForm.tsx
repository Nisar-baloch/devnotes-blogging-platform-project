"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  id: number;
  initialTitle: string;
  initialContent: string;
  initialStatus: string;
}

export default function EditPostForm({
  id,
  initialTitle,
  initialContent,
  initialStatus,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState(initialStatus);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Estimated reading time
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
      const res = await fetch(`/api/blogs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update post.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/blogs/${id}`);
          router.refresh();
        }, 800);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-950 border border-red-800 text-red-400 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-950 border border-green-800 text-green-400 rounded-lg px-4 py-3 text-sm">
          ✓ Post updated! Redirecting…
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Your post title…"
          required
          className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-4 py-3 text-white placeholder-slate-500 text-sm outline-none transition"
        />
      </div>

      {/* Content */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-sm font-medium text-slate-300">Content</label>
          <span className="text-xs text-slate-500">
            ~{estReadTime} min read · {wordCount} words
          </span>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your post content here…"
          required
          rows={20}
          className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-4 py-3 text-white placeholder-slate-500 text-sm outline-none transition resize-y font-mono leading-relaxed"
        />
        <p className="text-xs text-slate-500 mt-1.5">
          Separate paragraphs with a blank line.
        </p>
      </div>

      {/* Status */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-3">Status</label>
        <div className="flex gap-3">
          {(["draft", "published"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`flex-1 py-3 rounded-lg border text-sm font-medium transition-all ${
                status === s
                  ? s === "published"
                    ? "bg-green-900 border-green-700 text-green-300"
                    : "bg-yellow-900 border-yellow-700 text-yellow-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
              }`}
            >
              {s === "published" ? "✓ Published" : "✎ Draft"}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading || success}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold px-8 py-3 rounded-lg transition-colors text-sm"
        >
          {loading ? "Saving…" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium px-6 py-3 rounded-lg transition-colors text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
