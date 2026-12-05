import {
  BellRing,
  CircleAlert,
  CircleCheck,
  CloudRain,
  Pencil,
  Plus,
  Trash2,
  Waves,
  Wind,
} from 'lucide-react'
import { useState } from 'react'
import AlertFormModal from '../components/AlertFormModal.jsx'
import { Badge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { Skeleton } from '../components/Skeleton.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useUnits } from '../hooks/useUnits.js'
import { useToast } from '../hooks/useToast.js'
import { formatRain, formatWave, formatWind } from '../lib/units.js'
import { api } from '../services/api.js'

function ActiveSwitch({ checked, onChange, busy, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={busy}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
      } ${busy ? 'animate-pulse' : ''}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
        aria-hidden="true"
      />
    </button>
  )
}

function ThresholdChip({ children }) {
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300">
      {children}
    </span>
  )
}

export default function Alerts() {
  const { data: alerts, loading, error, reload } = useApiQuery('/alerts')
  const { windUnit } = useUnits()
  const toast = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const list = alerts ?? []
  const triggeredCount = list.filter((alert) => alert.triggered).length

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(alert) {
    setEditing(alert)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
  }

  function handleSaved(wasEditing) {
    closeForm()
    reload()
    toast.success(wasEditing ? 'Alerta atualizado.' : 'Alerta criado.')
  }

  async function handleToggle(alert) {
    setBusyId(alert.id)

    try {
      await api.patch(`/alerts/${alert.id}`, { active: !alert.active })
      toast.success(!alert.active ? 'Alerta reativado.' : 'Alerta pausado.')
      reload()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleting) return
    setDeleteLoading(true)

    try {
      await api.delete(`/alerts/${deleting.id}`)
      setDeleting(null)
      toast.success('Alerta excluído.')
      reload()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Condições sob controle"
        title="Alertas"
        description="Defina limites de chuva, vento e ondas. O painel mostra quando uma condição passa do que você considera seguro."
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Novo alerta
          </Button>
        }
      />

      <Card className="p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-ink-950 dark:text-white">
              Como os alertas são avaliados
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              A chuva considera a maior probabilidade prevista para as próximas 24
              horas. O vento e as ondas usam as condições atuais da cidade.
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-400/10 dark:text-sky-200">
            <CloudRain className="h-4 w-4" aria-hidden="true" />
            Chuva · próximas 24h
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] font-semibold text-slate-700 dark:bg-white/[0.03] dark:text-slate-200">
            <Wind className="h-4 w-4" aria-hidden="true" />
            Vento · agora
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[11px] font-semibold text-brand-800 dark:bg-brand-400/10 dark:text-brand-200">
            <Waves className="h-4 w-4" aria-hidden="true" />
            Ondas · agora
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-4" aria-hidden="true">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar os alertas"
          message={error.message}
          onRetry={reload}
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="Nenhum alerta criado"
          description="Crie um alerta para ser avisado quando a chuva, o vento ou as ondas passarem do limite que você definir."
          action={
            <Button size="sm" icon={Plus} onClick={openCreate}>
              Criar primeiro alerta
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-medium text-slate-400">
              {list.length} {list.length === 1 ? 'alerta cadastrado' : 'alertas cadastrados'}
              {triggeredCount > 0 ? ` · ${triggeredCount} disparado${triggeredCount === 1 ? '' : 's'}` : ''}
            </p>
          </div>

          <div className="space-y-4">
            {list.map((alert) => (
              <Card
                key={alert.id}
                className={`p-5 ${
                  alert.triggered
                    ? 'border-coral-200/80 dark:border-coral-400/25'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                          alert.triggered
                            ? 'bg-coral-50 text-coral-600 dark:bg-coral-400/10 dark:text-coral-300'
                            : 'bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300'
                        }`}
                      >
                        <BellRing className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-ink-950 dark:text-white">
                          {alert.name}
                        </h2>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {alert.city.name}
                        </p>
                      </div>
                      {alert.triggered ? (
                        <Badge tone="danger" dot>
                          Disparado
                        </Badge>
                      ) : alert.active ? (
                        <Badge tone="success" dot>
                          Monitorando
                        </Badge>
                      ) : (
                        <Badge tone="neutral">Pausado</Badge>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {alert.thresholds.rainProbability !== null ? (
                        <ThresholdChip>
                          Chuva ≥ {alert.thresholds.rainProbability}%
                        </ThresholdChip>
                      ) : null}
                      {alert.thresholds.windSpeed !== null ? (
                        <ThresholdChip>
                          Vento ≥ {formatWind(alert.thresholds.windSpeed, windUnit)}
                        </ThresholdChip>
                      ) : null}
                      {alert.thresholds.waveHeight !== null ? (
                        <ThresholdChip>
                          Ondas ≥ {formatWave(alert.thresholds.waveHeight)}
                        </ThresholdChip>
                      ) : null}
                    </div>

                    <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                      Agora: chuva {formatRain(alert.current.rainProbability)} · vento{' '}
                      {formatWind(alert.current.windSpeed, windUnit)} · ondas{' '}
                      {formatWave(alert.current.waveHeight)}
                    </p>

                    {alert.triggered ? (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-coral-200/70 bg-coral-50/70 px-3 py-2.5 dark:border-coral-400/20 dark:bg-coral-400/10">
                        <CircleAlert
                          className="h-4 w-4 shrink-0 text-coral-600 dark:text-coral-300"
                          aria-hidden="true"
                        />
                        {alert.matches.map((match) => {
                          const actual =
                            match.type === 'rain'
                              ? formatRain(match.actual)
                              : match.type === 'wind'
                                ? formatWind(match.actual, windUnit)
                                : formatWave(match.actual)
                          const threshold =
                            match.type === 'rain'
                              ? `${match.threshold}%`
                              : match.type === 'wind'
                                ? formatWind(match.threshold, windUnit)
                                : formatWave(match.threshold)

                          return (
                            <span
                              key={match.type}
                              className="text-[11px] font-semibold text-coral-800 dark:text-coral-200"
                            >
                              {match.label}: {actual} ≥ {threshold}
                            </span>
                          )
                        })}
                      </div>
                    ) : alert.active ? (
                      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                        <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Dentro dos limites definidos.
                      </p>
                    ) : (
                      <p className="mt-3 text-[11px] font-medium text-slate-400">
                        Alerta pausado. Reative para voltar a monitorar.
                      </p>
                    )}

                    {alert.conditionsUnavailable ? (
                      <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">
                        Algumas condições estão indisponíveis agora; a avaliação pode estar incompleta.
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 sm:shrink-0">
                    <ActiveSwitch
                      checked={alert.active}
                      busy={busyId === alert.id}
                      label={alert.active ? `Pausar ${alert.name}` : `Reativar ${alert.name}`}
                      onChange={() => handleToggle(alert)}
                    />
                    <button
                      type="button"
                      onClick={() => openEdit(alert)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-400/10 dark:hover:text-brand-300"
                      aria-label={`Editar ${alert.name}`}
                      title="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(alert)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-coral-50 hover:text-coral-700 dark:hover:bg-coral-400/10 dark:hover:text-coral-300"
                      aria-label={`Excluir ${alert.name}`}
                      title="Excluir"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {formOpen ? (
        <AlertFormModal
          alert={editing}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Excluir alerta"
        confirmLabel="Excluir alerta"
        description={
          deleting
            ? `O alerta "${deleting.name}" será removido permanentemente.`
            : ''
        }
      />
    </div>
  )
}
