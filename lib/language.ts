export type SiteLanguage = 'en' | 'zh'
export const LANGUAGE_KEY = 'syoka-studio-language'

const countryHeaders = [
  'x-country-code',
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'x-appengine-country',
]

export function resolveLanguage(
  stored: string | undefined,
  headers: Pick<Headers, 'get'>
): SiteLanguage {
  if (stored === 'zh' || stored === 'en') return stored
  for (const key of countryHeaders) {
    const country = headers.get(key)
    if (country) return country.toUpperCase() === 'CN' ? 'zh' : 'en'
  }
  return headers.get('accept-language')?.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
