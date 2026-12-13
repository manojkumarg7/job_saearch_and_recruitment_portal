import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LogOut } from 'lucide-react'

export function LogoutControl({ signOut, className = '', iconSize = 15, showLabel = true, label = 'Logout' }) {
  const [open, setOpen] = useState(false)
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    cancelRef.current?.focus()
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return <>
    <button type="button" className={className} onClick={() => setOpen(true)} aria-label={showLabel ? undefined : label}>
      <LogOut size={iconSize} />
      {showLabel && <span>{label}</span>}
    </button>
    {open && createPortal(<div className="logout-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false) }}>
      <section className="logout-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title" aria-describedby="logout-confirm-copy">
        <span className="logout-confirm-icon"><LogOut size={18} /></span>
        <h2 id="logout-confirm-title">Log out?</h2>
        <p id="logout-confirm-copy">Are you sure you want to log out of Artizent?</p>
        <div className="logout-confirm-actions">
          <button ref={cancelRef} type="button" className="button outline" onClick={() => setOpen(false)}>No, stay</button>
          <button type="button" className="button primary" onClick={signOut}>Yes, log out</button>
        </div>
      </section>
    </div>, document.body)}
  </>
}
