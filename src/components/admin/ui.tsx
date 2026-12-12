/**
 * Admin UI kit — labelled fields, buttons, cards and messages used across
 * the admin pages. Every input is tied to its label (useId), text is at
 * least 13 px, and colours pass WCAG AA on white.
 */
import { inputClass } from './styles'
import {
  useId,
  type ReactNode,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

interface FieldProps {
  label: string
  hint?: ReactNode
  error?: string
  className?: string
  children: (id: string, describedBy: string | undefined) => ReactNode
}

/** Label + control + optional hint/error, wired together for screen readers. */
export function Field({ label, hint, error, className = '', children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
        {label}
      </label>
      {children(id, describedBy)}
      {hint && (
        <p id={hintId} className="mt-1 text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} className="mt-1 text-[13px] font-semibold text-accent-deep">
          {error}
        </p>
      )}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: ReactNode
  error?: string
  wrapClass?: string
}
export function TextField({ label, hint, error, wrapClass, ...rest }: InputProps) {
  return (
    <Field label={label} hint={hint} error={error} className={wrapClass}>
      {(id, d) => (
        <input id={id} aria-describedby={d} aria-invalid={!!error || undefined} className={inputClass} {...rest} />
      )}
    </Field>
  )
}

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  hint?: ReactNode
  error?: string
  wrapClass?: string
}
export function TextArea({ label, hint, error, wrapClass, ...rest }: AreaProps) {
  return (
    <Field label={label} hint={hint} error={error} className={wrapClass}>
      {(id, d) => <textarea id={id} aria-describedby={d} className={`${inputClass} resize-y`} {...rest} />}
    </Field>
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: ReactNode; wrapClass?: string }
export function SelectField({ label, hint, wrapClass, children, ...rest }: SelectProps) {
  return (
    <Field label={label} hint={hint} className={wrapClass}>
      {(id, d) => (
        <select id={id} aria-describedby={d} className={inputClass} {...rest}>
          {children}
        </select>
      )}
    </Field>
  )
}

export function Card({
  title,
  actions,
  children,
  className = '',
}: {
  title?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-4 sm:p-5 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-extrabold text-ink">{title}</h2>}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Notice({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'error' | 'success' | 'warn'
  children: ReactNode
}) {
  const tones = {
    info: 'border-line bg-tint text-ink',
    error: 'border-accent-dark/30 bg-alert-bg text-accent-deep',
    success: 'border-green-700/20 bg-green-50 text-green-800',
    warn: 'border-amber-700/20 bg-amber-50 text-amber-900',
  }
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  )
}

export function Badge({ tone, children }: { tone: 'open' | 'draft' | 'past' | 'warn'; children: ReactNode }) {
  const tones = {
    open: 'bg-green-50 text-green-800',
    draft: 'bg-tint text-ink',
    past: 'bg-blue-50 text-blue-800',
    warn: 'bg-amber-50 text-amber-900',
  }
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[tone]}`}>{children}</span>
}
