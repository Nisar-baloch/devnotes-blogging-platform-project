"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeletePostButton({ id }: { id: number }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/profile");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="bg-red-950 hover:bg-red-900 border border-red-800 text-red-400 text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
      >
        🗑 Delete
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-400 text-sm">Are you sure?</span>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="bg-red-600 hover:bg-red-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
      >
        {loading ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="text-slate-400 hover:text-white text-sm px-3 py-2 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}
