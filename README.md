# FYMS 官网和文档

[FYMS](https://novafeiyue.github.io/fyms-site/) 是装在自己机器上的媒体服务器。电影、剧集和音乐放在一起，兼容 Emby 客户端。

**FYMS 免费使用，不开源，没有收费功能。** 这个仓库只放官网和文档，不含 FYMS 的源码。

- 安装和使用：[novafeiyue.github.io/fyms-site](https://novafeiyue.github.io/fyms-site/)
- 遇到问题、有建议：[提一个 Issue](https://github.com/NovaFeiYue/fyms-site/issues)
- 写插件：[fyms-plugins](https://github.com/NovaFeiYue/fyms-plugins)

## 改文档

正文在 `src/content/docs/`，是 Markdown。改完提 PR 就行。

想先在本机看效果，要 Node.js 24：

```bash
npm ci
npm run dev
```

提交前运行 `npm run build && npm run check`，会核对站内链接、锚点、图片和标题字体。

| 位置 | 内容 |
| --- | --- |
| `site.config.mjs` | 版本号、能不能被搜索引擎收录，全站只改这一处 |
| `src/data/` | 首页和功能页的文字 |
| `src/content/docs/` | 文档 |
| `src/assets/shots/` | 截图，按「名字-深浅-设备」命名 |
| `public/docker-compose.yml`、`public/init-db.sh` | 安装时下载的两个文件，和 FYMS 发布时用的一致 |
| `scripts/` | 检查、同步插件文档、裁标题字体 |

插件开发里的四篇以 [fyms-plugins](https://github.com/NovaFeiYue/fyms-plugins) 的 `docs/` 为准，用 `node scripts/sync-plugin-docs.mjs` 同步，不要在这里直接改。标题里用了新的字，先运行 `node scripts/title-chars.mjs --write`，再用 `scripts/fonts.py` 重裁字体。

**发布新的正式版时**：在 `site.config.mjs` 里改 `latest`，把 `released` 改成 `true`，在 `src/content/docs/changelog.md` 最上面加一段。

## 许可

截图里的影片、音乐，和网站用到的字体，各有自己的许可，见[许可和素材出处](https://novafeiyue.github.io/fyms-site/credits/)。没有写明许可的内容，版权归 FYMS 所有。
