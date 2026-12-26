---
title: Webhook 通知说明
description: 订阅事件，请求的内容和格式，重试规则，以及怎样确认请求来自自己的服务器。
---

影片入库、有人播放或备份失败时，FYMS 向指定的地址发送 POST 请求。订阅在管理后台的「系统 → 服务设置 → Webhook → 出站通知」中创建，也可以用 API 创建，需要管理员权限。

## 事件

| 事件 | 发送时间 |
| --- | --- |
| `library.new` | 新影片或新的单集入库 |
| `library.deleted` | 影片从媒体库移除 |
| `playback.start`、`playback.pause`、`playback.unpause`、`playback.stop` | 开始播放、暂停、继续、停止影片 |
| `item.markplayed`、`item.markunplayed` | 用户标记已看或未看 |
| `item.rate` | 用户收藏或取消收藏 |
| `system.backupproblem` | 备份失败，或者太久没有成功 |
| `system.notificationtest` | 点击了「测试」 |

没有选择事件时，默认订阅 `library.new` 和 `library.deleted`。播放歌曲不发送通知。

## 请求内容

请求内容是 JSON，格式与 Emby 的通知相同：

```json
{
  "Title": "New media added",
  "Date": "2026-12-26T12:03:41.0000000Z",
  "Event": "library.new",
  "Server": { "Name": "FYMS", "Id": "9d2f6c1a4b7e4f0a8c3d5e6f7a8b9c0d", "Version": "1.11.0" },
  "Item": { "Id": "e47b9a20-51c6-4d3f-8a7e-06b2d9f4c813", "Name": "盐湖校音日", "Type": "Movie", "ProductionYear": 2025 }
}
```

播放事件另外带有 `User`、`Session` 和 `PlaybackInfo`。`library.deleted` 的 `Item` 里有服务器上的文件路径，转发到别处之前先去掉。

## 重试

返回 2xx 表示已经收到。其他状态码、超时和连接失败会在 2 秒、4 秒、8 秒后各重试一次，4 次都失败后放弃。同一个事件可能送达两次，收到后先记下再处理。FYMS 重启时，还没有送出的通知会丢失。

## 确认来源

目前请求里没有签名。在地址里放一段随机文字，收到请求时核对它，并使用 HTTPS：

```text
https://hooks.example.com/fyms?key=<32 位以上的随机文字>
```

能读取订阅列表的管理员可以看到这个地址。文字泄露后，更换并修改订阅。
