import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { calcReadingTime } from "@/lib/utils";
import { eq, and } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

// GET /api/blogs/:id
export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) {
    return NextResponse.json({ error: "Invalid blog ID." }, { status: 400 });
  }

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

  if (!row) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  return NextResponse.json({ blog: row });
}

// PATCH /api/blogs/:id — update own post
export async function PATCH(req: NextRequest, { params }: Params) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) {
    return NextResponse.json({ error: "Invalid blog ID." }, { status: 400 });
  }

  // Ensure the post belongs to the current user
  const [existing] = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.id, blogId), eq(blogs.authorId, current.userId)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Post not found or not authorized." },
      { status: 404 }
    );
  }

  const body = await req.json();
  const { title, content, status } = body;

  const updates: Partial<typeof blogs.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (title !== undefined) updates.title = title.trim();
  if (content !== undefined) {
    updates.content = content.trim();
    updates.readingTime = calcReadingTime(content);
  }
  if (status === "draft" || status === "published") updates.status = status;

  const [updated] = await db
    .update(blogs)
    .set(updates)
    .where(eq(blogs.id, blogId))
    .returning();

  return NextResponse.json({ message: "Post updated.", blog: updated });
}

// DELETE /api/blogs/:id — delete own post
export async function DELETE(_req: NextRequest, { params }: Params) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { id } = await params;
  const blogId = parseInt(id);
  if (isNaN(blogId)) {
    return NextResponse.json({ error: "Invalid blog ID." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.id, blogId), eq(blogs.authorId, current.userId)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Post not found or not authorized." },
      { status: 404 }
    );
  }

  await db.delete(blogs).where(eq(blogs.id, blogId));
  return NextResponse.json({ message: "Post deleted." });
}
