// Builds the static pages from src/*.html into the site root, plus sitemap.xml and robots.txt.
// Each fragment starts with a JSON comment:
//   <!--{"title":"…","description":"…","nav":"…","schema":["app"],"crumb":"…"}-->
// "title" is the full <title>. "schema" adds structured data nodes. "noindex" keeps a page
// out of search results and the sitemap.
// Release facts (version, size, hash) come from site.json, which is updated only after the
// published installer has been checked. Model names in site.json must be copied exactly
// from the Models page of INFINITE AI.
// Run: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const site = JSON.parse(fs.readFileSync(path.join(root, "site.json"), "utf8"));
const SITE = site.siteUrl.replace(/\/$/, "");
const BRAND = "INFINITE AI";
const MAKER = "VOID SCRIPTS";

const NAV = [
  ["features", "features.html", "Features"],
  ["computer-control", "computer-control.html", "Computer Control"],
  ["marketplace", "marketplace.html", "Skills Marketplace"],
  ["start", "getting-started.html", "Get started"],
  ["pricing", "pricing.html", "Pricing"],
  ["download", "download.html", "Download"],
  ["faq", "faq.html", "FAQ"],
];

const icon = {
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
  discord: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 5.3A16.6 16.6 0 0 0 15.5 4l-.5 1a15.4 15.4 0 0 0-6 0l-.5-1a16.6 16.6 0 0 0-4.1 1.3C1.8 9.2 1.1 13 1.4 16.7a16.7 16.7 0 0 0 5 2.5l1.1-1.7a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.6 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.7a16.6 16.6 0 0 0 5-2.5c.4-4.3-.7-8-3-11.4ZM8.5 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>',
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const vars = {
  VERSION: site.version,
  SIZE: site.sizeLabel,
  SIZE_BYTES: site.sizeBytes.toLocaleString("en-GB"),
  SHA: site.sha256,
  DATE: site.releaseDate,
  DOWNLOAD: site.downloadUrl,
  RELEASES: site.releasesUrl,
  RELEASE: site.releaseUrl,
  DISCORD: site.discordUrl,
  SETUP_REPO: site.setupRepoUrl,
  STORE_VERSION: site.store.version,
  MODELS_CHECKED: site.modelsChecked,
  MODEL_LIST_TEXT: `${site.models.slice(0, 2).join(", ")} and ${site.models[3]}`,
  MODEL_LIST: site.models.map((m) => `<li>${esc(m)}</li>`).join(""),
  MODEL_MODES: site.modelModes.map((m) => `<article class="mode"><h3>${esc(m.name)}</h3><p>${esc(m.text)}</p></article>`).join(""),
  PLAN_CARDS: site.plans.map((p) => `<article class="mode"><h3>${esc(p.name)}</h3><p class="price"><b>${p.pricePence === 0 ? "£0" : `£${(p.pricePence / 100).toFixed(2)}`}</b> ${p.pricePence === 0 ? "for ever" : "a month"}</p><p>${esc(p.tagline)}</p><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></article>`).join(""),
  PAYMENTS_NOTE: site.paidPlansOpen ? "Buy or change a plan in the app, under Account. Payments are handled by Stripe." : "Paid plans are being set up and cannot be bought yet. Everything in Free is available now.",
  ICON_DOWNLOAD: icon.download,
  ICON_DISCORD: icon.discord,
  ICON_GITHUB: icon.github,
  DOWNLOAD_BUTTON: `<a class="btn btn-primary" href="${site.downloadUrl}">${icon.download}DOWNLOAD INFINITE AI</a>`,
  DISCORD_BUTTON: `<a class="btn btn-line" href="${site.discordUrl}" rel="noopener">${icon.discord}JOIN OUR DISCORD</a>`,
  CHEVRON_LEFT: '<svg viewBox="0 0 34 120" aria-hidden="true"><path d="M27 22 7 60l20 38" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  CHEVRON_RIGHT: '<svg viewBox="0 0 34 120" aria-hidden="true"><path d="m7 22 20 38L7 98" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const fill = (s) => s.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
  if (!(k in vars)) throw new Error(`Unknown placeholder ${m}`);
  return vars[k];
});

const pageUrl = (file) => (file === "index.html" ? `${SITE}/` : `${SITE}/${file}`);
const OG_IMAGE = `${SITE}/assets/img/og-image.png`;

