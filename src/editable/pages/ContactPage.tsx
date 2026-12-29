'use client'

import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { Breadcrumb, EditorialLayout, SidebarSearch } from '@/editable/sections/EditorialBlocks'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function ContactPage() {
  const { title, description, formTitle } = pagesContent.contact
  return (
    <EditableSiteShell>
      <main>
        <EditorialLayout intro={<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />} sidebar={<SidebarSearch />}>
          <h1 className="text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--slot4-muted-text)]">{description}</p>
          <section className="mt-12 border-t border-[var(--slot4-page-text)] pt-10">
            <h2 className="text-2xl font-medium">{formTitle}</h2>
            <EditableContactLeadForm />
          </section>
        </EditorialLayout>
      </main>
    </EditableSiteShell>
  )
}
