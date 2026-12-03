# ChuntFM content

Pages and announcements for chunt.org. The site's code is in [chuntfm/0.1.9](https://github.com/chuntfm/0.1.9).

## Layout

Each kind of document has its own folder.

    pages/           pages, in folders that follow the web addresses
    announcements/   one announcement each

### Pages

| In this repository | Address | What it is |
|---|---|---|
| `pages/about.md` | chunt.org/about/ | A page |
| `pages/izicast/index.md` and its files | chunt.org/izicast/ | A page with its own files |
| `pages/guides/_index.md` | chunt.org/guides/ | A category page |
| `pages/guides/setup.md` | chunt.org/guides/setup/ | A subpage |
| `pages/guides/izicast/index.md` | chunt.org/guides/izicast/ | A subpage with its own files |
| `pages/guides/streaming/_index.md` | chunt.org/guides/streaming/ | A category inside a category |

- A page is a `.md` file. When it needs its own files (CSS, JS, images, also in subfolders), it becomes a folder with `index.md` and the files next to it. Such a folder holds one page only.
- A folder with `_index.md` is a category. `_index.md` is the category's own page, and every other `.md` file and page folder in it is a subpage. Categories can hold categories.
- Files next to `_index.md` belong to the category page, and its subpages can use them too.
- Names use lowercase letters, numbers and hyphens. `pages/` itself holds only `.md` files and folders.

## Writing a page

A page starts with an optional YAML header between two `---` lines, followed by the text in Markdown.

```markdown
---
description: Set up iziCast and go live on ChuntFM.
menu: iziCast
css: [style.css]
---

# How to broadcast with iziCast

A short intro, shown next to the title.

## 1. Install

Text of this step. Images sit next to the file: ![iziCast settings](setup.png)

### Older versions

A smaller heading stays inside the text of its step.

## 2. Go live

Text of the next step.
```

The headings shape the page:

- `#` is the page title, shown in bold capitals in the left column of the first row, with the intro next to it. It has to be the first line of the text, and a page has only one. Without a `#`, the page shows the header's `title` instead.
- Each `##` starts a new row, with its heading in the left column in capitals. Text before the first `##` is the intro.
- `###` and smaller headings stay inside the text of their row.

The text follows CommonMark, the standard GitHub's preview is built on, with tables and ~~strikethrough~~. Raw HTML is allowed. Relative links and images are relative to the folder the `.md` file sits in.

#### Page JavaScript

The site keeps the stream playing by swapping pages in place instead of loading them fresh. A page's `js` files therefore run every time the page is shown, also when someone comes back to it, and the browser never starts over between pages. A script should undo what it set up (timers, listeners on `window` or `document`) when the page is left:

```js
var timer = setInterval(tick, 1000);
window.addEventListener("chunt:page-leave", function leave() {
    clearInterval(timer);
    window.removeEventListener("chunt:page-leave", leave);
});
```

A page's `css` files apply only while the page is shown.

## Header reference

Every field is optional. A page that needs none of them can leave the header out. Any field not listed here is allowed and ignored, so a misspelled field (`noindx: true`) does nothing. Check the spelling.

| Field | Where | Value | Default | What it does |
|---|---|---|---|---|
| `title` | any document | text | the `#` heading | Title in the browser tab and search results. Needed when the page has no `#` heading |
| `description` | pages | text | none | Short summary for search engines and link previews |
| `published` | any document | `true` / `false` | `true` | `false` makes it a draft: not on the site and not checked |
| `menu` | pages | `true` / a word | not in the menu | Puts the page on the menu record (its own ring, right outside Schedule and Archive) and in the menu's list view. `true` uses the page title, a word (`menu: iziCast`) is shown instead. Shown in capitals |
| `listed` | pages | `true` / `false` | `true` | `false` leaves the page out of its category's page list. It doesn't affect the menu or search engines |
| `noindex` | pages | `true` / `false` | `false` | `true` asks search engines not to index the page and leaves it out of the sitemap |
| `from` | pages | UTC time | none | The page exists from this time on |
| `until` | pages | UTC time | none | The page disappears at this time |
| `weight` | pages | number | `0` | Orders the menu and category lists, lowest first. Same weight goes by address |
| `show_subpages` | category `_index.md` only | `true` / `false` | `false` | `true` adds a last row listing the category's pages with their titles and descriptions |
| `redirect_from` | pages | address or list | none | Old addresses (`old-guide`, `/guides/old/`) that forward to this page |
| `css` | any document | file or list | none | CSS files to load where the document is shown, relative to its folder |
| `js` | any document | file or list | none | JS files to run where the document is shown, relative to its folder |
| `tags` | any document | name or list | none | Kept, not shown on the site yet |
| `link` | announcements | address or URL | none | Where the announcement points, a page on chunt.org (`/izicast/`) or a full URL |