// Structured data. Only facts that are true today: no ratings, reviews or download counts.
const org = {
  "@type": "Organization",
  "@id": `${SITE}/#org`,
  name: MAKER,
  alternateName: "Void Scripts",
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/assets/img/void-scripts-logo.png`, width: 512, height: 512 },
  sameAs: ["https://github.com/InfiniteAIByVoidScripts"],
};
const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: BRAND,
  alternateName: [`${BRAND} by ${MAKER}`, `${MAKER} ${BRAND}`],
  url: `${SITE}/`,
  inLanguage: "en-GB",
  publisher: { "@id": `${SITE}/#org` },
};
const app = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#app`,
  name: BRAND,
  alternateName: [`${BRAND} by ${MAKER}`, `Void Scripts ${BRAND}`],
  description: "A Windows app for AI development. Chat with leading AI models, work on real coding projects, build in Roblox Studio and Blender, and switch on Computer Control when you want it.",
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "AI development workspace",
  operatingSystem: "Windows 10, Windows 11",
  softwareVersion: site.version,
  fileSize: site.sizeLabel,
  downloadUrl: site.downloadUrl,
  installUrl: `${SITE}/download.html`,
  releaseNotes: site.releaseUrl,
  url: `${SITE}/`,
  image: OG_IMAGE,
  screenshot: [`${SITE}/assets/shots/home.webp`, `${SITE}/assets/shots/roblox.webp`, `${SITE}/assets/shots/computer-control.webp`],
  offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
  publisher: { "@id": `${SITE}/#org` },
  author: { "@id": `${SITE}/#org` },
};

