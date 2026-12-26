import type { HomeCopy, Locale } from './types'
import { zhCN } from './zh-CN'

// 预留简中 / 繁中 / 英文三份结构；当前阶段仅内置简体中文，其余语言回退到 zh-CN
const homeCopies: Partial<Record<Locale, HomeCopy>> = {
  'zh-CN': zhCN,
}

export function getHomeCopy(locale: Locale = 'zh-CN'): HomeCopy {
  return homeCopies[locale] ?? zhCN
}

export type { HomeCopy, Locale } from './types'
