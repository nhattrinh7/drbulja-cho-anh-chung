import { readFile } from "node:fs/promises";

const seed = JSON.parse(await readFile(new URL("../seed/seed.json", import.meta.url), "utf8"));
const contentFields = {
  posts: "content",
  products: "description",
  services: "description",
};
const markerPattern = /\[(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\]/g;
const leadingPattern = /^\s*\[(\d{1,3})\]/;

function blockText(block) {
  if (block?._type !== "block") return "";
  return (block.children ?? []).map((child) => String(child?.text ?? "")).join("").replaceAll("\u00a0", " ");
}

let entriesWithMarkers = 0;
let entriesWithDefinitions = 0;
let linkableMarkers = 0;
let markersWithoutLaterDefinition = 0;
const warnings = [];

for (const [collection, field] of Object.entries(contentFields)) {
  for (const entry of seed.content?.[collection] ?? []) {
    const blocks = Array.isArray(entry.data?.[field]) ? entry.data[field] : [];
    const definitions = new Map();
    const markers = [];

    blocks.forEach((block, index) => {
      const text = blockText(block);
      if (!text) return;

      // Runtime behavior: when a reference/bibliography block begins with [n],
      // every numeric marker inside that same PT block can be a definition. This
      // covers migrated WordPress paragraphs such as "[1] ... [2] ... [3] ...".
      if (leadingPattern.test(text)) {
        markerPattern.lastIndex = 0;
        let definitionMatch;
        while ((definitionMatch = markerPattern.exec(text)) !== null) {
          definitions.set(definitionMatch[1], index); // last candidate block wins
        }
      }

      markerPattern.lastIndex = 0;
      let match;
      while ((match = markerPattern.exec(text)) !== null) {
        markers.push({ number: match[1], index, marker: match[0] });
      }
    });

    if (markers.length > 0) entriesWithMarkers += 1;
    if (definitions.size > 0) entriesWithDefinitions += 1;

    const unresolved = new Set();
    for (const marker of markers) {
      const targetIndex = definitions.get(marker.number);
      if (typeof targetIndex === "number" && marker.index < targetIndex) {
        linkableMarkers += 1;
      } else if (typeof targetIndex !== "number") {
        markersWithoutLaterDefinition += 1;
        unresolved.add(marker.number);
      }
    }

    if (unresolved.size > 0 && definitions.size > 0) {
      warnings.push(`${collection}/${entry.slug}: no later definition for [${[...unresolved].join("], [")}]`);
    }
  }
}

console.log("Portable reference analysis");
console.log(`- entries containing numeric markers: ${entriesWithMarkers}`);
console.log(`- entries containing reference definitions: ${entriesWithDefinitions}`);
console.log(`- markers currently linkable by the FE resolver: ${linkableMarkers}`);
console.log(`- marker occurrences without a matching definition: ${markersWithoutLaterDefinition}`);

if (warnings.length > 0) {
  console.log("\nAdvisory content warnings (runtime leaves these markers as plain text):");
  for (const warning of warnings.slice(0, 25)) console.log(`- ${warning}`);
  if (warnings.length > 25) console.log(`- ...and ${warnings.length - 25} more`);
}
