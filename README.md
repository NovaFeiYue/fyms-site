# FYMS 官网和文档

[FYMS](https://novafeiyue.github.io/fyms-site/)（FeiYue Media Server）是自建的媒体服务器，管理电影、剧集和音乐，支持 Emby 客户端，免费使用。这个仓库存放官网和文档。

- 安装和使用：[novafeiyue.github.io/fyms-site](https://novafeiyue.github.io/fyms-site/)
- 遇到问题、有建议：[提一个 Issue](https://github.com/NovaFeiYue/fyms-site/issues)
- 写插件：[fyms-plugins](https://github.com/NovaFeiYue/fyms-plugins)

## 改文档

正文在 `src/content/docs/`，是 Markdown。写法见 [docs/docs-style.md](docs/docs-style.md)，改完提 PR 就行。

想先在本机看效果，要 Node.js 24：

```bash
npm ci
npm run dev
```

改了简体中文的文档，`zh-hant/` 和 `en/` 里的同一篇也要改，标题的数量和层级要一致。菜单名和按钮名与 FYMS 对应语言的界面一致。

提交前运行 `npm run build && npm run check`，会核对站内链接、锚点、图片、标题字体，三种语言的页面是否齐全，有没有漏翻的文字，以及打开首页时显示的语言。

| 位置 | 内容 |
| --- | --- |
| `site.config.mjs` | 版本号、能不能被搜索引擎收录，全站只改这一处 |
| `src/i18n/` | 功能页、页头页脚的文字，每种语言一个目录 |
| `src/data/` | 演示画面用的虚构影片、专辑和歌词 |
| `src/content/docs/` | 文档。简体中文直接放在这里，繁体中文在 `zh-hant/`，英文在 `en/` |
| `src/assets/shots/` | 截图，按「名字-深浅-设备」命名，繁中和英文在最后加 `-zh-hant`、`-en` |
| `public/docker-compose.yml`、`public/init-db.sh` | 安装时下载的两个文件，和 FYMS 发布时用的一致 |
| `public/api/` | 接口参考用的 OpenAPI 文件，三种语言，由 FYMS 主仓库生成，不要在这里直接改 |
| `scripts/` | 检查、同步插件文档、裁标题字体 |

插件开发里的四篇以 [fyms-plugins](https://github.com/NovaFeiYue/fyms-plugins) 的 `docs/` 为准，用 `node scripts/sync-plugin-docs.mjs` 同步，不要在这里直接改。繁体中文和英文的译文在本仓库里维护，同步后要跟着更新。标题里用了新的字，先运行 `node scripts/title-chars.mjs --write`，再用 `scripts/fonts.py` 重裁字体。

**发布新的正式版时**：在 `site.config.mjs` 里改 `latest`，把 `released` 改成 `true`，在 `src/content/docs/changelog.md` 最上面加一段。
