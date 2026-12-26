---
title: API 快速开始
description: 用 curl 登录 FYMS，发出第一个请求，并了解 API 包含哪些部分。
---

FYMS（FeiYue Media Server）的 API 供第三方播放器和自动化脚本使用。影视、播放和用户部分兼容 Emby，已经支持 Emby 的客户端大多不用修改。音乐部分另外提供 OpenSubsonic 和 FYMS 自有的接口。

所有接口的参数、返回内容和示例在 [API 参考](reference/)中，那里也可以连接自己的服务器试用。

## 登录

下面的命令需要 curl 和 jq，在 Bash 中运行。服务器地址包含协议和端口，例如 `https://fyms.example.com`，末尾不加斜杠。密码输入时不显示。

```bash
read -rp 'FYMS: ' FYMS
read -rp 'User: ' NAME
read -rsp 'Password: ' PASS
TOKEN=$(curl -fsS "$FYMS/Users/AuthenticateByName" \
  -H 'Authorization: Emby Client="My Script", Device="Laptop", DeviceId="my-script-1", Version="1.0"' \
  -H 'Content-Type: application/json' \
  -d "$(jq -n --arg u "$NAME" --arg p "$PASS" '{Username: $u, Pw: $p}')" | jq -r .AccessToken)
```

`DeviceId` 是这台设备的编号，每次安装生成一次，之后保持不变。

## 发出第一个请求

把令牌放在 `X-Emby-Token` 请求头里，取得用户编号，再列出 5 部电影：

```bash
ME=$(curl -fsS "$FYMS/Users/Me" -H "X-Emby-Token: $TOKEN" | jq -r .Id)
curl -fsS "$FYMS/Users/$ME/Items?Recursive=true&IncludeItemTypes=Movie&Limit=5" \
  -H "X-Emby-Token: $TOKEN" | jq -r '.Items[].Name'
```

只需要判断服务器是否在线、是什么版本时，不用登录：

```bash
curl -fsS "$FYMS/System/Info/Public" | jq '{ServerName, Version}'
```

## 选择接口

| 要做什么 | 使用 |
| --- | --- |
| 影视播放器 | 媒体库、播放、字幕、播放记录和收藏，都兼容 Emby |
| 已经支持 Subsonic 的音乐 App | OpenSubsonic |
| 需要榜单、逐字歌词、歌单导入的音乐 App | 音乐（FYMS 自有，属于实验接口） |
| 注册用户、触发扫描、读取统计的脚本 | 用户管理、扫描、会话和统计，使用 [API 密钥](auth/#api-密钥) |
| 有新片或有人播放时收到消息 | [Webhook 通知](webhooks/) |
