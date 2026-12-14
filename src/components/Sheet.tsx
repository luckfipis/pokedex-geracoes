import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** Folha que sobe de baixo, ou cobre a tela. Monte só quando estiver aberta. */
export function Sheet({ label, full, onClose, children }: { label: string; full?: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = dialog.current!
    // showModal prende o foco, fecha com Esc e devolve o foco a quem abriu.
    if (typeof node.showModal === 'function') node.showModal()
    else node.setAttribute('open', '')
    node.querySelector<HTMLElement>('[data-focus]')?.focus()
    return () => { if (typeof node.close === 'function' && node.open) node.close() }
  }, [])
  return (
    <dialog ref={dialog} className={full ? 'sheet-full' : 'sheet-bottom'} aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="sheet-content">{children}</div>
    </dialog>
  )
}
