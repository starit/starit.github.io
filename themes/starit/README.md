# Starit

The Hexo theme for [starit.me](https://starit.me).

- Clean and quiet: home hero with an orbiting planet (the only animation, off for reduced motion), § headings, ∎ at the end of posts, archive timeline
- Light and dark follow the system setting
- JetBrains Mono throughout (loaded from jsDelivr), no scripts
- Tag and category pages reuse the archive layout

## Options

Set in `_config.starit.yml` at the site root:

| Key                | Purpose                                              |
| ------------------ | ---------------------------------------------------- |
| `favicon`          | Path to the favicon                                  |
| `avatar`           | Image shown next to the site name                    |
| `menu`             | Navigation links, `Label: /path`                     |
| `copyright`        | Text after the year in the footer                    |
| `license`          | Note under each post (HTML), optional                |
| `notes.category`   | Category listed on the notes page (default `notes`)  |
| `notes.disclosure` | Note shown on top of posts with `ai_assisted: true`  |

The masthead shows `author` and `subtitle` from `_config.yml`.

## Section layouts

- `layout: builds`: lists products from `source/_data/builds.yml`
  (fields: `name`, `description`, `url`, `repo`, `tools`, `status`, `date`).
- `layout: notes`: lists every post in the `notes.category` category.

Posts with `ai_assisted: true` get a "written with AI" label on the home
page and in the post header. `hexo new note "Title"` creates one.
