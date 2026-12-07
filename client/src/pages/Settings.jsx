import {
  CloudSun,
  History,
  Lock,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  Thermometer,
  Trash2,
  User,
  Waves,
  Wind,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import FormAlert from '../components/FormAlert.jsx'
import Input, { PasswordInput, Select } from '../components/Input.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RevealGroup from '../components/RevealGroup.jsx'
import { Skeleton } from '../components/Skeleton.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useAuth } from '../hooks/useAuth.js'
import { useTheme } from '../hooks/useTheme.js'
import { useToast } from '../hooks/useToast.js'
import { TEMPERATURE_UNITS, WIND_UNITS } from '../lib/constants.js'
import { formatDateTime } from '../lib/format.js'
import { isValidEmail } from '../lib/validation.js'
import { api } from '../services/api.js'

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <Icon
        className="mt-0.5 h-5 w-5 shrink-0 text-ink-500 dark:text-ink-300"
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <div>
        <h2 className="text-lg font-semibold text-ink-950 dark:text-white">{title}</h2>
        <p className="mt-1 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function Settings() {
  const { user, updateUser, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const historyQuery = useApiQuery('/history?limit=10')

  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  })
  const [profileErrors, setProfileErrors] = useState({})
  const [profileServerError, setProfileServerError] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordServerError, setPasswordServerError] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  const [units, setUnits] = useState({
    temperatureUnit: user?.temperatureUnit ?? 'celsius',
    windUnit: user?.windUnit ?? 'kmh',
  })
  const [unitsSaving, setUnitsSaving] = useState(false)

  const [clearHistoryOpen, setClearHistoryOpen] = useState(false)
  const [clearHistoryLoading, setClearHistoryLoading] = useState(false)

  const history = historyQuery.data ?? []

  function updateProfile(field, value) {
    setProfile((current) => ({ ...current, [field]: value }))
    setProfileErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleProfileSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const name = profile.name.trim()
    const email = profile.email.trim()

    if (name.length < 2) nextErrors.name = 'O nome deve ter pelo menos 2 caracteres.'
    if (!isValidEmail(email)) nextErrors.email = 'Informe um e-mail válido.'

    if (Object.keys(nextErrors).length > 0) {
      setProfileErrors(nextErrors)
      return
    }

    setProfileSaving(true)
    setProfileServerError('')

    try {
      const response = await api.patch('/auth/me', { name, email })
      updateUser(response.data.user)
      setProfile({ name: response.data.user.name, email: response.data.user.email })
      toast.success('Perfil atualizado.')
    } catch (error) {
      setProfileServerError(error.message)
      const fieldErrors = error.details?.fieldErrors ?? {}
      const mapped = {}

      for (const field of ['name', 'email']) {
        if (fieldErrors[field]?.[0]) mapped[field] = fieldErrors[field][0]
      }

      if (Object.keys(mapped).length > 0) setProfileErrors(mapped)
    } finally {
      setProfileSaving(false)
    }
  }

  function updatePassword(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }))
    setPasswordErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    const nextErrors = {}

    if (!passwordForm.currentPassword) {
      nextErrors.currentPassword = 'Informe a senha atual.'
    }
    if (passwordForm.newPassword.length < 6) {
      nextErrors.newPassword = 'A nova senha deve ter pelo menos 6 caracteres.'
    } else if (passwordForm.newPassword === passwordForm.currentPassword) {
      nextErrors.newPassword = 'A nova senha precisa ser diferente da atual.'
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      nextErrors.confirmPassword = 'As senhas não coincidem.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors)
      return
    }

    setPasswordSaving(true)
    setPasswordServerError('')

    try {
      await api.patch('/auth/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Senha atualizada com sucesso.')
    } catch (error) {
      setPasswordServerError(error.message)
      const fieldErrors = error.details?.fieldErrors ?? {}
      const mapped = {}

      for (const field of ['currentPassword', 'newPassword']) {
        if (fieldErrors[field]?.[0]) mapped[field] = fieldErrors[field][0]
      }

      if (Object.keys(mapped).length > 0) setPasswordErrors(mapped)
    } finally {
      setPasswordSaving(false)
    }
  }

  async function handleUnitsSubmit(event) {
    event.preventDefault()
    setUnitsSaving(true)

    try {
      const response = await api.patch('/auth/me', units)
      updateUser(response.data.user)
      toast.success('Preferências de unidades salvas.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUnitsSaving(false)
    }
  }

  async function handleClearHistory() {
    setClearHistoryLoading(true)

    try {
      await api.delete('/history')
      setClearHistoryOpen(false)
      historyQuery.reload()
      toast.success('Histórico de buscas limpo.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setClearHistoryLoading(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Conta e preferências"
        title="Configurações"
        description="Atualize seus dados, escolha as unidades e gerencie o histórico e a segurança da conta."
      />

      <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <RevealGroup className="min-w-0 space-y-8">
          <Card className="p-6 sm:p-8">
            <SectionTitle
              icon={User}
              title="Perfil"
              description="Seu nome aparece no painel e nos alertas."
            />

            <div className="mb-6 flex items-center gap-4 rounded-2xl bg-white/60 p-5 dark:bg-white/[0.04]">
              <Avatar name={user?.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-ink-950 dark:text-white">
                  {user?.name}
                </p>
                <p className="truncate text-[12px] text-ink-500 dark:text-ink-300">
                  Conta criada em {formatDateTime(user?.createdAt)}
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4" noValidate>
              <FormAlert message={profileServerError} />

              <Input
                label="Nome completo"
                icon={User}
                value={profile.name}
                onChange={(event) => updateProfile('name', event.target.value)}
                error={profileErrors.name}
                required
                autoComplete="name"
                maxLength={120}
              />

              <Input
                label="E-mail"
                type="email"
                icon={Mail}
                value={profile.email}
                onChange={(event) => updateProfile('email', event.target.value)}
                error={profileErrors.email}
                required
                autoComplete="email"
                inputMode="email"
              />

              <div className="flex justify-end">
                <Button type="submit" size="sm" loading={profileSaving}>
                  Salvar perfil
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 sm:p-8">
            <SectionTitle
              icon={ShieldCheck}
              title="Segurança"
              description="Troque sua senha periodicamente e não compartilhe as credenciais."
            />

            <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
              <FormAlert message={passwordServerError} />

              <PasswordInput
                label="Senha atual"
                icon={Lock}
                value={passwordForm.currentPassword}
                onChange={(event) => updatePassword('currentPassword', event.target.value)}
                error={passwordErrors.currentPassword}
                required
                autoComplete="current-password"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordInput
                  label="Nova senha"
                  icon={Lock}
                  value={passwordForm.newPassword}
                  onChange={(event) => updatePassword('newPassword', event.target.value)}
                  error={passwordErrors.newPassword}
                  hint="Mínimo de 6 caracteres."
                  required
                  autoComplete="new-password"
                />

                <PasswordInput
                  label="Confirmar nova senha"
                  icon={Lock}
                  value={passwordForm.confirmPassword}
                  onChange={(event) =>
                    updatePassword('confirmPassword', event.target.value)
                  }
                  error={passwordErrors.confirmPassword}
                  required
                  autoComplete="new-password"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="sm" loading={passwordSaving}>
                  Alterar senha
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <SectionTitle
                icon={History}
                title="Histórico de buscas"
                description="As últimas cidades e praias que você abriu."
              />
              <Button
                variant="softDanger"
                size="sm"
                icon={Trash2}
                onClick={() => setClearHistoryOpen(true)}
                disabled={history.length === 0}
              >
                Limpar
              </Button>
            </div>

            {historyQuery.loading ? (
              <div className="space-y-2" aria-hidden="true">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : history.length === 0 ? (
              <p className="rounded-2xl bg-white/60 px-4 py-8 text-center text-[13px] text-ink-500 dark:bg-white/[0.04] dark:text-ink-300">
                Nenhuma busca registrada ainda. Abra uma cidade ou praia para começar.
              </p>
            ) : (
              <ul className="space-y-1">
                {history.map((entry) => (
                  <li key={entry.id}>
                    {entry.city ? (
                      <Link
                        to={`/cidades/${entry.city.slug}`}
                        className="flex items-center gap-3 rounded-full px-3 py-2.5 transition-colors hover:bg-white/60 dark:hover:bg-white/[0.05]"
                      >
                        <History
                          className="h-4 w-4 shrink-0 text-ink-500 dark:text-ink-300"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate text-[14px] text-ink-900 dark:text-ink-100">
                          {entry.city.name}
                        </span>
                        <span className="text-[11px] text-ink-500 dark:text-ink-300">
                          {formatDateTime(entry.createdAt)}
                        </span>
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <History
                          className="h-4 w-4 shrink-0 text-ink-500 dark:text-ink-300"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate text-[14px] text-ink-900 dark:text-ink-100">
                          {entry.query}
                        </span>
                        <span className="text-[11px] text-ink-500 dark:text-ink-300">
                          {formatDateTime(entry.createdAt)}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </RevealGroup>

        <RevealGroup as="aside" className="min-w-0 space-y-8">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Thermometer
                className="h-5 w-5 text-ink-500 dark:text-ink-300"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Unidades</h2>
            </div>
            <p className="mt-1 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
              As preferências ficam salvas na sua conta.
            </p>

            <form onSubmit={handleUnitsSubmit} className="mt-5 space-y-4">
              <Select
                label="Temperatura"
                value={units.temperatureUnit}
                onChange={(event) =>
                  setUnits((current) => ({
                    ...current,
                    temperatureUnit: event.target.value,
                  }))
                }
              >
                {TEMPERATURE_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label} ({unit.short})
                  </option>
                ))}
              </Select>

              <Select
                label="Velocidade do vento"
                value={units.windUnit}
                onChange={(event) =>
                  setUnits((current) => ({ ...current, windUnit: event.target.value }))
                }
              >
                {WIND_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label} ({unit.short})
                  </option>
                ))}
              </Select>

              <Button
                type="submit"
                variant="secondary"
                size="sm"
                fullWidth
                loading={unitsSaving}
                icon={Wind}
              >
                Salvar unidades
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Aparência</h2>
            <p className="mt-1 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
              O tema fica salvo neste navegador.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Tema da interface">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[12px] font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200'
                    : 'bg-white/60 text-ink-500 hover:bg-white dark:bg-white/[0.04] dark:text-ink-300 dark:hover:bg-white/[0.08]'
                }`}
              >
                <Sun className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                Claro
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-[12px] font-medium transition-colors ${
                  theme === 'dark'
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200'
                    : 'bg-white/60 text-ink-500 hover:bg-white dark:bg-white/[0.04] dark:text-ink-300 dark:hover:bg-white/[0.08]'
                }`}
              >
                <Moon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                Escuro
              </button>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Sessão</h2>
            <p className="mt-1 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
              Você está conectado como{' '}
              <strong className="font-medium text-ink-700 dark:text-ink-100">
                {user?.email}
              </strong>
              .
            </p>
            <Button
              variant="softDanger"
              size="sm"
              icon={LogOut}
              onClick={handleLogout}
              fullWidth
              className="mt-5"
            >
              Sair da conta
            </Button>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <CloudSun
                className="h-5 w-5 text-ink-500 dark:text-ink-300"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Sobre os dados</h2>
            </div>
            <ul className="mt-4 space-y-3 text-[12px] leading-5 text-ink-500 dark:text-ink-300">
              <li className="flex items-start gap-2">
                <Waves
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-500 dark:text-ink-300"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                Clima e mar vêm da Open-Meteo, com cache de 10 minutos no servidor.
              </li>
              <li className="flex items-start gap-2">
                <Sun
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-500 dark:text-ink-300"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                As classificações de banho, surf e barco são orientativas.
              </li>
              <li className="flex items-start gap-2">
                <Waves
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-500 dark:text-ink-300"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                A tábua de marés não está disponível na fonte atual.
              </li>
            </ul>
          </Card>
        </RevealGroup>
      </div>

      <ConfirmDialog
        open={clearHistoryOpen}
        onClose={() => setClearHistoryOpen(false)}
        onConfirm={handleClearHistory}
        loading={clearHistoryLoading}
        title="Limpar histórico"
        confirmLabel="Limpar histórico"
        description="Todas as buscas e cidades abertas serão removidas do seu histórico. Essa ação não pode ser desfeita."
      />
    </div>
  )
}
