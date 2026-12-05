import { CircleAlert } from 'lucide-react'
import Button from './Button.jsx'
import Modal from './Modal.jsx'

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirmar exclusão',
  description = 'Esta ação não pode ser desfeita.',
  confirmLabel = 'Excluir',
  loading = false,
}) {
  function handleClose() {
    if (!loading) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={handleClose} disabled={loading} data-autofocus>
            Cancelar
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-coral-50 text-coral-600 ring-1 ring-coral-200/70 dark:bg-coral-400/10 dark:text-coral-300 dark:ring-coral-400/20">
          <CircleAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
      </div>
    </Modal>
  )
}
