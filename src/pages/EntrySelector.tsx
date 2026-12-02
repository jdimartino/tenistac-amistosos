import { Link } from 'react-router-dom';

const options = [
  {
    title: 'Acompañantes de Amistosos',
    description: 'Organiza y consulta los acompañantes para los partidos amistosos.',
    to: '/acompanantes',
    action: 'Próximamente',
    icon: '👥',
  },
  {
    title: 'Reserva de Canchas por Equipo',
    description: 'Consulta el calendario y gestiona las solicitudes de cancha de tu equipo.',
    to: '/reservas',
    action: 'Entrar a reservas',
    icon: '🎾',
  },
];

export const EntrySelector = () => (
  <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 px-4 py-12 text-white">
    <div className="w-full max-w-5xl">
      <header className="mb-10 text-center sm:mb-14">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-green-200">Tenis Táchira</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">¿Qué deseas hacer?</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-green-100 sm:text-lg">
          Elige una opción para continuar.
        </p>
      </header>

      <section aria-label="Opciones del portal" className="grid gap-5 md:grid-cols-2">
        {options.map((option) => (
          <Link
            key={option.to}
            to={option.to}
            className="group flex min-h-64 flex-col rounded-3xl border border-white/15 bg-white p-7 text-gray-900 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300 sm:p-9"
          >
            <span aria-hidden="true" className="mb-6 text-4xl">{option.icon}</span>
            <h2 className="text-xl font-bold sm:text-2xl">{option.title}</h2>
            <p className="mt-3 flex-1 leading-relaxed text-gray-600">{option.description}</p>
            <span className="mt-7 inline-flex items-center gap-2 font-semibold text-green-800">
              {option.action}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </section>
      <p className="mt-10 text-center text-sm text-green-100/80">Club de Tenis Táchira</p>
    </div>
  </main>
);
