import { NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

// GET /api/blogs/latest — returns the 5 most recent published posts
export async function GET() {
  const rows = await db
    .select({
      id: blogs.id,
      title: blogs.title,
      content: blogs.content,
      status: blogs.status,
      readingTime: blogs.readingTime,
      createdAt: blogs.createdAt,
      authorId: blogs.authorId,
      authorName: users.name,
    })
    .from(blogs)
    .leftJoin(users, eq(blogs.authorId, users.id))
    .where(eq(blogs.status, "published"))
    .orderBy(desc(blogs.createdAt))
    .limit(5);

  return NextResponse.json({ blogs: rows });
}
