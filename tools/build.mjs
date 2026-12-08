// Builds the static pages from src/*.html into the site root.
// Each fragment starts with a JSON comment: <!--{"title":"…","description":"…","nav":"…"}-->
// Release facts (version, size, hash) come from site.json, which is updated only
// after the published installer has been checked.
// Run: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const site = JSON.parse(fs.readFileSync(path.join(root, "site.json"), "utf8"));

const NAV = [
  ["features", "features.html", "Features"],
  ["computer-control", "computer-control.html", "Computer Control"],
  ["marketplace", "marketplace.html", "Skills Marketplace"],
  ["start", "getting-started.html", "Get started"],
  ["download", "download.html", "Download"],
  ["faq", "faq.html", "FAQ"],
];

const icon = {
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
  discord: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 5.3A16.6 16.6 0 0 0 15.5 4l-.5 1a15.4 15.4 0 0 0-6 0l-.5-1a16.6 16.6 0 0 0-4.1 1.3C1.8 9.2 1.1 13 1.4 16.7a16.7 16.7 0 0 0 5 2.5l1.1-1.7a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.6 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.7a16.6 16.6 0 0 0 5-2.5c.4-4.3-.7-8-3-11.4ZM8.5 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/></svg>',
};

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

function layout(meta, body) {
  const nav = NAV.map(([id, href, label]) => `<a href="${href}"${meta.nav === id ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const title = meta.title ? `${meta.title} | INFINITE AI` : "INFINITE AI | The official website";
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${meta.description}">
<meta name="theme-color" content="#0a0f1c">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:image" content="${site.siteUrl}/assets/img/icon-512.png">
<meta property="og:type" content="website">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/icon-32.png">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap">
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="INFINITE AI home">
      <img src="assets/img/icon-180.png" alt="" width="36" height="36">
      <span><b>INFINITE AI</b><small>by Void Scripts</small></span>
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
${fill(body)}
</main>
<footer class="site-foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="index.html"><img src="assets/img/icon-180.png" alt="" width="36" height="36"><span><b>INFINITE AI</b><small>by Void Scripts</small></span></a>
        <p class="muted" style="margin-top:16px;max-width:36ch">This is the official website of INFINITE AI. INFINITE AI is made by Void Scripts.</p>
      </div>
      <div>
        <h2>Product</h2>
        <ul><li><a href="features.html">Features</a></li><li><a href="computer-control.html">Computer Control</a></li><li><a href="marketplace.html">Skills Marketplace</a></li><li><a href="download.html">Download</a></li></ul>
      </div>
      <div>
        <h2>Help</h2>
        <ul><li><a href="getting-started.html">Get started</a></li><li><a href="installation.html">Installation</a></li><li><a href="account.html">Account setup</a></li><li><a href="troubleshooting.html">Troubleshooting</a></li><li><a href="faq.html">FAQ</a></li></ul>
      </div>
      <div>
        <h2>Community</h2>
        <ul><li><a href="${site.discordUrl}" rel="noopener">Discord</a></li><li><a href="community.html">Community guidelines</a></li><li><a href="support.html">Contact and support</a></li><li><a href="${site.setupRepoUrl}" rel="noopener">GitHub</a></li></ul>
      </div>
    </div>
    <div class="foot-base"><span>INFINITE AI ${site.version} for Windows. Made by Void Scripts.</span><span>Official website of INFINITE AI</span></div>
  </div>
</footer>
</body>
</html>
`;
}

const src = path.join(root, "src");
let count = 0;
for (const file of fs.readdirSync(src).filter((f) => f.endsWith(".html"))) {
  const raw = fs.readFileSync(path.join(src, file), "utf8");
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`${file}: missing the JSON meta comment`);
  const meta = JSON.parse(m[1]);
  const out = layout(meta, raw.slice(m[0].length));
  // House style: no em or en dashes anywhere in the published pages.
  if (/[–—]/.test(out)) throw new Error(`${file}: contains an em or en dash`);
  fs.writeFileSync(path.join(root, file), out);
  count++;
}
console.log(`built ${count} pages`);
