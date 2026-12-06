import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import FormAlert from '../components/FormAlert.jsx'
import Input, { PasswordInput } from '../components/Input.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { validateLogin } from '../lib/validation.js'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo =
    typeof location.state?.from === 'string' ? location.state.from : '/'

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function fillDemoCredentials() {
    setForm({ email: 'teste@exemplo.com', password: '123456' })
    setErrors({})
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setServerError('')

    try {
      await login({ email: form.email.trim(), password: form.password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card p-6 sm:p-8">
      <div className="mb-8">
        <p className="eyebrow">Bem-vindo de volta</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
          Entre na sua conta
        </h2>
        <p className="mt-3 text-[15px] leading-6 text-ink-500 dark:text-ink-300">
          Acompanhe o clima, as condições do mar e os alertas das suas cidades
          favoritas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormAlert message={serverError} />

        <Input
          label="E-mail"
          type="email"
          icon={Mail}
          placeholder="voce@email.com"
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
          error={errors.email}
          required
          autoComplete="email"
          autoFocus
          inputMode="email"
        />

        <PasswordInput
          label="Senha"
          icon={Lock}
          placeholder="Sua senha"
          value={form.password}
          onChange={(event) => updateField('password', event.target.value)}
          error={errors.password}
          required
          autoComplete="current-password"
        />

        <Button type="submit" fullWidth loading={submitting} className="mt-2">
          Entrar
        </Button>
      </form>

      <p className="mt-7 text-center text-[13px] text-ink-500 dark:text-ink-300">
        Ainda não tem uma conta?{' '}
        <Link
          to="/register"
          className="font-medium text-brand-600 underline-offset-4 hover:underline dark:text-brand-300"
        >
          Criar conta
        </Link>
      </p>

      <div className="mt-7 rounded-2xl bg-white/70 p-4 dark:bg-white/[0.04]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-ink-950 dark:text-white">
              Conta de demonstração
            </p>
            <p className="mt-1 text-[11px] leading-5 text-ink-500 dark:text-ink-300">
              teste@exemplo.com · 123456
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="shrink-0 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:bg-brand-400/15 dark:text-brand-200 dark:hover:bg-brand-400/25"
          >
            Preencher
          </button>
        </div>
      </div>
    </div>
  )
}
