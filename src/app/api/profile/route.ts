import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { users, blogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

// GET /api/profile — current user's profile + their blogs
export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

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

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const myBlogs = await db
    .select()
    .from(blogs)
    .where(eq(blogs.authorId, current.userId))
    .orderBy(desc(blogs.createdAt));

  return NextResponse.json({ user, blogs: myBlogs });
}

// PATCH /api/profile — update name, bio, avatarUrl
export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await req.json();
  const { name, bio, avatarUrl } = body;

  const updates: Partial<typeof users.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (name !== undefined) updates.name = name.trim();
  if (bio !== undefined) updates.bio = bio.trim();
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl.trim();

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, current.userId))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      updatedAt: users.updatedAt,
    });

  return NextResponse.json({ message: "Profile updated.", user: updated });
}
