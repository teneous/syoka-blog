'use client'

import { usePathname } from 'next/navigation'
import headerNavLinks from '@/data/headerNavLinks'
import Link from '@/components/common/Link'
import LocalizedNavTitle from './LocalizedNavTitle'
import NavLinkContent from './NavLinkContent'

function isActiveRoute(pathname: string, href: string) {
  if (!href.startsWith('/')) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function DesktopNav() {
  const pathname = usePathname()

  return (
    <nav className="hidden items-center gap-1 sm:flex">
      {headerNavLinks
        .filter((link) => link.href !== '/')
        .map((link) => {
          const active = isActiveRoute(pathname, link.href)
          return (
            <Link
              key={link.title}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                active
                  ? 'bg-violet-600/[0.08] text-violet-700 dark:bg-indigo-400/10 dark:text-indigo-300'
                  : 'text-gray-600 hover:bg-gray-100/70 hover:text-gray-950 dark:text-gray-400 dark:hover:bg-white/[0.04] dark:hover:text-gray-100'
              }`}
            >
              <NavLinkContent badge={link.badge}>
                <LocalizedNavTitle title={link.title} />
              </NavLinkContent>
            </Link>
          )
        })}
    </nav>
  )
}
