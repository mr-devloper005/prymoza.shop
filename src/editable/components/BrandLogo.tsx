import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'

/** The mark is the same file the browser uses as the favicon. */
export function BrandLogo() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5">
      <img src="/icon.svg" alt="" width={28} height={28} className="h-7 w-7 shrink-0" />
      <span className="editable-display truncate text-xl font-medium">{SITE_CONFIG.name}</span>
    </Link>
  )
}
