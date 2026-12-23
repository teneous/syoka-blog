import type { ReactNode } from 'react'

const TableWrapper = ({ children }: { children?: ReactNode }) => {
  return (
    <div className="my-8 w-full overflow-x-auto rounded-xl border border-gray-200/90 bg-white dark:border-white/[0.09] dark:bg-white/[0.02]">
      <table>{children}</table>
    </div>
  )
}

export default TableWrapper
