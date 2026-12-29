'use client'

import { useState } from 'react'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type FormStatus = 'idle' | 'submitting' | 'success' | 'error'

export function EditableContactLeadForm() {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')
    setMessage('')
    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.message || 'Unable to send your message.')
      setStatus('success')
      setMessage(data?.message || 'Thanks. Your message has been received.')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Unable to send your message.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-3xl">
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="name" label="Full name" required />
        <Field name="email" type="email" label="Email address" required />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field name="phone" label="Phone number (optional)" />
        <Field name="subject" label="Subject (optional)" />
      </div>
      <label className="mt-4 grid gap-2 text-sm font-medium">
        Message
        <textarea
          name="message"
          required
          rows={6}
          className={`${dc.field} py-3`}
        />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {message ? (
        <p role={status === 'error' ? 'alert' : 'status'} className={`mt-5 border-l-2 pl-4 text-sm leading-6 ${status === 'error' ? 'border-[#a3261d] text-[#a3261d]' : 'border-[var(--slot4-page-text)]'}`}>{message}</p>
      ) : null}
      <button
        type="submit"
        disabled={status === 'submitting'}
        className={`${dc.button.primary} mt-6 disabled:opacity-60`}
      >
        {status === 'submitting' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}

function Field({ name, label, type = 'text', required = false }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        className={dc.field}
      />
    </label>
  )
}
