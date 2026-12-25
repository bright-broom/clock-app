'use client'

import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

import { CloseIcon } from './AppIcons'

type Props = {
  children: ReactNode
  closeLabel: string
  onClose: () => void
  open: boolean
  title: string
}

// Native dialog: focus stays inside and Escape closes it.
export function Dialog({ children, closeLabel, onClose, open, title }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return

    // React has removed the dialog by the time it closes, so the browser can't
    // hand focus back by itself.
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [open])

  if (!open) return null

  return (
    // A click on the backdrop lands on the dialog element itself.

    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[85svh] w-full max-w-lg overflow-hidden rounded-t-3xl bg-background p-0 text-foreground backdrop:bg-black/50 md:inset-0 md:m-auto md:h-fit md:rounded-3xl"
    >
      <div className="flex max-h-[85svh] flex-col pb-[env(safe-area-inset-bottom)]">
        <header className="flex items-center justify-between py-3 pl-7 pr-4">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="icon-button"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-7 pb-7">
          {children}
        </div>
      </div>
    </dialog>
  )
}
