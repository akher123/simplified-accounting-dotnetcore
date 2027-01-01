import { useCallback, useMemo, useRef, useState } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'
import { ToastContext } from './toastContext'

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const remove = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])

  const value = useMemo(
    () => ({
      success(message) {
        const id = ++nextId.current
        setToasts((current) => [...current, { id, message }])
      },
    }),
    [],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* The live region stays mounted, so screen readers announce what is added to it. */}
      <div role="status" aria-live="polite">
        <ToastContainer position="bottom-end" className="p-3 position-fixed">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              className="erp-toast"
              onClose={() => remove(toast.id)}
              delay={4000}
              autohide
              // The region above already announces it.
              role={undefined}
              aria-live={undefined}
              aria-atomic={undefined}
            >
              <Toast.Body className="d-flex align-items-start justify-content-between gap-3">
                <span>{toast.message}</span>
                <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => remove(toast.id)} />
              </Toast.Body>
            </Toast>
          ))}
        </ToastContainer>
      </div>
    </ToastContext.Provider>
  )
}
