import fs from "node:fs";
import path from "node:path";

function quotedValues(source) {
  return [...source.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
}

export function loadConfiguredI18n(repoRoot) {
  const configPath = path.join(repoRoot, "astro.config.mjs");
  const source = fs.readFileSync(configPath, "utf8");
  const defaultMatch = source.match(/defaultLocale\s*:\s*["']([^"']+)["']/);
  const localesMatch = source.match(/locales\s*:\s*\[([\s\S]*?)\]/);
  if (!defaultMatch || !localesMatch) {
    throw new Error("Unable to parse siteI18n from astro.config.mjs");
  }
  const locales = quotedValues(localesMatch[1]);
  const defaultLocale = defaultMatch[1];
  if (!locales.length || !locales.includes(defaultLocale)) {
    throw new Error("astro.config.mjs i18n locales/defaultLocale are inconsistent");
  }
  return { defaultLocale, locales };
}

export function loadRssLanguages(repoRoot) {
  const localePath = path.join(repoRoot, "src/site/config/locale.ts");
  const source = fs.readFileSync(localePath, "utf8");
  const map = {};
  for (const match of source.matchAll(/^\s*([a-z0-9-]+):\s*\{[^\n]*rssLanguage:\s*["']([^"']+)["']/gm)) {
    map[match[1]] = match[2];
  }
  return map;
}

export function defaultContentPath(repoRoot) {
  try {
    const seed = JSON.parse(fs.readFileSync(path.join(repoRoot, "seed/seed.json"), "utf8"));
    const post = seed?.content?.posts?.find((entry) => entry?.status === "published") ?? seed?.content?.posts?.[0];
    const raw = post?.data?.original_url ?? post?.original_url;
    if (raw) return new URL(raw).pathname;
    if (post?.slug) return `/posts/${post.slug}`;
  } catch {
    // Keep a structural route as a safe fallback; callers may override via CLI.
  }
  return "/posts";
}
