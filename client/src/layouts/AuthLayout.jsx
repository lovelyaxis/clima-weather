import {
  BellRing,
  CloudSun,
  Moon,
  Sun,
  Waves,
} from 'lucide-react'
import { Outlet } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { useTheme } from '../hooks/useTheme.js'

const FEATURES = [
  {
    icon: CloudSun,
    title: 'Previsão por cidade',
    description: 'Clima atual, próximas 48 horas e tendência dos próximos 7 dias.',
  },
  {
    icon: Waves,
    title: 'Condições do mar',
    description: 'Ondas, vento e temperatura da água com leitura para banho, surf e barco.',
  },
  {
    icon: BellRing,
    title: 'Alertas personalizados',
    description: 'Avise quando a chuva, o vento ou as ondas passarem do limite que você definir.',
  },
]

export default function AuthLayout() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-ink-950 px-10 py-12 lg:flex lg:flex-col xl:px-14">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_5%,rgba(23,175,159,0.25),transparent_40%),radial-gradient(circle_at_90%_90%,rgba(244,85,46,0.12),transparent_45%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute -right-40 top-32 h-[26rem] w-[26rem] rounded-full border border-white/10"
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 top-48 h-[18rem] w-[18rem] rounded-full border border-white/10"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Logo inverted />
        </div>

        <div className="relative z-10 my-auto max-w-xl py-14">
          <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-300">
            <Waves className="h-4 w-4" aria-hidden="true" />
            Clima e mar, sem surpresa
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white xl:text-5xl">
            O litoral inteiro
            <span className="block text-brand-300">na sua tela.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
            Acompanhe Caraguatatuba, São Sebastião, Ilhabela e Ubatuba com previsão
            detalhada, condições do mar e alertas que fazem sentido para o seu dia.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-brand-300 ring-1 ring-white/10">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-400">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} Litoral Norte Weather</span>
          <span>Feito para quem vive o litoral.</span>
        </div>
      </section>

      <section className="relative flex min-h-screen flex-col bg-canvas dark:bg-canvas-dark">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_75%_0%,rgba(23,175,159,0.12),transparent_60%)]"
          aria-hidden="true"
        />

        <div className="relative flex h-20 shrink-0 items-center justify-between px-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white/70 text-slate-500 shadow-sm backdrop-blur transition hover:bg-white hover:text-ink-950 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <main className="relative flex flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-md animate-fade-up">
            <Outlet />
          </div>
        </main>

        <footer className="relative px-5 py-5 text-center text-[11px] text-slate-400 sm:px-8">
          © {new Date().getFullYear()} Litoral Norte Weather · clima e mar
        </footer>
      </section>
    </div>
  )
}
