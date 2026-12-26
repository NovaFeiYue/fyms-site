import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import sitemap from '@astrojs/sitemap'
import config from './site.config.mjs'

const url = path => `${config.origin}${config.base}/${path}`

export default defineConfig({
  site: config.origin,
  base: config.base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  integrations: [
    // 还没到能收录的时候，站点地图里一页都不放
    sitemap({ filter: () => config.released }),
    starlight({
      title: 'FYMS',
      description: '装在自己机器上的媒体服务器。电影、剧集和音乐放在一起，兼容 Emby 客户端。',
      // 以后加英文：在 locales 里加 en，内容放 src/content/docs/en/。没有内容之前不要加，否则会出现空的语言入口。
      locales: { root: { label: '简体中文', lang: 'zh-CN' } },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/tokens.css', './src/styles/docs.css'],
      components: {
        SiteTitle: './src/components/docs/SiteTitle.astro',
        SocialIcons: './src/components/docs/NavLinks.astro',
        Footer: './src/components/docs/Footer.astro',
      },
      head: [
        ...(config.released ? [] : [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }]),
        { tag: 'meta', attrs: { property: 'og:image', content: url('share.png') } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'FYMS：自己的片库，自己放映' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#111417', media: '(prefers-color-scheme: dark)' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f3f2ee', media: '(prefers-color-scheme: light)' } },
      ],
      disable404Route: true,
      routeMiddleware: './src/route.ts',
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: { defaultProps: { frame: 'none' }, themes: ['github-dark-default', 'github-light-default'], styleOverrides: { borderRadius: '8px', codeFontSize: '14px' } },
      sidebar: [
        { label: '快速开始', items: ['start/install', 'start/first-run', 'start/remote', 'start/upgrade'] },
        { label: '看片', items: ['guide/libraries', 'guide/metadata', 'guide/playback', 'guide/subtitles', 'guide/lists', 'guide/clients'] },
        { label: '听歌', items: ['guide/music-library', 'guide/music-listen', 'guide/music-online', 'guide/music-apps'] },
        { label: '管理', items: ['guide/users', 'guide/activity', 'guide/backup', 'guide/plugins', 'guide/assistant', 'guide/migrate', 'guide/reference'] },
        { label: '插件开发', items: ['plugins/overview', 'plugins/quickstart', 'plugins/api', 'plugins/permissions', 'plugins/repository'] },
        { label: '更多', items: ['faq', 'changelog', 'credits'] },
      ],
    }),
  ],
})
