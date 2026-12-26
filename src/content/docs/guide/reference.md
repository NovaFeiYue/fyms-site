---
title: 配置参考
description: 数据存储位置、环境变量、媒体目录挂载和写入权限、外部数据库、健康检查和多节点部署。
---

日常设置都在管理后台中修改，只有以下内容要编辑 `docker-compose.yml`。修改后运行 `docker compose up -d --wait` 生效。

## 数据存储位置

| 位置 | 内容 |
| --- | --- |
| `./data` | 日志、图片缓存、下载的海报、本地备份，以及用于加密插件密钥的 `plugin-secret.key` |
| 数据卷 `pgdata` | PostgreSQL 数据库，包括账号、设置、媒体库和观看记录 |
| 数据卷 `redisdata` | Redis 数据 |
| 媒体目录 | 影片和音乐文件，默认只读挂载 |

`docker compose down` 不会删除这些数据，`docker compose down -v` 会删除两个数据卷。

`.env` 中的数据库密码只在首次启动时写入数据库。以后只修改 `.env` 不会改变数据库中的密码，FYMS 会因为密码不一致而无法连接。

## 环境变量

添加到 `fyms` 服务的 `environment` 中。

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `FYMS_MEDIA_ROOTS` | `/mnt` | 允许添加为媒体库的容器目录，多个目录用逗号分隔 |
| `SERVER_NAME` | `FYMS` | 播放器中显示的服务器名称。「系统 → 服务设置 → 品牌」中也能修改 |
| `FYMS_TRUSTED_PROXIES` | 空 | 可信的反向代理。「访问限额 → 真实 IP」中也有这项设置，后台的设置优先 |
| `IMAGE_MEMORY_CACHE_MB` | `128` | 缩略图使用的内存缓存，单位 MB，0 表示不使用 |
| `IMAGE_CACHE_MAX_GB` | `5` | 图片磁盘缓存的上限，单位 GB |
| `DB_POOL_MAX` | `40` | 数据库连接数上限 |
| `FYMS_CONSOLE_LOG_LEVEL` | `warn` | `docker compose logs` 中显示的日志级别 |
| `FYMS_FILE_LOG_LEVEL` | `info` | 日志文件的级别，排查问题时改为 `debug` |
| `FYMS_PLUGIN_SECRET_KEY` | 自动生成 | 用于加密插件密钥，至少 32 个字符。未设置时保存在 `data/plugin-secret.key` 中 |
| `FYMS_PLUGINS` | 空 | 设为 `off` 时停止运行所有插件，仅用于排查问题 |

## 挂载多个媒体目录

在 `fyms` 服务的 `volumes` 中为每个目录添加一行。挂载到容器的 `/mnt` 下面时，不用修改其他设置：

```yaml
    volumes:
      - ./data:/app/data
      - /srv/media:/mnt/media:ro
      - /srv/disk2:/mnt/disk2:ro
```

如果挂载到 `/mnt` 以外的位置，要同时把该位置添加到 `FYMS_MEDIA_ROOTS`。

rclone 等网盘应当先在主机上完成挂载，再启动 FYMS 容器。如果网盘在容器启动之后才挂载，容器中看到的可能是空文件夹，运行 `docker compose restart fyms` 重新加载。

## 允许写入媒体目录

媒体目录默认只读，刮削到的海报和元数据保存在 `./data` 中。如果希望把 NFO 和图片写入影片所在的文件夹，供其他媒体服务器使用：

1. 删除 `docker-compose.yml` 中该挂载末尾的 `:ro`。
2. 确认 UID 为 1000 的用户对媒体目录有写入权限。
3. 重新创建容器，然后在「元数据 → 刮削配置」中把「保存位置」改为「媒体目录」或「两处都保存」。

## 使用外部 PostgreSQL 和 Redis

修改 `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD`、`REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`，然后删除 `db` 和 `redis` 服务，以及 `fyms` 服务的 `depends_on` 中对应的部分。`docker-compose.yml` 末尾的注释中有一个使用外部数据库的示例。

## 健康检查

镜像内置了健康检查，运行 `docker compose ps` 查看结果。外部监控程序请求 `/System/Ping`，这个接口不需要登录，正常时返回 200。

这个接口只检查 FYMS 进程是否响应，不检查数据库和媒体目录。

## 多节点部署

FYMS 支持一个主节点和多个边缘节点。主节点负责扫描、刮削和其他后台任务，边缘节点负责播放。只有一台主机时不用设置。

| 变量 | 说明 |
| --- | --- |
| `FYMS_NODE_ROLE` | 主节点为 `primary`，边缘节点为 `edge` |
| `FYMS_NODE_ID` | 每个节点使用不同的名称 |
| `FYMS_PRIMARY_URL` | 在边缘节点上填写主节点的地址 |
| `FYMS_CLUSTER_SECRET` | 节点之间通信的密钥，至少 32 字节，所有节点相同 |
| `FYMS_PLUGIN_SECRET_KEY` | 至少 32 个字符，所有节点相同 |

所有节点必须连接同一个数据库和 Redis，媒体目录在容器中的路径也必须相同。升级时，所有节点要升级到同一个版本。
