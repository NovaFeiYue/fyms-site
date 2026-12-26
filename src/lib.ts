import config from '../site.config.mjs'
/** 站内地址，带上子目录 */
export const to = (path = '') => `${config.base}/${path}`.replace(/(?<!:)\/{2,}/g, '/')
/** 标题按标点分段，段内尽量不断开 */
export const phrases = (text: string) => text.split(/(?<=[，、。])/)
export { config }
export const nav = [
  ['功能', 'features/'], ['快速开始', 'start/install/'], ['文档', 'guide/libraries/'], ['插件开发', 'plugins/overview/'], ['更新日志', 'changelog/'],
] as const