function jsonLd(file, meta, title) {
  const url = pageUrl(file);
  const graph = [org, website];
  const page = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description: meta.description,
    isPartOf: { "@id": `${SITE}/#website` },
    inLanguage: "en-GB",
  };
  if ((meta.schema || []).includes("app")) {
    graph.push(app);
    page.about = { "@id": `${SITE}/#app` };
  }
  if (file !== "index.html") {
    page.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BRAND, item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: meta.crumb, item: url },
      ],
    };
  }
  graph.push(page);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function layout(file, meta, body) {
  const nav = NAV.map(([id, href, label]) => `<a href="${href}"${meta.nav === id ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const url = pageUrl(file);
  const title = esc(meta.title);
  const desc = esc(meta.description);
  const indexing = meta.noindex
    ? '<meta name="robots" content="noindex">\n<base href="/">'
    : `<link rel="canonical" href="${url}">\n<meta name="robots" content="index, follow, max-image-preview:large">`;
  const hero = file === "index.html" ? '\n<link rel="preload" as="image" href="assets/shots/home.webp" fetchpriority="high">' : "";
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${indexing}
<meta name="author" content="${MAKER}">
<meta name="theme-color" content="#0a0f1c">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="INFINITE AI by VOID SCRIPTS, the AI development workspace for Windows, next to a screenshot of the app.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${OG_IMAGE}">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/icon-32.png">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>${hero}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap"></noscript>
<link rel="stylesheet" href="assets/site.css">
${meta.noindex ? "" : `<script type="application/ld+json">${jsonLd(file, meta, meta.title)}</script>\n`}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="./" aria-label="INFINITE AI by VOID SCRIPTS, home">
      <img src="assets/img/icon-180.png" alt="INFINITE AI logo" width="36" height="36">
      <span><b>INFINITE AI</b><small>by VOID SCRIPTS</small></span>
    </a>
    <nav class="nav" aria-label="Main">${nav}</nav>
    <a class="btn btn-primary btn-small btn-download" href="${site.downloadUrl}">${icon.download}DOWNLOAD INFINITE AI</a>
    <details class="menu">
      <summary aria-label="Open menu">Menu</summary>
      <nav class="menu-panel" aria-label="Main (small screens)">${nav}<a href="${site.downloadUrl}">Download INFINITE AI</a></nav>
    </details>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="./"><img src="assets/img/icon-180.png" alt="INFINITE AI logo" width="36" height="36"><span><b>INFINITE AI</b><small>by VOID SCRIPTS</small></span></a>
        <p class="muted" style="margin-top:16px;max-width:36ch">The official website of INFINITE AI, the AI development app for Windows made by VOID SCRIPTS.</p>
      </div>
      <div>
        <h2>Product</h2>
        <ul><li><a href="features.html">Features</a></li><li><a href="./#models">AI models</a></li><li><a href="computer-control.html">Computer Control</a></li><li><a href="marketplace.html">Skills Marketplace</a></li><li><a href="pricing.html">Pricing</a></li><li><a href="download.html">Download</a></li></ul>
      </div>
      <div>
        <h2>Help</h2>
        <ul><li><a href="getting-started.html">Get started</a></li><li><a href="installation.html">Installation</a></li><li><a href="account.html">Account setup</a></li><li><a href="troubleshooting.html">Troubleshooting</a></li><li><a href="faq.html">FAQ</a></li></ul>
      </div>
      <div>
        <h2>Community</h2>
        <ul><li><a href="${site.discordUrl}" rel="noopener">Discord</a></li><li><a href="community.html">Community guidelines</a></li><li><a href="support.html">Contact and support</a></li><li><a href="${site.setupRepoUrl}" rel="noopener">GitHub</a></li></ul>
      </div>
      <div>
        <h2>Legal</h2>
        <ul><li><a href="privacy.html">Privacy policy</a></li><li><a href="terms.html">Terms of service</a></li><li><a href="subscriptions.html">Subscriptions and refunds</a></li><li><a href="acceptable-use.html">Acceptable use</a></li></ul>
      </div>
    </div>
    <div class="foot-base"><span>INFINITE AI ${site.version} for Windows. Made by VOID SCRIPTS.</span><span>Official website of INFINITE AI</span></div>
  </div>
</footer>
</body>
</html>
`;
}

// House style for everything a visitor can read or a search engine shows: no em or en dashes,
// no hyphens and no underscores. Code samples and file names inside <code> or <pre> are the
// only exception, because they must match the real file. Local models are not offered on
// this site, so they must not be mentioned.
const DASHES = /[‐-―−]/;
const HYPHEN_OR_UNDERSCORE = /[-_]/;
const FORBIDDEN_TOPICS = /\b(local models?|ollama|lm ?studio|llama\.cpp)\b/i;
function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
    .replace(/<code[\s\S]*?<\/code>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}
function readable(html, meta) {
  const parts = [visibleText(html), meta.title, meta.description];
  for (const m of html.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/g)) parts.push(m[1]);
  return parts;
}
function checkCopy(file, html, meta) {
  const problems = [];
  for (const text of readable(html, meta)) {
    for (const re of [DASHES, HYPHEN_OR_UNDERSCORE, FORBIDDEN_TOPICS]) {
      const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
      for (const m of text.matchAll(g)) {
        problems.push(`"${text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, " ").trim()}"`);
      }
    }
  }
  if (!meta.noindex) {
    if (meta.title.length > 60) problems.push(`title is ${meta.title.length} characters, keep it to 60`);
    if (meta.description.length < 120 || meta.description.length > 160) problems.push(`description is ${meta.description.length} characters, keep it between 120 and 160`);
    if (!meta.crumb && file !== "index.html") problems.push("missing crumb");
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push("needs exactly one h1");
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(m[0])) problems.push(`image without alt: ${m[0].slice(0, 80)}`);
    if (!/\swidth="/.test(m[0]) || !/\sheight="/.test(m[0])) problems.push(`image without width and height: ${m[0].slice(0, 80)}`);
  }
  if (problems.length) throw new Error(`${file}:\n  ${problems.join("\n  ")}`);
}

const src = path.join(root, "src");
const pages = [];
const titles = new Map();
for (const file of fs.readdirSync(src).filter((f) => f.endsWith(".html")).sort()) {
  const raw = fs.readFileSync(path.join(src, file), "utf8");
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`${file}: missing the JSON meta comment`);
  const meta = JSON.parse(fill(m[1]));
  if (titles.has(meta.title)) throw new Error(`${file}: same title as ${titles.get(meta.title)}`);
  titles.set(meta.title, file);
  const body = fill(raw.slice(m[0].length));
  const out = layout(file, meta, body);
  checkCopy(file, out.replace(/<head>[\s\S]*<\/head>/, ""), meta);
  fs.writeFileSync(path.join(root, file), out);
  if (!meta.noindex) pages.push(file);
}

// Home first, then the rest in a stable order.
pages.sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b)));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((f) => `  <url><loc>${pageUrl(f)}</loc><lastmod>${site.updated}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${pages.length} indexed pages, ${titles.size - pages.length} other, sitemap.xml and robots.txt`);
