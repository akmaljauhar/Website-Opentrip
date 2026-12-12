/**
 * DeleteDialog — asks before an event is deleted for good. Focus starts on
 * "Batal", and Escape closes it.
 */
import { useEffect, useRef } from 'react'
import { admin } from '../../content/admin'
import { btn } from './styles'

interface DeleteDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  busy?: boolean
}

export default function DeleteDialog({ isOpen, onClose, onConfirm, title, busy }: DeleteDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!isOpen) return
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="del-title"
        aria-describedby="del-body"
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="del-title" className="mb-2 text-lg font-extrabold text-ink">
          {admin.deleteDialog.title}
        </h2>
        <p id="del-body" className="mb-6 text-sm text-muted">
          {admin.deleteDialog.body(title)}
        </p>
        <div className="flex gap-3">
          <button ref={cancelRef} type="button" onClick={onClose} className={`${btn.secondary} flex-1`}>
            {admin.deleteDialog.cancel}
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className={`${btn.danger} flex-1`}>
            {admin.deleteDialog.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}
