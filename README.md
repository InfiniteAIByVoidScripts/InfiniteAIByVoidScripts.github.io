# InfiniteAIByVoidScripts.github.io

The official website for INFINITE AI, made by VOID SCRIPTS.

Live at **https://infiniteaibyvoidscripts.github.io/**

## What is here

| Path | What it is |
| --- | --- |
| `*.html` | The published pages. They are generated, so do not edit them by hand. |
| `src/*.html` | The page content. Each file starts with a small JSON comment holding its title, description and menu entry. |
| `site.json` | Facts shared by every page: version, installer size, SHA-256, release date, download and Discord links, Microsoft Store status, and the model names shown on the home page. |
| `tools/build.mjs` | Builds the pages, `sitemap.xml` and `robots.txt` from `src/` and `site.json`, with canonical links, Open Graph and Twitter tags and Schema.org data (Organization, WebSite, SoftwareApplication, BreadcrumbList). Fails on a copy or SEO rule, listed below. |
| `assets/site.css` | The whole design. |
| `assets/img/` | The VOID SCRIPTS logo, the site icons and `og-image.png` (1200 x 630 social preview). |
| `assets/shots/` | Real screenshots of INFINITE AI, taken from the app with a clean test profile. |

## Updating after a release

1. Edit `site.json`: `version`, `sizeBytes`, `sizeLabel`, `sha256` and `releaseDate`. Take the size and hash from the release's `SHA256SUMS.txt`.
2. Run `node tools/build.mjs` (Node 18 or newer, no packages needed).
3. Commit and push to `main`. GitHub Pages publishes the site from the root of `main`.

The download buttons always point to
`https://github.com/InfiniteAIByVoidScripts/Infinite-AI-Setup/releases/latest/download/Infinite-AI-Setup.exe`,
so they keep working after every release without a change here.

## Model names

`models` in `site.json` lists the model names shown on the home page. Copy them exactly from the
Models page of INFINITE AI, and only list a model that page really shows. `modelsChecked` is the
date you last checked. `modelModes` are the two choices in the message box (Auto Pick and Max Quality).

## Rules the build enforces

- No em dashes, en dashes, hyphens or underscores in anything a visitor or a search engine reads:
  page text, titles, descriptions, alt text, `aria-label` and `title` attributes. Text inside
  `<code>` or `<pre>` is the only exception, for real file names and commands
  (for example `Infinite-AI-Setup.exe`).
- Model names come only from `site.json`. The build refuses pages that mention other model sources.
- Titles of 60 characters or fewer, unique on every page. Descriptions of 120 to 160 characters.
- One `h1` per page. Every image has `alt`, `width` and `height`.

## Links

- Downloads: https://github.com/InfiniteAIByVoidScripts/Infinite-AI-Setup/releases
- Discord: https://discord.gg/TV4QpdKA4q
