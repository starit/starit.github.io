# Starit

The Hexo theme for [starit.me](https://starit.me).

- Clean and quiet. Gold marks only three things: the orbiting star on the home
  page (the only animation, off for reduced motion), § before headings and ∎ at
  the end of posts. Otherwise it marks the current page and keyboard focus.
- Light and dark follow the system setting
- JetBrains Mono throughout (loaded from jsDelivr). The only script is the optional WebMCP client
- Tag and category pages reuse the archive layout

## Options

Set in `_config.starit.yml` at the site root:

| Key              | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| `favicon`        | Path to the favicon                                  |
| `avatar`         | Image shown next to the site name                    |
| `menu`           | Navigation links, `Label: /path`                     |
| `license`        | Shown in the footer after the copyright (HTML), optional |
| `notes.category` | Category listed on the notes page (default `notes`)  |
| `webmcp`         | See [WebMCP](#webmcp)                                |

The masthead shows `author` and `subtitle` from `_config.yml`.

## Section layouts

- `layout: builds`: lists products from `source/_data/builds.yml`
  (fields: `name`, `description`, `url`, `repo`, `tools`, `status`, `date`).
- `layout: notes`: lists every post in the `notes.category` category.

Posts with `ai_assisted: true` get a "written with AI" label on the home
page and in the post header. `hexo new note "Title"` creates one.

## WebMCP

With `webmcp.enable: true` in `_config.starit.yml`, every page registers read-only
[WebMCP](https://developer.chrome.com/docs/ai/webmcp) tools on `document.modelContext`,
so AI agents in the browser can use the site without scraping it:

| Tool | What it returns |
| --- | --- |
| `get_site_info` | Site title, author, description and the standalone pages |
| `list_posts` | Posts, newest first; filter by `query`, `tag`, `category`, `limit` |
| `read_page` | Full text of a page on this site by `path` (same origin only) |
| `list_builds` | The entries of `source/_data/builds.yml` |

The data comes from `/webmcp.json`, built by `scripts/webmcp.js`. The client script is
`source/js/webmcp.js`; it does nothing in browsers without WebMCP.
