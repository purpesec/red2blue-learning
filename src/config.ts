import type { ThemeConfig } from '@/types'

export const themeConfig: ThemeConfig = {
  site: {
    title: 'PurpSec',
    subtitle: 'Writeups · Reseñas · Certificaciones',
    description: 'Blog de ciberseguridad en español: writeups, reseñas y notas sobre certificaciones.',
    i18nTitle: false,
    author: 'PurpSec',
    url: 'https://purpesec.github.io',
    base: '/blog',
    favicon: '/icons/favicon.svg',
  },
  color: {
    mode: 'auto',
    light: {
      primary: 'oklch(25% 0.005 298)',
      secondary: 'oklch(40% 0.005 298)',
      background: 'oklch(96% 0.005 298)',
      highlight: 'oklch(75% 0.15 300 / 0.35)',
    },
    dark: {
      primary: 'oklch(92% 0.005 298)',
      secondary: 'oklch(77% 0.005 298)',
      background: 'oklch(22% 0.005 298)',
      highlight: 'oklch(75% 0.15 300 / 0.25)',
    },
  },
  global: {
    locale: 'es',
    moreLocales: [],
    fontStyle: 'sans',
    dateFormat: 'DD-MM-YYYY',
    toc: true,
    katex: true,
    reduceMotion: false,
  },
  comment: {
    enabled: false,
    giscus: { repo: '', repoId: '', category: '', categoryId: '', mapping: 'pathname', strict: '0', reactionsEnabled: '1', emitMetadata: '0', inputPosition: 'bottom' },
    twikoo: { envId: '' },
    waline: { serverURL: '', emoji: [], search: false, imageUploader: false },
  },
  seo: {
    twitterID: '',
    verification: { google: '', bing: '', yandex: '', baidu: '' },
    googleAnalyticsID: '',
    umamiAnalyticsID: '',
    folo: { feedID: '', userID: '' },
    apiflashKey: '',
  },
  footer: {
    links: [
      { name: 'RSS', url: '/atom.xml' },
      { name: 'GitHub', url: 'https://github.com/purpesec' },
    ],
    startYear: 2026,
  },
  preload: { imageHostURL: '', customGoogleAnalyticsJS: '', customUmamiAnalyticsJS: '' },
}

export const base = themeConfig.site.base === '/' ? '' : themeConfig.site.base.replace(/\/$/, '')
export const defaultLocale = themeConfig.global.locale
export const moreLocales = themeConfig.global.moreLocales
export const allLocales = [defaultLocale, ...moreLocales]
