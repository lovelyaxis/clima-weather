import { BellRing, CloudSun, Moon, Sun, Waves } from 'lucide-react'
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
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_0.95fr] dark:bg-black">
      <section className="hidden min-h-screen flex-col bg-surface px-12 py-12 lg:flex xl:px-16">
        <div>
          <Logo />
        </div>

        <div className="my-auto max-w-xl py-16">
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink-950 xl:text-6xl dark:text-white">
            O litoral inteiro
            <span className="block text-ink-500 dark:text-ink-300">na sua tela.</span>
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-[1.55] text-ink-500 dark:text-ink-300">
            Acompanhe Caraguatatuba, São Sebastião, Ilhabela e Ubatuba com previsão
            detalhada, condições do mar e alertas que fazem sentido para o seu dia.
          </p>

          <ul className="mt-14 space-y-8">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-4">
                <Icon
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[15px] font-medium text-ink-950 dark:text-white">
                    {title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-ink-500 dark:text-ink-300">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between border-t border-black/5 pt-6 text-[11px] text-ink-500 dark:border-white/10 dark:text-ink-300">
          <span>© {new Date().getFullYear()} Litoral Norte Weather</span>
          <span>Feito para quem vive o litoral.</span>
        </div>
      </section>

      <section className="flex min-h-screen flex-col bg-white dark:bg-black">
        <div className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {isDark ? (
              <Sun className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-md animate-fade-up">
            <Outlet />
          </div>
        </main>

        <footer className="px-5 py-5 text-center text-[11px] text-ink-500 sm:px-8">
          © {new Date().getFullYear()} Litoral Norte Weather · clima e mar
        </footer>
      </section>
    </div>
  )
}
