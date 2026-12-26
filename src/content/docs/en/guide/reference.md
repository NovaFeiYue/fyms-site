---
title: Configuration reference
description: Where data is stored, environment variables, media mounts and write access, external databases, health checks and running multiple nodes.
---

Most settings are in admin. Only the ones on this page need changes to `docker-compose.yml`. Run `docker compose up -d --wait` afterwards to apply them.

## Where data is stored

| Location | Contents |
| --- | --- |
| `./data` | Logs, image cache, downloaded posters, local backups, and `plugin-secret.key`, which encrypts plugin secrets |
| `pgdata` volume | PostgreSQL database with accounts, settings, libraries and watch history |
| `redisdata` volume | Redis data |
| Media folders | Your videos and music, mounted read-only by default |

`docker compose down` keeps all of this. `docker compose down -v` deletes the two volumes.

The database passwords in `.env` are written to the database only on the first start. If you change `.env` later, the password in the database stays the same and FYMS can’t connect.

## Environment variables

Add these to `environment` in the `fyms` service.

| Variable | Default | Description |
| --- | --- | --- |
| `FYMS_MEDIA_ROOTS` | `/mnt` | Container directories that can be added as libraries, separated by commas |
| `SERVER_NAME` | `FYMS` | Server name shown in players. You can also change it under **System → Server settings → Branding** |
| `FYMS_TRUSTED_PROXIES` | Empty | Trusted reverse proxies. **Access limits → Real IP** has the same setting and takes priority |
| `IMAGE_MEMORY_CACHE_MB` | `128` | Memory for the thumbnail cache, in MB. 0 turns it off |
| `IMAGE_CACHE_MAX_GB` | `5` | Maximum size of the image cache on disk, in GB |
| `DB_POOL_MAX` | `40` | Maximum number of database connections |
| `FYMS_CONSOLE_LOG_LEVEL` | `warn` | Log level for `docker compose logs` |
| `FYMS_FILE_LOG_LEVEL` | `info` | Log level for log files. Use `debug` to investigate problems |
| `FYMS_PLUGIN_SECRET_KEY` | Generated | Encrypts plugin secrets, at least 32 characters. If not set, it’s stored in `data/plugin-secret.key` |
| `FYMS_PLUGINS` | Empty | Set to `off` to stop all plugins, for troubleshooting only |

## Mounting several media folders

Add a line for each folder to `volumes` in the `fyms` service. If you mount them under `/mnt` in the container, nothing else needs to change:

```yaml
    volumes:
      - ./data:/app/data
      - /srv/media:/mnt/media:ro
      - /srv/disk2:/mnt/disk2:ro
```

If you mount a folder somewhere else, also add its location to `FYMS_MEDIA_ROOTS`.

Mount rclone and other cloud storage on the host before you start the FYMS container. If it’s mounted later, the container may see an empty folder. Run `docker compose restart fyms` to fix that.

## Writing to media folders

Media folders are read-only by default, and scraped posters and metadata are stored in `./data`. If you want NFO files and images saved next to your videos, so other media servers can use them:

1. Remove `:ro` from the end of the mount in `docker-compose.yml`.
2. Make sure the user with UID 1000 can write to the media folder.
3. Recreate the container. Then go to **Metadata → Scraping settings** and change **Save to** to **Media folder** or **Both**.

## Using an external PostgreSQL or Redis

Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `REDIS_HOST`, `REDIS_PORT` and `REDIS_PASSWORD`. Then remove the `db` and `redis` services and their entries under `depends_on` in the `fyms` service. The comments at the end of `docker-compose.yml` include an example with an external database.

## Health check

The image has a built-in health check. Run `docker compose ps` to see the result. Monitoring tools can request `/System/Ping`, which doesn’t need sign-in and returns 200 when FYMS is running.

This only checks that the FYMS process responds. It doesn’t check the database or media folders.

## Running multiple nodes

FYMS supports one primary node and several edge nodes. The primary node handles scanning, scraping and other background tasks, and edge nodes handle playback. Skip this section if you have a single host.

| Variable | Description |
| --- | --- |
| `FYMS_NODE_ROLE` | `primary` for the primary node, `edge` for edge nodes |
| `FYMS_NODE_ID` | A different name for each node |
| `FYMS_PRIMARY_URL` | On edge nodes, the address of the primary node |
| `FYMS_CLUSTER_SECRET` | Shared secret for traffic between nodes, at least 32 bytes, the same on all nodes |
| `FYMS_PLUGIN_SECRET_KEY` | At least 32 characters, the same on all nodes |

All nodes must use the same database and Redis, and media folders must have the same paths in every container. When you upgrade, bring all nodes to the same version.
