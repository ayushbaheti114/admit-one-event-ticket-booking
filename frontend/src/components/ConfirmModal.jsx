import { useState } from 'react'
import Modal from './Modal'

/** Generic confirm dialog; `action` is an async function that may throw. */
export default function ConfirmModal({ title, message, confirmLabel, cancelLabel = 'Keep it', onClose, action, onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async () => {
    setBusy(true)
    setError('')
    try {
      const result = await action()
      onDone(result)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-5 text-sm text-ink/70">{message}</p>
      {error && <p role="alert" className="mb-3 rounded-xl bg-coral-soft px-3 py-2 text-sm font-semibold text-coral">{error}</p>}
      <div className="flex gap-2">
        <button className="btn-ghost flex-1" onClick={onClose}>{cancelLabel}</button>
        <button className="btn-danger flex-1" disabled={busy} onClick={run}>{busy ? 'Working...' : confirmLabel}</button>
      </div>
    </Modal>
  )
}
