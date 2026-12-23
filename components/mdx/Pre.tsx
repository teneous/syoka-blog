'use client'

import { useRef, useState, isValidElement, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

interface PreProps extends React.HTMLAttributes<HTMLPreElement> {
  children?: ReactNode
}

function extractLanguage(props: PreProps): string | null {
  const fromPre = typeof props.className === 'string' ? props.className : ''
  const preMatch = fromPre.match(/language-([\w-]+)/)
  if (preMatch) return preMatch[1]

  if (isValidElement<{ className?: string }>(props.children)) {
    const childClass = props.children.props?.className || ''
    const childMatch = childClass.match(/language-([\w-]+)/)
    if (childMatch) return childMatch[1]
  }
  return null
}

export default function Pre({ children, className, ...rest }: PreProps) {
  const preRef = useRef<HTMLPreElement | null>(null)
  const [copied, setCopied] = useState(false)
  const language = extractLanguage({ children, className })

  const handleCopy = async () => {
    const text = preRef.current?.textContent || ''
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="not-prose my-7 overflow-hidden rounded-xl border border-gray-200/90 bg-[#0d1017] shadow-xs dark:border-white/[0.09]">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#141824] px-4 py-2">
        <span className="font-mono text-[11px] font-medium tracking-wide text-gray-400 uppercase">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-gray-400 transition-colors hover:bg-white/[0.07] hover:text-gray-200"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        ref={preRef}
        className={`m-0 overflow-x-auto bg-[#0d1017] p-4 font-mono text-[0.84rem] leading-[1.7] text-gray-200 ${className || ''}`}
        {...rest}
      >
        {children}
      </pre>
    </div>
  )
}
