# ant.cat

Personal site and experiment lab — built with Astro, deployed on Cloudflare Pages.

## Stack

- **Framework:** Astro 4.15
- **Content:** Markdown in `src/content/blog/`
- **Hosting:** Cloudflare Pages
- **Domain:** ant.cat (DNS on Cloudflare)

## Local dev

```bash
npm install
npm run dev
```

## Deploy to Cloudflare Pages

### One-time setup

1. Push this repo to GitHub
2. Go to [Cloudflare Pages](https://pages.cloudflare.com/) → Create a project → Connect to Git
3. Select this repo
4. Build settings:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Save and deploy

Cloudflare Pages will redeploy automatically on every push to `main`.

### Custom domain

In Cloudflare Pages → your project → Custom domains → Add `ant.cat` and `www.ant.cat`.
Cloudflare will add the DNS records automatically (since ant.cat DNS is already on Cloudflare).

## Editing on the page

Posts, About and Now can be edited right on the live site.

1. Open any post (or About / Now) with `?edit` on the end, e.g. `https://ant.cat/now?edit`.
2. Enter your edit key once. That browser stays signed in for 30 days.
3. Tap **✎ Edit page**, click into any paragraph, heading, list or quote and type.
   **B**, **I** and **Link** (or Ctrl/⌘ + B, I, K) format the selection. Paste comes in as plain text.
4. Tap **Save** (or Ctrl/⌘ + S). The change is committed to `main` and Cloudflare
   redeploys it in about a minute.

Only the blocks you changed are rewritten in the markdown file; everything else,
frontmatter included, stays byte-for-byte the same. Images, embeds and code
blocks can't be edited this way (edit the `.md` for those).

### One-time setup (Cloudflare Pages → Settings → Variables and Secrets, Production)

| Name | Value |
|------|-------|
| `EDIT_KEY` | A long random passphrase (24+ characters). This is what you type to unlock editing. Changing it signs every browser out. |
| `GITHUB_TOKEN` | A fine-grained GitHub token for `ant-cat/antcat` only, with **Contents: Read and write**. |

Optional: `GITHUB_REPO` (default `ant-cat/antcat`), `GITHUB_BRANCH` (default `main`).

Until both are set, the editor stays switched off on the live site.

### Locally

`npm run dev:edit` runs Astro plus a small save server on port 4322. Every post
shows **✎ Edit page** and saves straight to the file in `src/content/`.

### How it works

- `src/lib/remark-edit-map.mjs` tags each top-level block with the range of the
  markdown file it came from (`data-src="start:end"`) and records a hash of the file.
- `public/scripts/inline-editor.js` loads only for you (cookie or `?edit`), turns
  just the changed blocks back into markdown and sends those ranges.
- `functions/api/edit/*` (Cloudflare Pages Functions) checks your sign-in, reads the
  file from GitHub, refuses if it changed since the page was built, patches the
  ranges with `src/lib/edit-patch.mjs` and commits.

## Adding content

### New blog post

Create `src/content/blog/YYYY-MM-DD-slug.md`:

```markdown
---
title: "Post title"
date: 2026-01-15
slug: "post-slug"
categories: ["Category"]
tags: []
---

Post content here.
```

### About and Now pages

Their text lives in `src/content/pages/about.md` and `src/content/pages/now.md`.
On Now, each `## Heading` starts a section; `updated:` in the frontmatter is the
"Updated" date shown under the title.

### New experiment

Edit `src/pages/experiments/index.astro` and add an entry to the `experiments` array.

## Subdomains for experiments

Each experiment lives on its own subdomain, configured in Cloudflare DNS:

| Subdomain | Target |
|-----------|--------|
| baby.ant.cat | CNAME → babyisago-ten.vercel.app |

Add new subdomains in Cloudflare Dashboard → ant.cat → DNS → Add record.
