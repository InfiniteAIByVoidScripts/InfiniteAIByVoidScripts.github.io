# InfiniteAIByVoidScripts.github.io

The official website for INFINITE AI, made by Void Scripts.

Live at **https://infiniteaibyvoidscripts.github.io/**

## What is here

| Path | What it is |
| --- | --- |
| `*.html` | The published pages. They are generated, so do not edit them by hand. |
| `src/*.html` | The page content. Each file starts with a small JSON comment holding its title, description and menu entry. |
| `site.json` | Release facts shared by every page: version, installer size, SHA-256, release date, download and Discord links, Microsoft Store status. |
| `tools/build.mjs` | Builds the pages from `src/` and `site.json`. Fails if a page contains an em dash or an en dash. |
| `assets/site.css` | The whole design. |
| `assets/img/` | The Void Scripts logo and the site icons. |
| `assets/shots/` | Real screenshots of INFINITE AI, taken from the app with a clean test profile. |

## Updating after a release

1. Edit `site.json`: `version`, `sizeBytes`, `sizeLabel`, `sha256` and `releaseDate`. Take the size and hash from the release's `SHA256SUMS.txt`.
2. Run `node tools/build.mjs` (Node 18 or newer, no packages needed).
3. Commit and push to `main`. GitHub Pages publishes the site from the root of `main`.

The download buttons always point to
`https://github.com/InfiniteAIByVoidScripts/Infinite-AI-Setup/releases/latest/download/Infinite-AI-Setup.exe`,
so they keep working after every release without a change here.

## Links

- Downloads: https://github.com/InfiniteAIByVoidScripts/Infinite-AI-Setup/releases
- Discord: https://discord.gg/TV4QpdKA4q
