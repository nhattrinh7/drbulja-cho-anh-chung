import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2, sandbox } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

const siteI18n = {
  defaultLocale: "en",
  locales: ["en", "fr", "de", "es", "ja", "ko", "zh"],
};

const localizedPublicRouteRegistry = [
  { pattern: "", entrypoint: "./src/pages/index.astro" },
  { pattern: "posts", entrypoint: "./src/pages/posts/index.astro" },
  { pattern: "posts/[slug]", entrypoint: "./src/pages/posts/[slug].astro" },
  { pattern: "[slug]", entrypoint: "./src/pages/[slug].astro" },
  { pattern: "products", entrypoint: "./src/pages/products/index.astro" },
  { pattern: "services", entrypoint: "./src/pages/services/index.astro" },
  { pattern: "services/[slug]", entrypoint: "./src/pages/services/[slug].astro" },
  {
    pattern: "products/[slug]",
    entrypoint: "./src/pages/products/[slug].astro",
  },
  {
    pattern: "category/[slug]",
    entrypoint: "./src/pages/category/[slug].astro",
  },
  { pattern: "tag/[slug]", entrypoint: "./src/pages/tag/[slug].astro" },
  { pattern: "type/[slug]", entrypoint: "./src/pages/type/[slug].astro" },
  { pattern: "line/[slug]", entrypoint: "./src/pages/line/[slug].astro" },
  { pattern: "contact", entrypoint: "./src/pages/contact.astro" },
  { pattern: "search", entrypoint: "./src/pages/search.astro" },
  { pattern: "search.json", entrypoint: "./src/pages/search.json.ts" },
  { pattern: "rss.xml", entrypoint: "./src/pages/rss.xml.ts" },
];

function localizedPublicRoutes({ defaultLocale, locales }) {
  return {
    name: "intelcloud-localized-public-routes",

    hooks: {
      "astro:config:setup": ({ injectRoute, logger }) => {
        if (!locales.every((locale) => typeof locale === "string")) {
          throw new Error(
            "IntelCloud localized public routes currently require string locale codes.",
          );
        }

        const localizedLocales = locales.filter(
          (locale) => locale !== defaultLocale,
        );

        for (const locale of localizedLocales) {
          for (const route of localizedPublicRouteRegistry) {
            const pattern = route.pattern
              ? `/${locale}/${route.pattern}`
              : `/${locale}`;

            injectRoute({
              pattern,
              entrypoint: new URL(route.entrypoint, import.meta.url),
              prerender: false,
            });
          }

          logger.info(
            `Injected ${localizedPublicRouteRegistry.length} public routes for "${locale}"`,
          );
        }
      },
    },
  };
}

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  i18n: siteI18n,
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
  integrations: [
    react(),
    localizedPublicRoutes(siteI18n),
    emdash({
      // Avoid network-only Google Font downloads during Worker builds.
      // The EmDash Admin falls back to OS fonts; public-site CSS is unaffected.
      fonts: false,
      database: d1({ binding: "DB", session: "auto" }),
      storage: r2({ binding: "MEDIA" }),
      sandboxRunner: sandbox(),
      marketplace: "https://marketplace.emdashcms.com",
    }),
  ],
  devToolbar: { enabled: false },
});
