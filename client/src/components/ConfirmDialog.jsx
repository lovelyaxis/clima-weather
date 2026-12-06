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
      <div className="flex items-start gap-3 pb-4">
        <CircleAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-coral-600 dark:text-coral-300"
          strokeWidth={1.7}
          aria-hidden="true"
        />
        <p className="text-sm leading-6 text-ink-500 dark:text-ink-300">{description}</p>
      </div>
    </Modal>
  )
}
