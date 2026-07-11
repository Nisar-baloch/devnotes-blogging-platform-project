import bcrypt from "bcryptjs";

// ─── Password Hashing ─────────────────────────────────────────────────────────
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function comparePassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

// ─── Reading Time Calculation ─────────────────────────────────────────────────
// Average reading speed: ~200 words per minute
export function calcReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

// ─── Format Date ──────────────────────────────────────────────────────────────
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

// ─── Excerpt ──────────────────────────────────────────────────────────────────
export function makeExcerpt(content: string, maxLen = 160): string {
  const plain = content.replace(/\s+/g, " ").trim();
  return plain.length > maxLen ? plain.slice(0, maxLen) + "…" : plain;
}

// ─── Slug-like initials avatar ────────────────────────────────────────────────
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
