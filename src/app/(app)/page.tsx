import { Cog, Layers, LayoutGrid, Plug, Route, ShieldCheck, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'

const estrutura: { pasta: string; descricao: string; icone: ReactNode }[] = [
  {
    pasta: 'app/',
    descricao: 'Rotas, layouts e páginas (App Router). Grupos (app) e (auth) já criados.',
    icone: <Route className="h-5 w-5" />,
  },
  {
    pasta: 'app/api/',
    descricao: 'Route handlers — a fronteira HTTP que traduz a requisição e delega ao server.',
    icone: <Plug className="h-5 w-5" />,
  },
  {
    pasta: 'server/',
    descricao:
      'Backend por domínio: o controller orquestra, o service tem a regra de negócio e o schema valida a entrada.',
    icone: <Layers className="h-5 w-5" />,
  },
  {
    pasta: 'server/db · http · auth/',
    descricao:
      'Infra do backend compartilhada: client do Prisma, erros HTTP padronizados e sessão/Auth.',
    icone: <Cog className="h-5 w-5" />,
  },
  {
    pasta: 'shared/components/',
    descricao: 'Atomic Design: atoms, molecules e organisms para a UI padronizada.',
    icone: <LayoutGrid className="h-5 w-5" />,
  },
  {
    pasta: 'shared/lib/',
    descricao: 'Utilitários, clients e helpers reaproveitados por todo o projeto.',
    icone: <Wrench className="h-5 w-5" />,
  },
]

const passos = [
  { comando: 'yarn dev:up', texto: 'Sobe os serviços de desenvolvimento (Docker).' },
  { comando: 'yarn dev', texto: 'Inicia o Next.js em modo desenvolvimento.' },
  { comando: 'yarn lint', texto: 'Roda o ESLint antes de commitar.' },
]

function HeroSection() {
  return (
    <header className="text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-4 py-1.5 text-xs font-medium tracking-wide text-slate-500 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        FH Boilerplate · pronto para o MVP
      </span>

      <h1 className="mt-6 bg-gradient-to-r from-slate-900 to-slate-500 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl dark:from-white dark:to-slate-400">
        Bem-vindo ao Boilerplate
      </h1>

      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
        Um ponto de partida padronizado para o time construir o MVP e passar o bastão sem atrito. A
        estrutura abaixo já está no lugar — é só começar a desenvolver.
      </p>
    </header>
  )
}

function EstruturaSection() {
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-slate-400">
        Estrutura do projeto
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {estrutura.map(({ pasta, descricao, icone }) => (
          <article
            key={pasta}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-slate-900 group-hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-white dark:group-hover:text-slate-900">
              {icone}
            </div>
            <h3 className="mt-4 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {pasta}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {descricao}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

function PrimeirosPassosSection() {
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-slate-400">
        Primeiros passos
      </h2>
      <ol className="space-y-3">
        {passos.map(({ comando, texto }, i) => (
          <li
            key={comando}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
              {i + 1}
            </span>
            <code className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              {comando}
            </code>
            <span className="text-sm text-slate-500 dark:text-slate-400">{texto}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function SonarQubeComandos() {
  return (
    <div className="grid gap-px bg-slate-100 sm:grid-cols-2 dark:bg-slate-800">
      <div className="bg-white p-5 dark:bg-slate-900">
        <code className="inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          yarn sonar
        </code>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Sobe o servidor SonarQube e roda a primeira análise. Dashboard em{' '}
          <span className="font-mono text-slate-600 dark:text-slate-300">localhost:9000</span>.
        </p>
      </div>
      <div className="bg-white p-5 dark:bg-slate-900">
        <code className="inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          yarn sonar:scan
        </code>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Reanalisa o código com o servidor já no ar. Ao terminar, use{' '}
          <span className="font-mono text-slate-600 dark:text-slate-300">yarn sonar:down</span> para
          encerrar.
        </p>
      </div>
    </div>
  )
}

function QualidadeCodigoSection() {
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-slate-400">
        Qualidade de código
      </h2>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-4 border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              SonarQube{' '}
              <span className="ml-2 align-middle text-xs font-normal text-slate-400">
                opcional · para testes locais
              </span>
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Análise estática de bugs, code smells e vulnerabilidades. Roda 100% local via Docker —
              nada é enviado para fora.
            </p>
          </div>
        </div>
        <SonarQubeComandos />
      </div>
    </section>
  )
}

function RodapeBoilerplate() {
  return (
    <footer className="mt-16 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
      Consulte o <span className="font-mono text-slate-500 dark:text-slate-300">AGENTS.md</span>{' '}
      antes de escrever código. Bom desenvolvimento! 🚀
    </footer>
  )
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-16 text-slate-800 dark:from-slate-950 dark:to-slate-900 dark:text-slate-200">
      <div className="mx-auto max-w-5xl">
        <HeroSection />
        <EstruturaSection />
        <PrimeirosPassosSection />
        <QualidadeCodigoSection />
        <RodapeBoilerplate />
      </div>
    </main>
  )
}
