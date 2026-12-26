---
title: Versions and compatibility
description: Which endpoints stay stable, which may change, and how to tell what a server supports.
---

The API has no version number of its own; it follows the FYMS version. Every endpoint in the API reference shows where it comes from, and some are marked experimental.

| Marked as | Will it change? |
| --- | --- |
| Emby-, OpenSubsonic- or Navidrome-compatible | It follows the original protocol and won’t become incompatible |
| FYMS only | Fields and parameters may be added. Removals and renames are announced in the changelog first |
| Experimental | It can change in any version |
| Not in the API reference | Internal. It can change or disappear at any time |

## Build a client that lasts

- Ignore fields you don’t know. Don’t fail when a new one appears.
- If an optional field is missing, hide the feature that needs it.
- Decide by what the server returns, not by comparing versions. FYMS reports a compatibility version to some Emby clients.

## Recognize FYMS

`GET /System/Info/Public` needs no sign-in. `Id` identifies the server and stays the same when its address changes. Administrators can change `ServerName`, so don’t use it to tell whether a server is FYMS.
