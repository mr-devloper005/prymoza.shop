import Link from 'next/link'
import { pagesContent } from '@/editable/content/pages.content'
import { enabledTasks, taskLabel } from '@/editable/lib/posts'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb, EditorialLayout, SidebarSearch } from '@/editable/sections/EditorialBlocks'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function AboutPage() {
  const { title, description, paragraphs } = pagesContent.about
  return (
    <EditableSiteShell>
      <main>
        <EditorialLayout intro={<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />} sidebar={<SidebarSearch />}>
          <h1 className="text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
          <div className="mt-10 border-t border-[var(--slot4-page-text)] pt-10 lg:mt-14 lg:pt-14">
            <div className="max-w-2xl lg:ml-[26%]">
              <p className="editable-display text-2xl font-medium leading-[1.35] sm:text-3xl">{description}</p>
              <div className="mt-8 space-y-5 text-[1.0625rem] leading-8 text-[var(--slot4-muted-text)]">
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <div className="mt-10 flex flex-wrap gap-3">
                {enabledTasks().map((task) => <Link key={task.key} href={task.route} className={dc.button.secondary}>Browse {taskLabel(task.key).plural.toLowerCase()}</Link>)}
              </div>
            </div>
          </div>
        </EditorialLayout>
      </main>
    </EditableSiteShell>
  )
}
