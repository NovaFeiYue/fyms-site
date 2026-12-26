# 站点结构

一个站放多个产品。FYMS 是主产品，网址在根目录；其他产品各占一个目录。

| 内容 | FYMS | 网关 |
| --- | --- | --- |
| 首页或产品页 | `/` | `/gateway/` |
| 功能介绍 | `/features/…` | 在产品页中 |
| 文档 | `/start/…`、`/guide/…`、`/plugins/…`、`/faq/`、`/changelog/` | `/gateway/docs/…` |

繁体中文和英文在前面加 `/zh-hant/`、`/en/`，例如 `/en/gateway/docs/install/`。FYMS 的网址不变。

## 各部分怎么区分产品

- **产品表**：`site.config.mjs` 的 `products`，每个产品一项，包括编号、目录、名称和已经写好的语言。`src/products.mjs` 根据网址判断是哪个产品、哪种语言，页面、构建配置和检查脚本都用它。
- **导航**：FYMS 的页面显示 FYMS 的导航，最后一项是「网关」。网关的页面显示网关自己的导航，最后一项回 FYMS。左上角的标志始终回首页，后面的产品名回产品页。
- **侧栏**：`astro.config.mjs` 的 `sidebar` 最外层按产品分组，`src/route.ts` 只留下当前产品的那一组。上一页和下一页不跨产品。
- **搜索**：一起搜索，结果中标明产品，也可以按产品筛选。
- **页脚**：FYMS 写「免费使用」，网关写「使用需要激活码」，都写明与 Emby 没有关联。
- **没翻译的语言**：产品的 `locales` 中没有的语言，不出现在导航、语言切换和 hreflang 中，检查脚本也跳过，并在最后写明跳过了多少页。

## 以后会改的名字

产品名、镜像地址、下载页和联系方式只写在 `site.config.mjs` 中。正文里写成下面的标记，构建时替换，代码块和链接地址中也能用：

| 标记 | 内容 |
| --- | --- |
| `%gateway%` | 网关的名称，按语言替换 |
| `%gateway-image%`、`%fyms-image%` | 镜像地址，不包含标签 |
| `%gateway-old-image%`、`%fyms-old-image%` | 以前的镜像地址，只在升级文档中使用 |
| `%gateway-releases%`、`%gateway-issues%` | 网关的下载页和 GitHub Issues |
| `%gateway-group%` | Telegram 群 |

标题和 `title` 中不写产品名。直接写了名称或镜像地址时，`npm run check` 会报错。插件开发的「编写第一个插件」从插件仓库同步，里面的镜像地址以那边为准，不检查。

## 添加一个产品

1. 在 `site.config.mjs` 的 `products` 中加一项，`root` 为它的目录，例如 `player/`。
2. 把文档放在 `src/content/docs/player/docs/` 中，在 `astro.config.mjs` 的 `sidebar` 中加一组，`label` 与 `id` 相同。
3. 参照 `src/i18n/zh-CN/gateway.ts` 写它的导航、页脚和产品页文字，在 `src/pages/player/` 中建页面，使用 `src/layouts/Product.astro`。
4. 在其他产品的导航中加上它。产品有三个以上时，把导航最后的链接改成「产品」菜单。
5. 运行 `npm run build && npm run check`。

## 旧的网关文档站

`docs/gateway-redirects.json` 是旧网址和新网址的对照表。左边是旧站的路径，不带开头和末尾的 `/`；右边是本站的路径。旧站跳转时使用，检查脚本会确认右边的页面都存在。各页的标题重新写过，旧网址中 `#` 后面的部分不再对应。
