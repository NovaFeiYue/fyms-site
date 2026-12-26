---
title: Changelog
description: New features, fixes and upgrade notes for each stable release of FYMS.
tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 2 }
---

For instructions, see [Upgrading and rolling back](../start/upgrade/). Back up the database before every upgrade.

## 1.10.0

Released December 23, 2026

### New features

- FYMS saves every user’s watch progress and play time before it stops for an update or restart.
- Read-only API keys for dashboards, statistics and similar tools. They can’t change data or read passwords, logs or backups. Existing keys aren’t affected.
- Admin shows the status of the search index and lets you switch back to the old search. New installations use the new search. Upgrades keep the previous setting.
- The image has a built-in health check, so `docker compose up -d --wait` returns only when FYMS is ready.

### Fixes

- One invalid progress record could prevent other users’ progress in the same batch from being saved.
- Unsaved progress was lost when the database connection dropped briefly.

### Upgrade notes

- During this upgrade it’s still the old version that stops, so anyone watching loses the last stretch of progress. From the next restart on, nothing is lost.
- With multiple nodes, upgrade all of them before you create read-only keys.
- Before you roll back to 1.9.0 or earlier, delete all read-only keys. Older versions treat them as administrator keys.

## 1.9.0

Released December 22, 2026

### New features

**Scraping**

- Set the source order separately for movies, TV shows and anime. If a source fails or is rate limited, FYMS uses the next one and retries later.
- Titles can be matched by alias, translated title or a TMDB ID in the folder name.
- Each source can have its own proxy.
- The scraping board shows the result for each title, the sources that were checked and why a title wasn’t matched.

**Libraries**

- Import filters keep titles out of the library by keyword.
- **Display & order** has been redesigned. Local, virtual and online libraries are sorted together, and dragging works on phones.
- Name versions of a movie as `folder name - version name`.

**Home, search and online media**

- Continue watching and favorites on the home page combine local and online titles.
- Two-character searches also find online titles.
- Add online sites with rules and create libraries by category.

### Performance

Paging, the home page and search are faster with large libraries.

### Fixes

- Other movies in the same folder could be treated as versions of a movie and deleted along with it.
- Importing TV shows could stall when many scan threads were in use.
- Renamed versions weren’t updated in players.

### Upgrade notes

- The first start runs 31 database updates and takes longer than usual. The website is unavailable until they finish. Don’t force the container to stop.
- `/System/Info` now requires sign-in. Monitoring tools should use `/System/Ping` instead.
- If you never set the source order, the default order, which includes Douban, is used.

Changes in earlier versions aren’t listed.
