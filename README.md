# ChuntFM content

Pages and announcements for chunt.org. The site's code is in [chuntfm/0.1.9](https://github.com/chuntfm/0.1.9).

## Layout

Each kind of document has its own folder.

    pages/           one page each
    announcements/   one announcement each

A document is either a single file or a folder:

    pages/about.md               a page without its own files
    pages/easycast/index.md      a page with its own files
    pages/easycast/style.css
    pages/easycast/setup.png

The file or folder name is the document's name. For pages it is also the web address, so `pages/easycast/` becomes chunt.org/easycast/. Use lowercase letters, numbers and hyphens.

## Header

Every document starts with a YAML header between two `---` lines, followed by the text in Markdown. The fields below are the ones the site knows. Any other field is allowed and kept as is.

Fields for every document type:

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Title of the document |
| `css` | no | List of CSS files to load where the document is shown |
| `js` | no | List of JS files to load where the document is shown |

`css` and `js` paths are relative to the document's folder, so they need the folder form.

### Pages

| Field | Required | Meaning |
|---|---|---|
| `description` | no | Short summary for search engines and link previews |

```markdown
---
title: How to broadcast with EasyCast
description: Set up EasyCast and go live on ChuntFM.
css: [style.css]
---

Text in Markdown. Images sit next to the file: ![EasyCast settings](setup.png)
```

### Announcements

Name announcements by their start date, `YYYY-MM-DD-short-name.md`, so the folder sorts by date.

| Field | Required | Meaning |
|---|---|---|
| `from` | yes | When it starts showing, in UTC |
| `until` | no | When it stops showing, in UTC. Without it, it shows until the file is removed |
| `link` | no | A page on chunt.org (`/easycast/`) or a full URL |

```markdown
---
title: New guide on broadcasting with EasyCast
from: 2026-11-20T00:00:00Z
until: 2026-12-04T00:00:00Z
link: /easycast/
---

One or two sentences, or nothing.
```

Times are UTC and written like the example, ending in `Z`.

## Going live

Not connected to chunt.org yet. How content gets there (site build, API, or both) is still open.
