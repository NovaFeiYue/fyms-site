---
title: Moving from Emby
description: Import users and passwords from Emby and keep using your NFO files and images.
---

You can import usernames and passwords from Emby, and FYMS uses the NFO files and images already in your media folders. Watch history, favorites and playlists can’t be imported.

Both servers can run at the same time on the same media folders. FYMS mounts them read-only by default, so it doesn’t affect Emby. Shut Emby down when you’re happy with the result.

## Import users

1. Find `users.db` in the `data` directory of your Emby server and copy it to your computer.
2. Go to **System → Maintenance → Emby user migration**, select **Choose file** and pick `users.db`.
3. Check the list of users, then choose a permission template and whether they can open all libraries. This applies to everyone in the import. You can change individual users later.
4. Confirm, then select **Start migration**. When it’s done, you’ll see how many users were imported and skipped.

Imported users sign in with their Emby password. If FYMS already has a user with the same name, that user is skipped and their password and permissions don’t change.

## Add your libraries

[Add libraries](../libraries/#add-a-library) in FYMS that point to the same folders as in Emby. NFO files and images that Emby saved next to your videos are used as they are, and you don’t need to scrape again.

If Emby kept metadata in its own data directory, those files aren’t in your media folders. In that case, [turn on automatic scraping](../metadata/#turn-on-automatic-scraping).

## Connect your players

Add a new Emby server in your player and enter the address of FYMS. See [Third-party players](../clients/).
