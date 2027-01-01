import { useContext } from 'react'
import { ToastContext } from './toastContext'

/** Returns `{ success(message) }`. Errors stay next to the form or dialog that caused them. */
export function useToast() {
  const toast = useContext(ToastContext)
  if (!toast) throw new Error('useToast needs a ToastProvider above it.')

  return toast
}
