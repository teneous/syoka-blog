import { Bluesky, Github, Linkedin, X } from './icons'

const icons = { github: Github, linkedin: Linkedin, x: X, bluesky: Bluesky }

export default function SocialIcon({ kind, href }: { kind: keyof typeof icons; href?: string }) {
  if (!href) return null
  const Icon = icons[kind]
  return (
    <a target="_blank" rel="noopener noreferrer" href={href} aria-label={kind}>
      <Icon className="hover:text-primary-500 dark:hover:text-primary-400 h-8 w-8 fill-current text-gray-700 dark:text-gray-200" />
    </a>
  )
}
