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

## Header

A document starts with a YAML header between two `---` lines, followed by the text in Markdown. The fields below are the ones the site knows. Any other field is allowed and kept as is. A page that needs none of them can leave the header out.

Fields for every document type:

| Field | Required | Meaning |
|---|---|---|
| `title` | yes, except pages that start with a `#` heading | Title of the document |
| `published` | no | `false` keeps it off the site (a draft) |
| `css` | no | List of CSS files to load where the document is shown |
| `js` | no | List of JS files to load where the document is shown |
| `tags` | no | A name or a list of names. Kept, not shown on the site yet |

Relative links, images, `css` and `js` are relative to the folder the `.md` file sits in. A page directly in `pages/` needs the folder form for `css` and `js`.

### Pages

| Field | Required | Meaning |
|---|---|---|
| `description` | no | Short summary for search engines and link previews |
| `listed` | no | `false` builds the page but leaves it out of listings and asks search engines not to index it. For pages shared by link |
| `from` | no | The page exists from this time on, in UTC |
| `until` | no | The page disappears at this time, in UTC |
| `redirect_from` | no | An old address or a list of them, such as `old-guide` or `/guides/old/`, that forward to this page |
| `menu` | no | `true` puts the page in the site menu under its title; a word (`menu: iziCast`) puts it there under that word. Only listed pages can be in the menu |
| `weight` | no | A number that orders pages in the menu and in category lists, lowest first. Pages with the same weight go by address |
| `show_subpages` | no | Only in a category's `_index.md`: `true` adds a last row listing the category's pages with their titles and descriptions |

Menu entries get their own ring on the menu record, right outside Schedule and Archive, in capitals, and their own column when the menu is shown as a list. When the ring gets crowded, its words shrink to fit, so short words read best.

```markdown
---
description: Set up iziCast and go live on ChuntFM.
css: [style.css]
redirect_from: izicast-guide
---

# How to broadcast with iziCast

A short intro, shown under the title.

## 1. Install

Text of this step. Images sit next to the file: ![iziCast settings](setup.png)

### Older versions

A smaller heading stays inside the text of its step.

## 2. Go live

Text of the next step.
```

The headings shape the page:

- `#` is the page title, shown in bold in the left column of the first row, with the intro next to it. It has to be the first line of the text, and a page has only one. The browser tab uses the header's `title` if there is one, otherwise this heading. Without a `#`, the page shows the header's `title` instead.
- Each `##` starts a new row, with its heading in the left column in capitals. Text before the first `##` is the intro under the title.
- `###` and smaller headings stay inside the text of their row.

The text follows CommonMark, the standard GitHub's preview is built on, with tables and ~~strikethrough~~. Raw HTML is allowed.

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

### Announcements

Name announcements by their start date, `YYYY-MM-DD-short-name.md`, so the folder sorts by date.

| Field | Required | Meaning |
|---|---|---|
| `from` | yes | When it starts showing, in UTC |
| `until` | no | When it stops showing, in UTC. Without it, it shows until the file is removed |
| `link` | no | A page on chunt.org (`/izicast/`) or a full URL |

```markdown
---
title: New guide on broadcasting with iziCast
from: 2026-11-20T00:00:00Z
until: 2026-12-04T00:00:00Z
link: /izicast/
---

One or two sentences, or nothing.
```

Times are UTC and written like the example, ending in `Z`.

## Publishing

- `published`, `listed`, `from` and `until` in a category's `_index.md` apply to everything inside it. A subpage can be more hidden than its category, never less: a draft category hides all its subpages, and a subpage of an unlisted category stays unlisted.
- A draft (`published: false`) is not checked, so an unfinished page cannot break the site.
- Every push to `main` rebuilds chunt.org, which takes about two minutes. Every page except drafts is checked, also when its `from` lies in the future.
- `from` and `until` take effect at the next rebuild of chunt.org. That is every night at 00:05 UTC, or right after any push. A page set to appear at 18:00 usually shows up at 00:05 the following night, unless something is pushed in between.
- This repository is public, so drafts and scheduled pages can be read on GitHub before they are on chunt.org.
