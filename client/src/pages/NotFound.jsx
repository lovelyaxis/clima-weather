import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Logo from '../components/Logo.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function NotFound() {
  const { user } = useAuth()

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvas dark:bg-canvas-dark">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(23,175,159,0.16),transparent_55%)]"
        aria-hidden="true"
      />
      <header className="relative flex h-20 items-center px-5 sm:px-8">
        <Logo />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-5 py-12">
        <div className="max-w-lg text-center">
          <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-200/70 dark:bg-brand-400/10 dark:text-brand-300 dark:ring-brand-400/20">
            <Compass className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="text-7xl font-extrabold tracking-tighter text-brand-600/25 dark:text-brand-300/20">
            404
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-ink-950 dark:text-white sm:text-3xl">
            Essa página saiu da rota
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            O endereço que você tentou abrir não existe ou foi movido. Volte para
            o painel e continue de onde parou.
          </p>
          <div className="mt-7 flex justify-center">
            <Button as={Link} to={user ? '/' : '/login'} icon={ArrowLeft}>
              {user ? 'Voltar ao painel' : 'Ir para o login'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
