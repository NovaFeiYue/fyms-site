---
title: Webhook 通知說明
description: 訂閱事件，請求的內容和格式，重試規則，以及怎樣確認請求來自自己的伺服器。
---

影片入庫、有人播放或備份失敗時，FYMS 向指定的網址傳送 POST 請求。訂閱在管理後台的「系統 → 服務設定 → Webhook → 對外通知」中建立，也可以用 API 建立，需要管理員權限。

## 事件

| 事件 | 傳送時間 |
| --- | --- |
| `library.new` | 新影片或新的單集入庫 |
| `library.deleted` | 影片從媒體庫移除 |
| `playback.start`、`playback.pause`、`playback.unpause`、`playback.stop` | 開始播放、暫停、繼續、停止影片 |
| `item.markplayed`、`item.markunplayed` | 使用者標記已看或未看 |
| `item.rate` | 使用者收藏或取消收藏 |
| `system.backupproblem` | 備份失敗，或者太久沒有成功 |
| `system.notificationtest` | 點選了「測試」 |

沒有選擇事件時，預設訂閱 `library.new` 和 `library.deleted`。播放歌曲不傳送通知。

## 請求內容

請求內容是 JSON，格式與 Emby 的通知相同：

```json
{
  "Title": "New media added",
  "Date": "2026-12-26T12:03:41.0000000Z",
  "Event": "library.new",
  "Server": { "Name": "FYMS", "Id": "9d2f6c1a4b7e4f0a8c3d5e6f7a8b9c0d", "Version": "1.11.0" },
  "Item": { "Id": "e47b9a20-51c6-4d3f-8a7e-06b2d9f4c813", "Name": "鹽湖校音日", "Type": "Movie", "ProductionYear": 2025 }
}
```

播放事件另外帶有 `User`、`Session` 和 `PlaybackInfo`。`library.deleted` 的 `Item` 裡有伺服器上的檔案路徑，轉送到別處之前先去掉。

## 重試

回傳 2xx 表示已經收到。其他狀態碼、逾時和連線失敗會在 2 秒、4 秒、8 秒後各重試一次，4 次都失敗後放棄。同一個事件可能送達兩次，收到後先記下再處理。FYMS 重新啟動時，還沒有送出的通知會遺失。

## 確認來源

目前請求裡沒有簽章。在網址裡放一段隨機文字，收到請求時核對它，並使用 HTTPS：

```text
https://hooks.example.com/fyms?key=<32 位以上的隨機文字>
```

能讀取訂閱清單的管理員可以看到這個網址。文字外洩後，更換並變更訂閱。
