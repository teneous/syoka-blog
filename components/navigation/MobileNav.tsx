'use client'

import { useRef } from 'react'
import { Menu, X } from 'lucide-react'
import headerNavLinks from '@/data/headerNavLinks'
import Link from '@/components/common/Link'
import { useLanguage } from '@/components/common/useLanguage'
import LocalizedNavTitle from './LocalizedNavTitle'
import NavLinkContent from './NavLinkContent'

export default function MobileNav() {
  const menu = useRef<HTMLDialogElement>(null)
  const { isZh } = useLanguage()
  const close = () => menu.current?.close()

  return (
    <>
      <button
        type="button"
        aria-label={isZh ? '打开菜单' : 'Toggle Menu'}
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}
        className="sm:hidden"
      >
        <Menu className="h-7 w-7" />
      </button>
      <dialog
        ref={menu}
        aria-label={isZh ? '导航' : 'Navigation'}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-white/95 text-gray-900 backdrop:bg-black/25 motion-safe:transition-transform motion-safe:duration-300 dark:bg-gray-950/98 dark:text-gray-100 starting:translate-x-full"
      >
        <nav className="flex flex-col items-start pt-10 pl-12 text-left">
          {headerNavLinks.map((link) => (
            <Link
              key={link.title}
              href={link.href}
              className="hover:text-primary-500 dark:hover:text-primary-400 mb-4 py-2 pr-4 text-2xl font-bold tracking-widest"
              onClick={close}
            >
              <NavLinkContent badge={link.badge}>
                <LocalizedNavTitle title={link.title} />
              </NavLinkContent>
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="absolute top-7 right-4 p-4"
          aria-label={isZh ? '关闭菜单' : 'Close menu'}
          onClick={close}
        >
          <X className="h-7 w-7" />
        </button>
      </dialog>
    </>
  )
}
