---
title: 配置参考
description: 环境变量、数据存在哪里、健康检查、多台机器。
---

平时要改的都在后台里。这里是写在 `docker-compose.yml` 里的。

## 数据在哪里

| 位置 | 里面是什么 |
| --- | --- |
| `./data` | 日志、缓存、下载的海报、本地备份、插件的加密密钥 |
| `pgdata` 卷 | 数据库 |
| `redisdata` 卷 | 缓存 |
| 媒体目录 | 你的文件，默认只读 |

`docker compose down` 不会动这些。`docker compose down -v` 会把数据库一起删掉。

`.env` 里的数据库密码只在第一次启动时写进数据库，以后只改 `.env` 会连不上。

## 环境变量

加在 `fyms` 服务的 `environment` 里，改完运行 `docker compose up -d --wait`。

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `FYMS_MEDIA_ROOTS` | `/mnt` | 允许当作媒体目录的位置，几个用逗号隔开。媒体挂到容器里别的地方时要一起改 |
| `SERVER_NAME` | `FYMS` | 播放器里看到的服务器名字，后台「品牌」里也能改 |
| `IMAGE_MEMORY_CACHE_MB` | `128` | 海报缩略图用多少内存缓存，0 是不用 |
| `DB_POOL_MAX` | `40` | 最多开几个数据库连接 |
| `FYMS_CONSOLE_LOG_LEVEL` | `warn` | `docker compose logs` 里显示到哪一级 |
| `FYMS_FILE_LOG_LEVEL` | `info` | 日志文件记到哪一级，排查问题时改成 `debug` |
| `FYMS_TRUSTED_PROXIES` | 空 | 信任的反向代理。后台「真实 IP」里也能设，那里的优先 |
| `FYMS_PLUGIN_SECRET_KEY` | 自动生成 | 加密插件密钥用，至少 32 个字符。不设时存在 `data/plugin-secret.key` |
| `FYMS_PLUGINS` | 空 | 写成 `off` 时插件都不运行，只用来排查问题 |

用自己的 PostgreSQL 和 Redis 时，改 `DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`REDIS_HOST` 这几项。`docker-compose.yml` 最后有一段例子。

## 媒体目录要能写

默认只读，FYMS 找来的海报和资料存在自己的数据目录里。想让它写回影片文件夹，把挂载最后的 `:ro` 去掉，文件夹要让用户编号 1000 能写，再到「元数据 → 刮削配置」把「保存位置」改成「媒体目录」或「两处都保存」。

## 几个媒体目录

在 `volumes` 里多写几行，都放到 `/mnt` 下面，就不用改别的：

```yaml
    volumes:
      - ./data:/app/data
      - /srv/media:/mnt/media:ro
      - /srv/disk2:/mnt/disk2:ro
```

## 健康检查

镜像自带，`docker ps` 里能看到 `healthy`。监控程序可以访问 `/System/Ping`，不用登录，正常时返回 200。它只说明程序在运行，不代表数据库正常。

## 几台机器一起用

可以一台主节点，其余只负责播放，共用同一个数据库、Redis 和媒体路径。`docker-compose.yml` 里注释掉的「双活节点」是要设的几项。所有机器的 `FYMS_PLUGIN_SECRET_KEY` 和 `FYMS_CLUSTER_SECRET` 要一样，升级也要一起升。
