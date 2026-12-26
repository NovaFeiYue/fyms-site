---
title: Connect a third-party video player
description: Connect Infuse, Yamby and other Emby players to FYMS, with connection settings, test results and troubleshooting.
---

Players that support Emby servers connect to FYMS directly. You don’t need a plugin or any other service.

## Connection settings

Add a server in your player and fill it in as follows:

| Item | Value |
| --- | --- |
| Server type | Emby |
| Address | The address you use to open FYMS in a browser, such as `https://fyms.example.com`. Don’t add `/web` or any other path |
| Port | 443 for an HTTPS domain, or 8961 for direct access on your local network |
| Username and password | Your FYMS username and password |

Library order, favorites and watch progress in the player match the website.

By default, only the host itself can reach FYMS. Set up [local network or internet access](../../start/remote/) before you connect from other devices.

## Tested players

| Player | Platform | Result |
| --- | --- | --- |
| Infuse | iOS, macOS, tvOS | Plays video. Doesn’t support music |
| Yamby | Android | Plays video and music, with lyrics |
| Official Emby web app, `app.emby.media` | Browser | Sign-in, video and music work |

Other Emby players haven’t been tested individually. FYMS implements the parts of the Emby API needed for browsing, search, playback, subtitles and progress. It doesn’t support Emby plugins, live TV or video transcoding.

For music, we recommend a dedicated app. See [Connecting music apps](../music-apps/).

## Direct play

Video is sent to the player in its original format with no loss in quality. Whether it plays depends on which video and audio formats the device supports.

If an STRM file contains a URL, the player reads from that address directly, not through FYMS. The device must be able to reach it.

## Troubleshooting connections

| Problem | Fix |
| --- | --- |
| Can’t connect to the server | Open the FYMS address in a browser on the same device. If that fails too, check your network and reverse proxy |
| Too many sign-in attempts | Sign-in is blocked for a while after 10 failed attempts in 15 minutes. Wait, or ask an administrator to select **Unlock** under **Access & security → Security log → Sign-in limits** |
| A library is missing | Check the user’s [library access](../users/#library-access) and the switches under **Display & order** |
| New titles are missing | Refresh or resync the library in the player. Some players cache the list |
