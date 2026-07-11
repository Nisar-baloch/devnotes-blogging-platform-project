import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { calcReadingTime } from "@/lib/utils";
import { eq, ilike, or, desc, and, sql } from "drizzle-orm";

const DEFAULT_LIMIT = 6;

// GET /api/blogs?page=1&limit=6&search=node&status=published
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(
    50,
    parseInt(searchParams.get("limit") ?? String(DEFAULT_LIMIT))
  );
  const search = searchParams.get("search") ?? "";
  const statusFilter = searchParams.get("status") ?? "published";
  const offset = (page - 1) * limit;

  // Build WHERE conditions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const conditions: any[] = [];

  // Only show published posts to anonymous visitors; authenticated users can
  // optionally request drafts too.
  const current = await getCurrentUser();
  if (statusFilter === "all" && current) {
    // no status filter — show both for own usage (e.g. profile)
  } else if (statusFilter === "draft" && current) {
    conditions.push(eq(blogs.status, "draft"));
  } else {
    conditions.push(eq(blogs.status, "published"));
  }

  if (search.trim()) {
    conditions.push(ilike(blogs.title, `%${search.trim()}%`));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(blogs)
    .where(whereClause);

  const rows = await db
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
    })
    .from(blogs)
    .leftJoin(users, eq(blogs.authorId, users.id))
    .where(whereClause)
    .orderBy(desc(blogs.createdAt))
    .limit(limit)
    .offset(offset);

  const totalPages = Math.ceil(count / limit);

  return NextResponse.json({
    blogs: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  });
}

// POST /api/blogs — create a new blog post
export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await req.json();
  const { title, content, status } = body;

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Title and content are required." },
      { status: 400 }
    );
  }

  const readingTime = calcReadingTime(content);

  const [blog] = await db
    .insert(blogs)
    .values({
      title: title.trim(),
      content: content.trim(),
      authorId: current.userId,
      status: status === "published" ? "published" : "draft",
      readingTime,
    })
    .returning();

  return NextResponse.json({ message: "Post created.", blog }, { status: 201 });
}
