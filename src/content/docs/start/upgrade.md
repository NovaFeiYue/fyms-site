---
title: 升级和退回
description: 升级前先备份，出了问题能退回原来的版本。
---

后台「系统 → 维护 → 检查更新」会告诉你有没有新版本。它只看，不会自己装，升级要在部署 FYMS 的机器上做。

先看[更新日志](../../changelog/)里那一版有没有要留意的地方。

## 先备份

在 `fyms` 目录里运行，把数据库存成一个文件：

```bash
docker compose exec -T db pg_dump -U postgres -Fc -C media_server > fyms-db.dump
ls -lh fyms-db.dump
```

再记下现在的版本，退回时要用。它写在「检查更新」的「当前版本」里。

:::note
后台的「创建备份」存的是设置、账号和观看记录，用来换机器，见[备份和恢复](../../guide/backup/)。升级前要的是上面这份完整的数据库。
:::

## 升级

```bash
docker compose pull fyms
docker compose up -d --wait fyms
```

第一次启动会自动更新数据库，库大的时候要等一会儿，这期间网页打不开是正常的，不要强行停掉。返回以后打开网页，登录、看看媒体库、放一部片。

`docker-compose.yml` 里写了固定版本号的，要先把 `image` 改成新的。

## 退回

新版本用着不对时，可以退回旧版：换回原来的程序，再把升级前的数据库放回去。**升级以后新增的观看记录和设置会丢。**

1. 停下 FYMS：

   ```bash
   docker compose stop fyms
   ```

2. 把 `docker-compose.yml` 里的 `image` 改成原来的版本，例如：

   ```yaml
       image: renzhengfei/fyms:v1.10.0
   ```

3. 放回数据库，再启动：

   ```bash
   docker compose exec -T db pg_restore -U postgres -d postgres --clean --if-exists --create < fyms-db.dump
   docker compose up -d --wait fyms
   ```

媒体文件不受影响，它们一直是只读的。

## 清掉旧镜像

确认新版本没问题以后，运行 `docker image prune` 可以腾出旧镜像占的空间。
