import { useState } from 'react'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { api } from '../services/api.js'
import Button from './Button.jsx'
import FormAlert from './FormAlert.jsx'
import Input, { Checkbox, Select } from './Input.jsx'
import Modal from './Modal.jsx'

function initialForm(alert) {
  return {
    name: alert?.name ?? '',
    cityId: alert?.city?.id ? String(alert.city.id) : '',
    rainProbability:
      alert?.thresholds?.rainProbability !== null &&
      alert?.thresholds?.rainProbability !== undefined
        ? String(alert.thresholds.rainProbability)
        : '',
    windSpeed:
      alert?.thresholds?.windSpeed !== null && alert?.thresholds?.windSpeed !== undefined
        ? String(alert.thresholds.windSpeed)
        : '',
    waveHeight:
      alert?.thresholds?.waveHeight !== null &&
      alert?.thresholds?.waveHeight !== undefined
        ? String(alert.thresholds.waveHeight)
        : '',
    active: alert?.active ?? true,
  }
}

function toNullableNumber(value) {
  return value === '' ? null : Number(value)
}

export default function AlertFormModal({ alert = null, onClose, onSaved }) {
  const citiesQuery = useApiQuery('/cities')
  const [form, setForm] = useState(() => initialForm(alert))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined, _form: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const name = form.name.trim()
    const rainProbability = toNullableNumber(form.rainProbability)
    const windSpeed = toNullableNumber(form.windSpeed)
    const waveHeight = toNullableNumber(form.waveHeight)

    if (name.length < 2) {
      nextErrors.name = 'Dê um nome com pelo menos 2 caracteres.'
    }
    if (!form.cityId) {
      nextErrors.cityId = 'Escolha a cidade do alerta.'
    }
    if (
      rainProbability !== null &&
      (!Number.isFinite(rainProbability) || rainProbability < 1 || rainProbability > 100)
    ) {
      nextErrors.rainProbability = 'Informe um valor entre 1 e 100.'
    }
    if (
      windSpeed !== null &&
      (!Number.isFinite(windSpeed) || windSpeed < 1 || windSpeed > 300)
    ) {
      nextErrors.windSpeed = 'Informe um valor entre 1 e 300 km/h.'
    }
    if (
      waveHeight !== null &&
      (!Number.isFinite(waveHeight) || waveHeight < 0.1 || waveHeight > 30)
    ) {
      nextErrors.waveHeight = 'Informe um valor entre 0,1 e 30 m.'
    }
    if (
      rainProbability === null &&
      windSpeed === null &&
      waveHeight === null
    ) {
      nextErrors._form = 'Defina pelo menos uma condição: chuva, vento ou ondas.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    setServerError('')

    const payload = {
      name,
      cityId: Number(form.cityId),
      rainProbability,
      windSpeed,
      waveHeight,
      active: form.active,
    }

    try {
      if (alert) {
        await api.patch(`/alerts/${alert.id}`, payload)
      } else {
        await api.post('/alerts', payload)
      }

      onSaved(Boolean(alert))
    } catch (error) {
      setServerError(error.message)
      const fieldErrors = error.details?.fieldErrors ?? {}
      const mapped = {}

      for (const field of ['name', 'cityId', 'rainProbability', 'windSpeed', 'waveHeight', '_form']) {
        if (fieldErrors[field]?.[0]) mapped[field] = fieldErrors[field][0]
      }

      if (Object.keys(mapped).length > 0) setErrors(mapped)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={alert ? 'Editar alerta' : 'Novo alerta'}
      description="O alerta é avaliado com a chuva prevista para as próximas 24h, o vento atual e a altura das ondas agora."
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="alert-form" size="sm" loading={saving}>
            {alert ? 'Salvar alerta' : 'Criar alerta'}
          </Button>
        </div>
      }
    >
      <form id="alert-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormAlert message={serverError} />
        {errors._form ? <FormAlert message={errors._form} /> : null}
        {citiesQuery.error ? (
          <FormAlert message="Não foi possível carregar as cidades agora." />
        ) : null}

        <Input
          label="Nome do alerta"
          placeholder="Ex.: Mar agitado no fim de semana"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={errors.name}
          required
          maxLength={120}
          autoFocus
        />

        <Select
          label="Cidade"
          value={form.cityId}
          onChange={(event) => updateField('cityId', event.target.value)}
          error={errors.cityId}
          required
          disabled={citiesQuery.loading}
        >
          <option value="">
            {citiesQuery.loading ? 'Carregando cidades...' : 'Selecione uma cidade'}
          </option>
          {(citiesQuery.data ?? []).map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </Select>

        <fieldset className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
          <legend className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Condições do alerta
          </legend>
          <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            Preencha pelo menos uma condição. O alerta dispara quando o valor
            previsto ou atual alcançar o limite.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Input
              label="Chuva acima de (%)"
              type="number"
              min="1"
              max="100"
              step="1"
              placeholder="Ex.: 70"
              value={form.rainProbability}
              onChange={(event) => updateField('rainProbability', event.target.value)}
              error={errors.rainProbability}
            />
            <Input
              label="Vento acima de (km/h)"
              type="number"
              min="1"
              max="300"
              step="1"
              placeholder="Ex.: 30"
              value={form.windSpeed}
              onChange={(event) => updateField('windSpeed', event.target.value)}
              error={errors.windSpeed}
            />
            <Input
              label="Ondas acima de (m)"
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              placeholder="Ex.: 1.5"
              value={form.waveHeight}
              onChange={(event) => updateField('waveHeight', event.target.value)}
              error={errors.waveHeight}
            />
          </div>
        </fieldset>

        <Checkbox
          label="Manter alerta ativo"
          description="Desative para pausar as verificações sem apagar o alerta."
          checked={form.active}
          onChange={(event) => updateField('active', event.target.checked)}
        />
      </form>
    </Modal>
  )
}
