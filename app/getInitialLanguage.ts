import { cookies, headers } from 'next/headers'
import type { SiteLanguage } from '@/components/common/useLanguage'

export const getInitialLanguage = async (): Promise<SiteLanguage> => {
  const cookieStore = await cookies()
  const storedLanguage = cookieStore.get('syoka-studio-language')?.value

  if (storedLanguage === 'zh' || storedLanguage === 'en') {
    return storedLanguage
  }

  const headerStore = await headers()
  return headerStore.get('x-syoka-default-language') === 'zh' ? 'zh' : 'en'
}
