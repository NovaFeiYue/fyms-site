// 全站的开关和版本，只改这一个文件。
//
// 下一个正式版发布后：把 released 改成 true，把 latest 改成那个版本。
// released 为 false 时，全站带 noindex、robots.txt 不许收录、不出站点地图，快速开始里会写明 latest 现在缺什么。
export default {
  released: false,
  latest: { version: '1.10.0', date: '2026-12-23' },
  origin: 'https://novafeiyue.github.io',
  base: '/fyms-site',
  repo: 'https://github.com/NovaFeiYue/fyms-site',
  issues: 'https://github.com/NovaFeiYue/fyms-site/issues',
  plugins: 'https://github.com/NovaFeiYue/fyms-plugins',
  image: 'renzhengfei/fyms',
  // 首页末尾、常见问题和素材出处页都用这一句，不要各写各的
  terms: 'FYMS 免费使用，不开源，没有收费功能。',
}
