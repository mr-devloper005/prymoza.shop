'use client'

import Link from 'next/link'
import { BrandLogo } from '@/editable/components/BrandLogo'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { globalContent } from '@/editable/content/global.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

const linkClass = 'inline-block py-1.5 text-sm text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)] hover:underline hover:underline-offset-4'

export function EditableFooter() {
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className={`${dc.shell.container} mt-24 lg:mt-32`}>
      <div className="grid gap-10 border-t border-[var(--slot4-page-text)] py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="min-w-0">
          <BrandLogo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--slot4-muted-text)]">{globalContent.footer.description}</p>
        </div>
        {globalContent.footer.columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-base font-medium">{column.title}</h2>
            <ul className="mt-3">
              {column.links.map((link) => (
                <li key={link.href}><Link href={link.href} className={linkClass}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Account">
          <h2 className="text-base font-medium">Account</h2>
          <ul className="mt-3">
            <li><Link href="/create" className={linkClass}>Write a draft</Link></li>
            {session ? (
              <li><button type="button" onClick={logout} className={linkClass}>Log out</button></li>
            ) : (
              <>
                <li><Link href="/login" className={linkClass}>Log in</Link></li>
                <li><Link href="/signup" className={linkClass}>Create an account</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
      <p className="border-t border-[var(--editable-border)] py-6 text-sm text-[var(--slot4-muted-text)]">
        © {new Date().getFullYear()} {globalContent.site.name}
      </p>
    </footer>
  )
}