Times are UTC, written like `2026-12-01T18:00:00Z`. A date alone (`2026-12-01`) means midnight UTC.

### How fields work together

- `published`, `listed`, `noindex`, `from` and `until` in a category's `_index.md` apply to everything inside it. A subpage can be more hidden than its category, never less: a draft category hides all its subpages, `noindex: true` on a category covers its subpages even if they say `noindex: false`, and a subpage's dates only count where they overlap with the category's dates.
- `menu` works on its own. A page can be in the menu while `listed: false` keeps it out of its category's list, and a `noindex` page can be in the menu too. Drafts and pages outside their dates never show up anywhere.
- `show_subpages` lists only the category's direct subpages that are built and listed, ordered by `weight` and then address.
- `css` and `js` need a folder for the files. A page directly in `pages/` uses the folder form (`pages/name/index.md`), a subpage in a category can use the category's files.
- `title` and the `#` heading: the page shows the `#` heading, the browser tab uses `title` if there is one. With only one of them, it is used for both.

### Common setups

| Goal | Header |
|---|---|
| A normal page | nothing |
| In the menu | `menu: true` (or `menu: Word`) |
| In the menu, but not in its category's list | `menu: true` and `listed: false` |
| Out of Google and the sitemap | `noindex: true` |
| Only for people who have the link | `listed: false` and `noindex: true` |
| A draft | `published: false` |
| Only for a while | `from:` and/or `until:` |
| A whole category hidden or scheduled | the same fields in its `_index.md` |
| A page that moved | `redirect_from: old-name` at its new place |

### What stops the rebuild

If one of these happens, the rebuild stops with a message naming the file, and chunt.org keeps the previous version. The message is in the failed run under Actions in [chuntfm/0.1.9](https://github.com/chuntfm/0.1.9/actions). Drafts are never checked.

- The YAML header is broken or has no closing `---`. Text with a colon in it needs quotes.
- The page has neither a `#` first line nor a `title`, has a second `#` heading, or a `#` that is not the first line.
- A name uses anything but lowercase letters, numbers and hyphens, or is taken by the site (`archive`, `static`).
- An address is used twice, for example `about.md` next to an `about/` folder.
- A folder has both `index.md` and `_index.md`, or neither. A page folder (`index.md`) holds another `.md` file. `pages/` holds a file that is not `.md`.
- `published`, `listed`, `noindex` or `show_subpages` is not `true` or `false`. `show_subpages` is used outside a category's `_index.md`.
- `from` or `until` is not a time, or `until` is not after `from`.
- `menu` is empty or neither `true`, `false` nor a word. `weight` is not a number. `tags` are not names.
- A `css` or `js` file is missing, lies outside the page's folder, or is set on a page directly in `pages/`.
- A `redirect_from` address is not a valid address, or is already a page, a site page or another page's redirect.

### Search engines

`noindex: true` adds a noindex tag to the page. Search engines drop the page the next time they visit it, which can take days or weeks. The page has to stay reachable for that, so nothing should block it. The site has no robots.txt that blocks pages.

## Announcements

Name announcements by their start date, `YYYY-MM-DD-short-name.md`, so the folder sorts by date. `from` is required for announcements.

```markdown
---
title: New guide on broadcasting with iziCast
from: 2026-11-20T00:00:00Z
until: 2026-12-04T00:00:00Z
link: /izicast/
---

One or two sentences, or nothing.
```

Announcements are not shown on the site yet.

## Publishing

- Every push to `main` rebuilds chunt.org, which takes about two minutes.
- `from` and `until` take effect at the next rebuild of chunt.org. That is every night at 00:05 UTC, or right after any push. A page set to appear at 18:00 usually shows up at 00:05 the following night, unless something is pushed in between.
- This repository is public, so drafts and scheduled pages can be read on GitHub before they are on chunt.org.
