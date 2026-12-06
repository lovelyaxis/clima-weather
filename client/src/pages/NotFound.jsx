import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Logo from '../components/Logo.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function NotFound() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-black">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <Logo />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="max-w-lg text-center">
          <p className="text-8xl font-semibold tracking-[-0.06em] text-brand-500/80 sm:text-9xl">
            404
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-ink-950 sm:text-3xl dark:text-white">
            Essa página saiu da rota
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-ink-500 dark:text-ink-300">
            O endereço que você tentou abrir não existe ou foi movido. Volte para
            o painel e continue de onde parou.
          </p>
          <div className="mt-8 flex justify-center">
            <Button as={Link} to={user ? '/' : '/login'} icon={ArrowLeft}>
              {user ? 'Voltar ao painel' : 'Ir para o login'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
