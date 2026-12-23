import fs from "node:fs";
import path from "node:path";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  createVerificationReport,
  parseVerifierArgs,
} from "./verification-report.mjs";
import { loadConfiguredI18n } from "./i18n-config.mjs";

const cli = parseVerifierArgs();
const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = cli.root ? resolve(cli.root) : defaultRoot;

const report = createVerificationReport({
  verifier: "platform-i18n-topology",
  repoRoot: root,
  json: cli.json,
});

const requiredPublicRouteOwners = [
  "src/pages/index.astro",
  "src/pages/posts/index.astro",
  "src/pages/posts/[slug].astro",
  "src/pages/[slug].astro",
  "src/pages/services/index.astro",
  "src/pages/services/[slug].astro",
  "src/pages/products/index.astro",
  "src/pages/products/[slug].astro",
  "src/pages/category/[slug].astro",
  "src/pages/tag/[slug].astro",
  "src/pages/type/[slug].astro",
  "src/pages/line/[slug].astro",
  "src/pages/contact.astro",
  "src/pages/search.astro",
  "src/pages/rss.xml.ts",
  "src/pages/sitemap.xml.ts",
  "src/site/config/locale.ts",
  "src/site/config/locale-navigation.ts",
  "src/site/config/url-policy.ts",
  "src/components/navigation/LanguageSwitcher.astro",
];

for (const rel of requiredPublicRouteOwners) {
  if (!fs.existsSync(path.join(root, rel))) {
    report.error(
      "I18N-TOPOLOGY-001",
      `Missing canonical locale-aware route/navigation owner: ${rel}`,
      { file: rel },
    );
  }
}

const configuredI18n = loadConfiguredI18n(root);

// All configured public locales share the root route owners. Physical locale
// trees would fork behavior and are therefore forbidden.
for (const locale of configuredI18n.locales.filter((value) => value !== configuredI18n.defaultLocale)) {
  const rel = `src/pages/${locale}`;
  if (fs.existsSync(path.join(root, rel))) {
    report.error(
      "I18N-TOPOLOGY-002",
      `Physical locale route tree must stay absent: ${rel}. Localized public routes are generated from the shared root route implementation.`,
      { file: rel },
    );
  }
}

report.finish({
  passMessage: "Platform i18n topology verification PASS",
  extra: {
    defaultLocale: configuredI18n.defaultLocale,
    injectedLocales: configuredI18n.locales.filter((value) => value !== configuredI18n.defaultLocale),
    sharedRouteOwners: requiredPublicRouteOwners.length,
  },
});
