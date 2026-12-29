'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { taskLabel } from '@/editable/lib/posts'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb } from '@/editable/sections/EditorialBlocks'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const labelClass = 'grid gap-2 text-sm font-medium'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)


  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  const { hero, locked } = pagesContent.create
  const copy = session ? hero : locked

  return (
    <EditableSiteShell>
      <main className={`${dc.shell.container} pt-4 lg:pt-10`}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: hero.title }]} />
        <div className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h1 className="text-5xl font-medium leading-[1.05] sm:text-6xl">{copy.title}</h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-[var(--slot4-muted-text)]">{copy.description}</p>
            {session ? null : (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/login" className={dc.button.primary}>Log in</Link>
                <Link href="/signup" className={dc.button.secondary}>Create an account</Link>
              </div>
            )}
          </div>

          {session ? (
            <form onSubmit={submit} className="grid gap-5">
              <label className={labelClass}>Type
                <select className={dc.field} value={task} onChange={(event) => setTask(event.target.value as TaskKey)}>
                  {enabledTasks.map((item) => <option key={item.key} value={item.key}>{taskLabel(item.key).singular}</option>)}
                </select>
              </label>
              <label className={labelClass}>Title
                <input className={dc.field} value={title} onChange={(event) => setTitle(event.target.value)} required />
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>Category (optional)
                  <input className={dc.field} value={category} onChange={(event) => setCategory(event.target.value)} />
                </label>
                <label className={labelClass}>Website (optional)
                  <input type="url" className={dc.field} value={url} onChange={(event) => setUrl(event.target.value)} />
                </label>
              </div>
              <label className={labelClass}>Image address (optional)
                <input type="url" className={dc.field} value={image} onChange={(event) => setImage(event.target.value)} />
              </label>
              <label className={labelClass}>Summary
                <textarea rows={3} className={`${dc.field} py-3`} value={summary} onChange={(event) => setSummary(event.target.value)} required />
              </label>
              <label className={labelClass}>Text
                <textarea rows={8} className={`${dc.field} py-3`} value={body} onChange={(event) => setBody(event.target.value)} required />
              </label>
              {created ? <p role="status" className="border-l-2 border-[var(--slot4-page-text)] pl-4 text-sm leading-6">{pagesContent.create.successTitle} “{created.title}”</p> : null}
              <button type="submit" className={`${dc.button.primary} justify-self-start`}>{pagesContent.create.submitLabel}</button>
            </form>
          ) : null}
        </div>
      </main>
    </EditableSiteShell>
  )
}
