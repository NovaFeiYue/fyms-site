# FYMS 官网已迁移

[官网和文档](https://novafeiyue.github.io/) · [新仓库](https://github.com/NovaFeiYue/novafeiyue.github.io) · [提交反馈](https://github.com/NovaFeiYue/novafeiyue.github.io/issues)

本仓库为旧书签、安装命令和已发布的 FYMS 保留。原有 Issues 仍然可用。文档、安装文件、接口定义和后续更新均以新站为准。

- 旧站的 255 个页面由 GitHub Actions 运行 `node build.mjs` 生成跳转页。页面清单取自新站首次发布时的构建目录，在该目录运行 `find . -name '*.html' -printf '%P\n' | LC_ALL=C sort` 即可得到 `pages.txt`。
- `public/` 保留迁移当天的安装文件、三语 OpenAPI 文件和分享图，按原路径直接下载。请用新站的 [Docker Compose](https://novafeiyue.github.io/docker-compose.yml)、[数据库初始化脚本](https://novafeiyue.github.io/init-db.sh)、[NAS 配置](https://novafeiyue.github.io/fyms-nas.yml) 和 [接口参考](https://novafeiyue.github.io/api/reference/) 获取最新版本。
- 旧版源码见 `before-redirect` 标签。