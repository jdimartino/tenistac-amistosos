import { Link } from 'react-router-dom';

export const AcompanantesPlaceholder = () => (
  <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
    <section className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-lg sm:p-12">
      <span aria-hidden="true" className="text-5xl">👥</span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-green-700">Tenis Táchira</p>
      <h1 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl">Acompañantes de Amistosos</h1>
      <p className="mt-4 leading-relaxed text-gray-600">Esta opción estará disponible próximamente.</p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-200"
      >
        Volver a las opciones
      </Link>
    </section>
  </main>
);
