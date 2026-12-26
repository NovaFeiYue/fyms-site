---
title: API 快速開始
description: 用 curl 登入 FYMS，發出第一個請求，並了解 API 包含哪些部分。
---

FYMS（FeiYue Media Server）的 API 供第三方播放器和自動化指令碼使用。影視、播放和使用者部分相容 Emby，已經支援 Emby 的用戶端大多不用修改。音樂部分另外提供 OpenSubsonic 和 FYMS 自有的 API。

所有 API 的參數、回傳內容和範例在 [API 參考](reference/)中，那裡也可以連接自己的伺服器試用。

## 登入

下面的命令需要 curl 和 jq，在 Bash 中執行。伺服器網址包含協定和連接埠，例如 `https://fyms.example.com`，末尾不加斜線。密碼輸入時不顯示。

```bash
read -rp 'FYMS: ' FYMS
read -rp 'User: ' NAME
read -rsp 'Password: ' PASS
TOKEN=$(curl -fsS "$FYMS/Users/AuthenticateByName" \
  -H 'Authorization: Emby Client="My Script", Device="Laptop", DeviceId="my-script-1", Version="1.0"' \
  -H 'Content-Type: application/json' \
  -d "$(jq -n --arg u "$NAME" --arg p "$PASS" '{Username: $u, Pw: $p}')" | jq -r .AccessToken)
```

`DeviceId` 是這台裝置的編號，每次安裝產生一次，之後保持不變。

## 發出第一個請求

把權杖放在 `X-Emby-Token` 請求標頭裡，取得使用者編號，再列出 5 部電影：

```bash
ME=$(curl -fsS "$FYMS/Users/Me" -H "X-Emby-Token: $TOKEN" | jq -r .Id)
curl -fsS "$FYMS/Users/$ME/Items?Recursive=true&IncludeItemTypes=Movie&Limit=5" \
  -H "X-Emby-Token: $TOKEN" | jq -r '.Items[].Name'
```

只需要判斷伺服器是否在線、是什麼版本時，不用登入：

```bash
curl -fsS "$FYMS/System/Info/Public" | jq '{ServerName, Version}'
```

## 選擇 API

| 要做什麼 | 使用 |
| --- | --- |
| 影視播放器 | 媒體庫、播放、字幕、播放紀錄和收藏，都相容 Emby |
| 已經支援 Subsonic 的音樂 App | OpenSubsonic |
| 需要排行榜、逐字歌詞、播放清單匯入的音樂 App | 音樂（FYMS 自有，屬於實驗 API） |
| 註冊使用者、觸發掃描、讀取統計的指令碼 | 使用者管理、掃描、工作階段和統計，使用 [API 金鑰](auth/#api-金鑰) |
| 有新片或有人播放時收到訊息 | [Webhook 通知](webhooks/) |
