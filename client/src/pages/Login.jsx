import { Lock, Mail, Sparkles } from 'lucide-react'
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
      <div className="mb-7">
        <p className="eyebrow">Bem-vindo de volta</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-950 dark:text-white">
          Entre na sua conta
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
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

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Ainda não tem uma conta?{' '}
        <Link
          to="/register"
          className="font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
        >
          Criar conta
        </Link>
      </p>

      <div className="mt-6 rounded-2xl border border-brand-200/70 bg-brand-50/70 p-4 dark:border-brand-400/20 dark:bg-brand-400/[0.07]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold text-brand-900 dark:text-brand-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Conta de demonstração
            </p>
            <p className="mt-1 text-[11px] leading-5 text-brand-800/80 dark:text-brand-200/70">
              teste@exemplo.com · 123456
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="shrink-0 rounded-lg border border-brand-300/70 bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-brand-800 transition hover:bg-white dark:border-brand-400/20 dark:bg-white/5 dark:text-brand-200 dark:hover:bg-white/10"
          >
            Preencher
          </button>
        </div>
      </div>
    </div>
  )
}
