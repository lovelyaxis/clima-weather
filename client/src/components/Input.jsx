import { ChevronDown, CircleAlert, Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

function getErrorText(error) {
  if (Array.isArray(error)) return error[0]
  return error
}

function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
  hideLabel = false,
  className = '',
}) {
  const errorText = getErrorText(error)

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : 'label-text mb-1.5 block'}
      >
        {label}
        {required ? (
          <span className="ml-0.5 text-coral-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {errorText ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral-600 dark:text-coral-400"
        >
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {errorText}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export default function Input({
  id,
  label,
  error,
  hint,
  required = false,
  icon: Icon,
  trailing,
  className = '',
  hideLabel = false,
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorText = getErrorText(error)
  const describedBy = errorText
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <Field
      id={inputId}
      label={label}
      error={errorText}
      hint={hint}
      required={required}
      hideLabel={hideLabel}
      className={className}
    >
      <div className="relative">
        {Icon ? (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
        ) : null}
        <input
          id={inputId}
          required={false}
          aria-required={required || undefined}
          aria-invalid={errorText ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field-control ${errorText ? 'field-control-error' : ''} ${Icon ? 'pl-10' : ''} ${trailing ? 'pr-11' : ''}`}
          {...props}
        />
        {trailing ? (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>
        ) : null}
      </div>
    </Field>
  )
}

export function PasswordInput(props) {
  const [visible, setVisible] = useState(false)

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
    />
  )
}

export function Textarea({
  id,
  label,
  error,
  hint,
  required = false,
  className = '',
  hideLabel = false,
  rows = 4,
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorText = getErrorText(error)
  const describedBy = errorText
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <Field
      id={inputId}
      label={label}
      error={errorText}
      hint={hint}
      required={required}
      hideLabel={hideLabel}
      className={className}
    >
      <textarea
        id={inputId}
        rows={rows}
        required={false}
        aria-required={required || undefined}
        aria-invalid={errorText ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`field-control resize-y ${errorText ? 'field-control-error' : ''}`}
        {...props}
      />
    </Field>
  )
}

export function Select({
  id,
  label,
  error,
  hint,
  required = false,
  className = '',
  hideLabel = false,
  children,
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorText = getErrorText(error)
  const describedBy = errorText
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <Field
      id={inputId}
      label={label}
      error={errorText}
      hint={hint}
      required={required}
      hideLabel={hideLabel}
      className={className}
    >
      <div className="relative">
        <select
          id={inputId}
          required={false}
          aria-required={required || undefined}
          aria-invalid={errorText ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field-control appearance-none pr-10 ${errorText ? 'field-control-error' : ''}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </Field>
  )
}

export function Checkbox({ label, description, className = '', ...props }) {
  const generatedId = useId()
  const id = props.id ?? generatedId

  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-slate-600 ${className}`}
    >
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 accent-brand-600 dark:border-slate-600 dark:bg-slate-900"
        {...props}
      />
      <span>
        <span className="block text-sm font-semibold text-ink-900 dark:text-slate-100">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
}
