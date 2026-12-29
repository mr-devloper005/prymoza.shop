import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb } from '@/editable/sections/EditorialBlocks'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

const copy = pagesContent.auth.signup

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: copy.title, description: copy.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className={`${dc.shell.container} pt-4 lg:pt-10`}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: copy.title }]} />
        <div className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h1 className="text-5xl font-medium leading-[1.05] sm:text-6xl">{copy.title}</h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-[var(--slot4-muted-text)]">{copy.description}</p>
          </div>
          <div className="max-w-lg">
            <EditableLocalSignupForm />
            <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">Already have an account? <Link href="/login" className="text-[var(--slot4-page-text)] underline underline-offset-4">{copy.loginCta}</Link></p>
          </div>
        </div>
      </main>
    </EditableSiteShell>
  )
}
