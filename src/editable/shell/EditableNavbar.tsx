'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { BrandLogo } from '@/editable/components/BrandLogo'
import { globalContent } from '@/editable/content/global.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <header>
      <div className={`${dc.shell.container} flex items-center justify-between gap-6 py-6 lg:py-9`}>
        <BrandLogo />

        <nav aria-label="Main" className="hidden items-center gap-4 text-sm lg:flex">
          {globalContent.nav.primaryLinks.map((item, index) => (
            <Fragment key={item.href}>
              {index ? <span aria-hidden="true" className="text-[var(--slot4-soft-muted-text)]">/</span> : null}
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={isActive(item.href) ? 'font-semibold' : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'}
              >
                {item.label}
              </Link>
            </Fragment>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="-mr-2.5 flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className={`${dc.shell.container} pb-6 lg:hidden`}>
          <form action="/search" role="search" className="flex h-12 items-center gap-3 rounded-full border border-[var(--slot4-page-text)] px-5">
            <input name="q" type="search" aria-label="Search" placeholder="Search" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
            <button type="submit" aria-label="Submit search" className="flex h-11 w-8 items-center justify-end"><Search className="h-4 w-4" /></button>
          </form>
          <nav aria-label="Mobile" className="mt-4 border-t border-[var(--editable-border)]">
            {globalContent.nav.primaryLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`block border-b border-[var(--editable-border)] py-3.5 text-base ${isActive(item.href) ? 'font-semibold' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
