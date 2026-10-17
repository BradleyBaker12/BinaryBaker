export function slugifyBlogTitle(value = "") {
  const normalized = String(value)
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return normalized;
}

export function toMillis(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.toDate === "function") {
    return value.toDate().getTime();
  }

  if (typeof value?.seconds === "number") {
    return value.seconds * 1000;
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

export function formatBlogDate(value) {
  const millis = toMillis(value);
  if (!millis) {
    return "Draft";
  }

  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(millis);
}

function stripHtml(value) {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateReadingTime(value = "") {
  const words = stripHtml(value)
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}

export function createExcerpt(value = "", maxLength = 180) {
  const normalized = stripHtml(value);
  if (!normalized) {
    return "";
  }

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 3).trimEnd()}...`;
}

export function sortBlogPosts(posts = []) {
  return [...posts].sort((a, b) => {
    const aStamp = a.status === "published" ? a.publishedAt || a.updatedAt || a.createdAt : a.updatedAt || a.createdAt;
    const bStamp = b.status === "published" ? b.publishedAt || b.updatedAt || b.createdAt : b.updatedAt || b.createdAt;
    return toMillis(bStamp) - toMillis(aStamp);
  });
}

export function parseBlogBody(value = "") {
  return String(value)
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        return null;
      }

      if (lines.every((line) => line.startsWith("- "))) {
        return {
          type: "list",
          items: lines.map((line) => line.slice(2).trim()).filter(Boolean),
        };
      }

      if (lines[0].startsWith("## ")) {
        return { type: "heading2", text: lines[0].slice(3).trim() };
      }

      if (lines[0].startsWith("### ")) {
        return { type: "heading3", text: lines[0].slice(4).trim() };
      }

      return {
        type: "paragraph",
        text: lines.join("\n"),
      };
    })
    .filter(Boolean);
}
