import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { LANGUAGE_KEY, resolveLanguage } from '@/lib/language'

export const getInitialLanguage = cache(async () => {
  const stored = (await cookies()).get(LANGUAGE_KEY)?.value
  return resolveLanguage(stored, await headers())
})
