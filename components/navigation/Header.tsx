import siteMetadata from '@/data/siteMetadata'
import Link from '@/components/common/Link'
import Script from 'next/script'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import LanguageToggle from './LanguageToggle'
import PhotonMark from './PhotonMark'
import DesktopNav from './DesktopNav'
import SearchButton from './SearchButton'

const Header = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/75 bg-white/85 py-3.5 backdrop-blur-md transition-colors dark:border-white/[0.07] dark:bg-gray-950/85">
      <Script
        src="/stats/script.js"
        strategy="afterInteractive"
        data-website-id="f99876fa-9817-4b73-88df-83501b4b2278"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* 品牌标识 */}
          <Link
            href="/"
            aria-label={siteMetadata.headerTitle}
            className="flex items-center gap-2.5"
          >
            <PhotonMark />
            <div className="text-base font-semibold tracking-tight text-gray-950 transition-colors duration-200 hover:text-violet-600 sm:text-lg dark:text-gray-100 dark:hover:text-indigo-400">
              {typeof siteMetadata.headerTitle === 'string' ? siteMetadata.headerTitle : null}
            </div>
          </Link>

          {/* 导航链接与工具栏 */}
          <div className="flex items-center gap-2 sm:gap-4">
            <DesktopNav />

            <div className="flex items-center gap-1.5 sm:gap-2">
              <SearchButton />
              <LanguageToggle />
              <ThemeSwitch />
              <MobileNav />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
