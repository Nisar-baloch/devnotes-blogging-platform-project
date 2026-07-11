import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import EditPostForm from "./EditPostForm";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export default async function EditPostPage({ params }: Params) {
  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) notFound();

  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const [post] = await db
    .select()
    .from(blogs)
    .where(eq(blogs.id, blogId))
    .limit(1);

  if (!post) notFound();
  if (post.authorId !== current.userId) redirect("/profile");

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-8">✎ Edit Post</h1>
      <EditPostForm
        id={post.id}
        initialTitle={post.title}
        initialContent={post.content}
        initialStatus={post.status}
      />
    </div>
  );
}
