import { Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import FormAlert from '../components/FormAlert.jsx'
import Input, { PasswordInput } from '../components/Input.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { validateRegister } from '../lib/validation.js'

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateRegister(form)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setServerError('')

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card p-6 sm:p-8">
      <div className="mb-8">
        <p className="eyebrow">Comece agora</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
          Crie sua conta
        </h2>
        <p className="mt-3 text-[15px] leading-6 text-ink-500 dark:text-ink-300">
          Um espaço para acompanhar o tempo, o mar e criar alertas do seu jeito.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormAlert message={serverError} />

        <Input
          label="Nome completo"
          icon={User}
          placeholder="Como podemos chamar você?"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={errors.name}
          required
          autoComplete="name"
          autoFocus
          maxLength={120}
        />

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
          inputMode="email"
        />

        <PasswordInput
          label="Senha"
          icon={Lock}
          placeholder="Mínimo de 6 caracteres"
          value={form.password}
          onChange={(event) => updateField('password', event.target.value)}
          error={errors.password}
          hint="Use pelo menos 6 caracteres."
          required
          autoComplete="new-password"
        />

        <PasswordInput
          label="Confirmar senha"
          icon={Lock}
          placeholder="Repita a senha"
          value={form.confirmPassword}
          onChange={(event) => updateField('confirmPassword', event.target.value)}
          error={errors.confirmPassword}
          required
          autoComplete="new-password"
        />

        <Button type="submit" fullWidth loading={submitting} className="mt-2">
          Criar conta
        </Button>
      </form>

      <p className="mt-7 text-center text-[13px] text-ink-500 dark:text-ink-300">
        Já tem uma conta?{' '}
        <Link
          to="/login"
          className="font-medium text-brand-600 underline-offset-4 hover:underline dark:text-brand-300"
        >
          Entrar
        </Link>
      </p>

      <div className="mt-7 flex items-start gap-2.5 rounded-2xl bg-white/70 p-4 text-[11px] leading-5 text-ink-500 dark:bg-white/[0.04] dark:text-ink-300">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-ink-500 dark:text-ink-300"
          strokeWidth={1.7}
          aria-hidden="true"
        />
        <p>
          Sua senha é protegida com bcrypt e seus favoritos, alertas e histórico
          ficam isolados dos demais usuários.
        </p>
      </div>
    </div>
  )
}
