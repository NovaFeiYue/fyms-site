---
title: API quick start
description: Sign in to FYMS with curl, send your first request, and see what the API covers.
---

The FYMS (FeiYue Media Server) API is for third-party players and automation scripts. Movies, TV, playback and users are Emby-compatible, so most clients that already support Emby need no changes. Music is also available through OpenSubsonic and FYMS’s own endpoints.

Parameters, responses and examples for every endpoint are in the [API reference](reference/), where you can also connect your own server and try requests.

## Sign in

These commands need curl and jq, and run in Bash. Enter the server address with its scheme and port, such as `https://fyms.example.com`, without a trailing slash. The password isn’t shown as you type.

```bash
read -rp 'FYMS: ' FYMS
read -rp 'User: ' NAME
read -rsp 'Password: ' PASS
TOKEN=$(curl -fsS "$FYMS/Users/AuthenticateByName" \
  -H 'Authorization: Emby Client="My Script", Device="Laptop", DeviceId="my-script-1", Version="1.0"' \
  -H 'Content-Type: application/json' \
  -d "$(jq -n --arg u "$NAME" --arg p "$PASS" '{Username: $u, Pw: $p}')" | jq -r .AccessToken)
```

`DeviceId` identifies this device. Generate it once per installation and keep it.

## Send your first request

Send the token in the `X-Emby-Token` header. Get the user ID, then list five movies:

```bash
ME=$(curl -fsS "$FYMS/Users/Me" -H "X-Emby-Token: $TOKEN" | jq -r .Id)
curl -fsS "$FYMS/Users/$ME/Items?Recursive=true&IncludeItemTypes=Movie&Limit=5" \
  -H "X-Emby-Token: $TOKEN" | jq -r '.Items[].Name'
```

To check that a server is up and which version it runs, you don’t need to sign in:

```bash
curl -fsS "$FYMS/System/Info/Public" | jq '{ServerName, Version}'
```

## Choose an API

| What you’re building | Use |
| --- | --- |
| A movie and TV player | Libraries, playback, subtitles, watch state and favorites, all Emby-compatible |
| A music app that already supports Subsonic | OpenSubsonic |
| A music app with charts, word-by-word lyrics or playlist import | Music (FYMS only, experimental) |
| Scripts that create users, trigger scans or read statistics | User management, scanning, sessions and statistics, with an [API key](auth/#api-keys) |
| Alerts for new titles or playback | [Webhook notifications](webhooks/) |
