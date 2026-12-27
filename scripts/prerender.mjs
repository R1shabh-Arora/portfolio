/**
 * Runs after `vite build`. Writes real HTML into dist/ so crawlers that do not
 * run JavaScript can read the site:
 *  - dist/index.html gets the homepage markup (main.tsx re-renders over it)
 *  - dist/projects/<slug>/index.html is a static page with no JavaScript
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const SITE = "https://portfolio.rishabh.uk";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
// Inside node_modules so the bundle can resolve its external packages.
const tmp = path.join(root, "node_modules", ".prerender");

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

await build({
  root,
  logLevel: "warn",
  build: {
    ssr: "src/entry-prerender.tsx",
    outDir: tmp,
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "entry.mjs" } },
  },
});
const { renderHome, projectPages } = await import(pathToFileURL(path.join(tmp, "entry.mjs")).href);
await rm(tmp, { recursive: true, force: true });

const template = await readFile(path.join(dist, "index.html"), "utf8");
const emptyRoot = '<div id="root"></div>';
if (!template.includes(emptyRoot)) throw new Error("prerender: empty #root not found in dist/index.html");

// Sections start at opacity 0 and animate in, so reveal them when JS is off.
const noscript =
  '<noscript><style>[style*="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript>';
await writeFile(
  path.join(dist, "index.html"),
  template
    .replace("</head>", () => `${noscript}\n  </head>`)
    .replace(emptyRoot, () => `<div id="root">${renderHome()}</div>`),
);

const styles = template.match(/<link rel="stylesheet"[^>]*>/g);
const icons = template.match(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g);
if (!styles || !icons) throw new Error("prerender: stylesheet or icon links not found in dist/index.html");
const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");

for (const page of projectPages) {
  const url = SITE + page.path;
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    throw new Error(`prerender: add ${url} to public/sitemap.xml`);
  }
  const image = SITE + page.socialImage;
  const title = escapeHtml(page.pageTitle);
  const description = escapeHtml(page.metaDescription);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.title,
    description: page.metaDescription,
    image,
    mainEntityOfPage: url,
    author: { "@type": "Person", name: "Rishabh Arora", url: `${SITE}/` },
  }).replace(/</g, "\\u003c");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#000000" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta name="robots" content="max-image-preview:large" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:site_name" content="Rishabh Arora" />
    <meta name="twitter:card" content="summary_large_image" />
    ${icons.join("\n    ")}
    ${styles.join("\n    ")}
    <script type="application/ld+json">${jsonLd}</script>
  </head>
  <body>
    ${page.html}
  </body>
</html>
`;
  const dir = path.join(dist, "projects", page.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), html);
  console.log(`prerendered ${page.path}`);
}
console.log("prerendered /");
